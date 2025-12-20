require('dotenv').config();

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const { sendRegistrationEmail, sendOrderConfirmationEmail } = require('./emailService');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'kotozavod-secret-key-2024';

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const db = new sqlite3.Database('./database.sqlite');

const initDatabase = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS cats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      breed TEXT NOT NULL,
      color TEXT NOT NULL,
      personality TEXT NOT NULL,
      age TEXT NOT NULL,
      accessory TEXT NOT NULL,
      price INTEGER NOT NULL,
      config TEXT NOT NULL,
      status TEXT DEFAULT 'available',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      total_price INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      delivery_address TEXT,
      delivery_floor TEXT,
      delivery_comment TEXT,
      call_before BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      cat_id INTEGER,
      quantity INTEGER DEFAULT 1,
      price INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id),
      FOREIGN KEY (cat_id) REFERENCES cats (id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      cat_id INTEGER,
      rating INTEGER CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id),
      FOREIGN KEY (cat_id) REFERENCES cats (id)
    )
  `);

  console.log('Database initialized successfully');
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password and name are required' });
    }

    db.get('SELECT id FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (row) {
        return res.status(400).json({ error: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.run(
        'INSERT INTO users (email, password, name, phone) VALUES (?, ?, ?, ?)',
        [email, hashedPassword, name, phone],
        async function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to create user' });
          }

          const token = jwt.sign(
            { id: this.lastID, email, name },
            JWT_SECRET,
            { expiresIn: '7d' }
          );

          // Отправляем email при регистрации (не блокируем ответ, если email не отправится)
          sendRegistrationEmail(email, name).catch(err => {
            console.error('Failed to send registration email:', err);
          });

          res.json({
            token,
            user: { id: this.lastID, email, name, phone }
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        token,
        user: { id: user.id, email: user.email, name: user.name, phone: user.phone }
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/cats', authenticateToken, (req, res) => {
  const { name, breed, color, personality, age, accessory, price, config } = req.body;

  if (!name || !breed || !color || !personality || !age || !accessory || !price) {
    return res.status(400).json({ error: 'All cat parameters are required' });
  }

  db.run(
    `INSERT INTO cats (user_id, name, breed, color, personality, age, accessory, price, config)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, name, breed, color, personality, age, accessory, price, JSON.stringify(config)],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create cat' });
      }

      res.json({
        id: this.lastID,
        message: 'Cat created successfully'
      });
    }
  );
});

app.get('/api/cats', (req, res) => {
  const { user_id, status } = req.query;
  let query = 'SELECT * FROM cats WHERE 1=1';
  const params = [];

  if (user_id) {
    query += ' AND user_id = ?';
    params.push(user_id);
  }

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const cats = rows.map(cat => ({
      ...cat,
      config: JSON.parse(cat.config)
    }));

    res.json(cats);
  });
});

app.get('/api/cats/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM cats WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!row) {
      return res.status(404).json({ error: 'Cat not found' });
    }

    res.json({
      ...row,
      config: JSON.parse(row.config)
    });
  });
});

app.post('/api/orders', authenticateToken, (req, res) => {
  const { items, delivery_address, delivery_floor, delivery_comment, call_before, email, fullname } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order items are required' });
  }

  if (!email || !fullname) {
    return res.status(400).json({ error: 'Email and fullname are required' });
  }

  const total_price = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  db.run(
    `INSERT INTO orders (user_id, total_price, delivery_address, delivery_floor, delivery_comment, call_before)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, total_price, delivery_address, delivery_floor, delivery_comment, call_before ? 1 : 0],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create order' });
      }

      const orderId = this.lastID;

      const insertItem = db.prepare(
        'INSERT INTO order_items (order_id, cat_id, quantity, price) VALUES (?, ?, ?, ?)'
      );

      items.forEach(item => {
        insertItem.run(orderId, item.cat_id, item.quantity, item.price);
      });

      insertItem.finalize();

      // Получаем детали товаров для email
      const catIds = items.map(item => item.cat_id);
      const placeholders = catIds.map(() => '?').join(',');
      
      db.all(`SELECT id, name FROM cats WHERE id IN (${placeholders})`, catIds, async (err, cats) => {
        if (err) {
          console.error('Error fetching cats for email:', err);
          // Продолжаем даже если не удалось получить имена
          return res.json({
            id: orderId,
            message: 'Order created successfully'
          });
        }

        // Формируем список товаров с именами
        const orderItems = items.map(item => {
          const cat = cats.find(c => c.id === item.cat_id);
          return {
            name: cat ? cat.name : 'Котик',
            quantity: item.quantity,
            price: item.price
          };
        });

        // Подготавливаем данные для email
        const orderDetails = {
          orderId: orderId,
          items: orderItems,
          totalPrice: total_price,
          deliveryAddress: delivery_address,
          deliveryFloor: delivery_floor,
          deliveryComment: delivery_comment,
          callBefore: call_before
        };

        // Отправляем email с деталями заказа (не блокируем ответ, если email не отправится)
        sendOrderConfirmationEmail(email, fullname, orderDetails).catch(err => {
          console.error('Failed to send order confirmation email:', err);
        });

        res.json({
          id: orderId,
          message: 'Order created successfully'
        });
      });
    }
  );
});

app.get('/api/orders', authenticateToken, (req, res) => {
  db.all(
    `SELECT o.*, 
            GROUP_CONCAT(oi.cat_id || ':' || oi.quantity || ':' || oi.price) as items
     FROM orders o
     LEFT JOIN order_items oi ON o.id = oi.order_id
     WHERE o.user_id = ?
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [req.user.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const orders = rows.map(order => ({
        ...order,
        items: order.items ? order.items.split(',').map(item => {
          const [cat_id, quantity, price] = item.split(':');
          return { cat_id: parseInt(cat_id), quantity: parseInt(quantity), price: parseInt(price) };
        }) : []
      }));

      res.json(orders);
    }
  );
});

app.post('/api/reviews', authenticateToken, (req, res) => {
  const { cat_id, rating, comment } = req.body;

  if (!cat_id || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Valid cat_id and rating (1-5) are required' });
  }

  db.run(
    'INSERT INTO reviews (user_id, cat_id, rating, comment) VALUES (?, ?, ?, ?)',
    [req.user.id, cat_id, rating, comment],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create review' });
      }

      res.json({
        id: this.lastID,
        message: 'Review created successfully'
      });
    }
  );
});

app.get('/api/reviews', (req, res) => {
  const { cat_id } = req.query;

  let query = `
    SELECT r.*, u.name as user_name
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (cat_id) {
    query += ' AND r.cat_id = ?';
    params.push(cat_id);
  }

  query += ' ORDER BY r.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json(rows);
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/cart', (req, res) => {
  res.sendFile(path.join(__dirname, 'cart.html'));
});

initDatabase();

app.listen(PORT, () => {
  console.log(`🚀 КОТОЗАВОД server running on http://localhost:${PORT}`);
  console.log(`📊 Database: SQLite`);
  console.log(`🔐 JWT Secret: ${JWT_SECRET.substring(0, 10)}...`);
});
