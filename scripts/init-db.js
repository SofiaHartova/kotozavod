const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./database.sqlite');

const initSampleData = async () => {
  console.log('🌱 Initializing sample data...');
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  db.run(
    'INSERT OR IGNORE INTO users (email, password, name, phone) VALUES (?, ?, ?, ?)',
    ['admin@kotozavod.ru', hashedPassword, 'Администратор', '+7 (800) 555-35-35']
  );

  db.run(
    'INSERT OR IGNORE INTO users (email, password, name, phone) VALUES (?, ?, ?, ?)',
    ['anna@example.com', hashedPassword, 'Анна Петрова', '+7 (999) 123-45-67']
  );

  db.run(
    'INSERT OR IGNORE INTO users (email, password, name, phone) VALUES (?, ?, ?, ?)',
    ['mikhail@example.com', hashedPassword, 'Михаил Иванов', '+7 (999) 234-56-78']
  );

  const sampleCats = [
    {
      user_id: 1,
      name: 'Британская серая',
      breed: 'british',
      color: 'gray',
      personality: 'calm',
      age: 'adult',
      accessory: 'collar',
      price: 25000,
      config: JSON.stringify({
        breed: 'british',
        color: 'gray',
        personality: 'calm',
        age: 'adult',
        accessory: 'collar'
      })
    },
    {
      user_id: 1,
      name: 'Бенгальская полосатая',
      breed: 'bengal',
      color: 'tabby',
      personality: 'energetic',
      age: 'young',
      accessory: 'tie',
      price: 45000,
      config: JSON.stringify({
        breed: 'bengal',
        color: 'tabby',
        personality: 'energetic',
        age: 'young',
        accessory: 'tie'
      })
    },
    {
      user_id: 1,
      name: 'Русская голубая',
      breed: 'russian',
      color: 'blue',
      personality: 'curious',
      age: 'adult',
      accessory: 'glasses',
      price: 28000,
      config: JSON.stringify({
        breed: 'russian',
        color: 'blue',
        personality: 'curious',
        age: 'adult',
        accessory: 'glasses'
      })
    },
    {
      user_id: 1,
      name: 'Магический радужный',
      breed: 'magical',
      color: 'rainbow',
      personality: 'wise',
      age: 'ancient',
      accessory: 'crown',
      price: 120000,
      config: JSON.stringify({
        breed: 'magical',
        color: 'rainbow',
        personality: 'wise',
        age: 'ancient',
        accessory: 'crown'
      })
    },
    {
      user_id: 1,
      name: 'Кибер-кот',
      breed: 'cyber',
      color: 'gray',
      personality: 'independent',
      age: 'adult',
      accessory: 'cape',
      price: 75000,
      config: JSON.stringify({
        breed: 'cyber',
        color: 'gray',
        personality: 'independent',
        age: 'adult',
        accessory: 'cape'
      })
    },
    {
      user_id: 1,
      name: 'Рэгдолл трёхцветная',
      breed: 'ragdoll',
      color: 'calico',
      personality: 'affectionate',
      age: 'young',
      accessory: 'flower',
      price: 50000,
      config: JSON.stringify({
        breed: 'ragdoll',
        color: 'calico',
        personality: 'affectionate',
        age: 'young',
        accessory: 'flower'
      })
    }
  ];

  sampleCats.forEach(cat => {
    db.run(
      `INSERT OR IGNORE INTO cats (user_id, name, breed, color, personality, age, accessory, price, config)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cat.user_id, cat.name, cat.breed, cat.color, cat.personality, cat.age, cat.accessory, cat.price, cat.config]
    );
  });

  const sampleReviews = [
    {
      user_id: 2,
      cat_id: 1,
      rating: 5,
      comment: 'Мой котик просто чудо! Ласковый и игривый, дети в восторге!'
    },
    {
      user_id: 3,
      cat_id: 2,
      rating: 5,
      comment: 'Отличное качество! Котик точно как на картинке, очень доволен покупкой.'
    },
    {
      user_id: 2,
      cat_id: 3,
      rating: 4,
      comment: 'Быстрая доставка, котик пришёл в отличном настроении. Рекомендую!'
    },
    {
      user_id: 3,
      cat_id: 4,
      rating: 5,
      comment: 'Заказывал двух котиков, оба прекрасные! Теперь дома веселье.'
    },
    {
      user_id: 2,
      cat_id: 5,
      rating: 5,
      comment: 'Котик стал лучшим другом для всей семьи. Спасибо КОТОЗАВОД!'
    },
    {
      user_id: 3,
      cat_id: 6,
      rating: 4,
      comment: 'Превзошло все ожидания! Котик умный и воспитанный.'
    }
  ];

  sampleReviews.forEach(review => {
    db.run(
      'INSERT OR IGNORE INTO reviews (user_id, cat_id, rating, comment) VALUES (?, ?, ?, ?)',
      [review.user_id, review.cat_id, review.rating, review.comment]
    );
  });

  db.run(
    `INSERT OR IGNORE INTO orders (user_id, total_price, delivery_address, delivery_floor, delivery_comment, call_before, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [2, 25000, 'Москва, ул. Котиковая, д. 9', '3 этаж', 'Позвонить за 15 минут', 1, 'completed']
  );

  db.run(
    `INSERT OR IGNORE INTO orders (user_id, total_price, delivery_address, delivery_floor, delivery_comment, call_before, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [3, 45000, 'Санкт-Петербург, пр. Невский, д. 100', '5 этаж', 'Оставить у двери', 0, 'completed']
  );

  db.run(
    'INSERT OR IGNORE INTO order_items (order_id, cat_id, quantity, price) VALUES (?, ?, ?, ?)',
    [1, 1, 1, 25000]
  );

  db.run(
    'INSERT OR IGNORE INTO order_items (order_id, cat_id, quantity, price) VALUES (?, ?, ?, ?)',
    [2, 2, 1, 45000]
  );

  console.log('✅ Sample data initialized successfully!');
  console.log('👤 Test users:');
  console.log('   - admin@kotozavod.ru / password123');
  console.log('   - anna@example.com / password123');
  console.log('   - mikhail@example.com / password123');
  console.log('🐱 Sample cats created');
  console.log('⭐ Sample reviews created');
  console.log('📦 Sample orders created');
};

initSampleData().then(() => {
  db.close();
  console.log('🎉 Database initialization complete!');
}).catch(err => {
  console.error('❌ Error initializing database:', err);
  db.close();
});
