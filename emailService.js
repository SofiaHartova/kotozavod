const nodemailer = require('nodemailer');

// Конфигурация почтового сервиса из переменных окружения
const createTransporter = () => {
  // Проверяем наличие обязательных настроек
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('SMTP_USER и SMTP_PASS должны быть установлены в .env файле');
  }

  // Получаем настройки из переменных окружения или используем дефолтные
  const port = parseInt(process.env.SMTP_PORT || '465');
  const isSecure = process.env.SMTP_SECURE === 'true' || port === 465;
  
  const emailConfig = {
    host: process.env.SMTP_HOST || 'smtp.yandex.ru',
    port: port,
    secure: isSecure, // true для порта 465 (SSL), false для порта 587 (TLS)
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    // Увеличенные таймауты для стабильной работы
    connectionTimeout: 10000, // 10 секунд на подключение
    greetingTimeout: 5000,    // 5 секунд на приветствие
    socketTimeout: 10000,      // 10 секунд на операции
    // Настройки для Yandex SMTP
    tls: {
      rejectUnauthorized: false // Для тестирования
    },
    // Настройки для стабильности
    requireTLS: false, // Не требовать TLS принудительно
    debug: false,
    logger: false,
    // Дополнительные настройки для надежности
    pool: false, // Отключаем пул соединений
    maxConnections: 1,
    maxMessages: 1
  };

  return nodemailer.createTransport(emailConfig);
};

// Отправка email при регистрации
const sendRegistrationEmail = async (userEmail, userName) => {
  try {
    // Проверяем наличие настроек
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('Email не настроен: SMTP_USER и SMTP_PASS не установлены в .env');
      return { success: false, error: 'Email не настроен' };
    }

    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"КОТОЗАВОД" <${process.env.SMTP_USER || 'noreply@kotozavod.ru'}>`,
      to: userEmail,
      subject: 'Добро пожаловать в КОТОЗАВОД! 🐱',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🐱 КОТОЗАВОД</h1>
            </div>
            <div class="content">
              <h2>Приветствуем, ${userName}!</h2>
              <p>Спасибо за регистрацию в нашем магазине котиков!</p>
              <p>Теперь вы можете:</p>
              <ul>
                <li>Собирать собственных уникальных котиков</li>
                <li>Заказывать готовых котиков из каталога</li>
                <li>Оформлять доставку прямо домой</li>
              </ul>
              <p>Желаем вам приятных покупок! 🎉</p>
              <p>С уважением,<br>Команда КОТОЗАВОД</p>
            </div>
            <div class="footer">
              <p>Это автоматическое письмо, пожалуйста, не отвечайте на него.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Добро пожаловать в КОТОЗАВОД, ${userName}!

Спасибо за регистрацию в нашем магазине котиков!

Теперь вы можете:
- Собирать собственных уникальных котиков
- Заказывать готовых котиков из каталога
- Оформлять доставку прямо домой

Желаем вам приятных покупок!

С уважением,
Команда КОТОЗАВОД
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Registration email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    // Более детальная обработка ошибок
    let errorMessage = error.message;
    if (error.code === 'ETIMEDOUT' || error.code === 'ESOCKET') {
      errorMessage = 'Таймаут подключения к SMTP серверу. Проверьте настройки SMTP_HOST и SMTP_PORT, или используйте другой почтовый сервис (например, Yandex или Mail.ru)';
    } else if (error.code === 'EAUTH') {
      errorMessage = 'Ошибка аутентификации. Проверьте правильность SMTP_USER и SMTP_PASS';
    }
    console.error('Error sending registration email:', errorMessage);
    console.error('Error details:', error.code, error.command);
    return { success: false, error: errorMessage };
  }
};

// Отправка email с деталями заказа
const sendOrderConfirmationEmail = async (userEmail, userName, orderDetails) => {
  try {
    // Проверяем наличие настроек
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('Email не настроен: SMTP_USER и SMTP_PASS не установлены в .env');
      return { success: false, error: 'Email не настроен' };
    }

    const transporter = createTransporter();
    
    // Проверяем подключение перед отправкой
    await transporter.verify();
    
    // Формируем список товаров
    const itemsList = orderDetails.items.map((item, index) => 
      `<tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${index + 1}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.name || 'Котик'}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">${item.price.toLocaleString('ru-RU')} ₽</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">${(item.price * item.quantity).toLocaleString('ru-RU')} ₽</td>
      </tr>`
    ).join('');

    const mailOptions = {
      from: `"КОТОЗАВОД" <${process.env.SMTP_USER || 'noreply@kotozavod.ru'}>`,
      to: userEmail,
      subject: `Заказ #${orderDetails.orderId} оформлен! 🎉`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; background: white; }
            th { background: #f0f0f0; padding: 10px; text-align: left; font-weight: bold; }
            td { padding: 10px; }
            .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
            .payment-link { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .payment-section { text-align: center; margin: 30px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🐱 КОТОЗАВОД</h1>
            </div>
            <div class="content">
              <h2>Здравствуйте, ${userName}!</h2>
              <p>Ваш заказ <strong>#${orderDetails.orderId}</strong> успешно оформлен!</p>
              
              <h3>Детали заказа:</h3>
              <table>
                <thead>
                  <tr>
                    <th>№</th>
                    <th>Товар</th>
                    <th style="text-align: center;">Кол-во</th>
                    <th style="text-align: right;">Цена</th>
                    <th style="text-align: right;">Сумма</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsList}
                </tbody>
              </table>
              
              <div class="total">
                Итого: ${orderDetails.totalPrice.toLocaleString('ru-RU')} ₽
              </div>

              ${orderDetails.deliveryAddress ? `
              <h3>Адрес доставки:</h3>
              <p>${orderDetails.deliveryAddress}${orderDetails.deliveryFloor ? `, ${orderDetails.deliveryFloor}` : ''}</p>
              ${orderDetails.deliveryComment ? `<p><em>Комментарий: ${orderDetails.deliveryComment}</em></p>` : ''}
              ${orderDetails.callBefore ? `<p><strong>Звонок перед доставкой: Да</strong></p>` : ''}
              ` : ''}

              <div class="payment-section">
                <h3>Оплата заказа</h3>
                <p>Для оплаты заказа перейдите по ссылке:</p>
                <a href="https://t.me/sculp2ra" class="payment-link" target="_blank">Оплатить в Telegram 💳</a>
              </div>

              <p>После оплаты мы свяжемся с вами для уточнения деталей доставки.</p>
              
              <p>С уважением,<br>Команда КОТОЗАВОД</p>
            </div>
            <div class="footer">
              <p>Это автоматическое письмо, пожалуйста, не отвечайте на него.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Здравствуйте, ${userName}!

Ваш заказ #${orderDetails.orderId} успешно оформлен!

Детали заказа:
${orderDetails.items.map((item, index) => `${index + 1}. ${item.name || 'Котик'} - ${item.quantity} шт. x ${item.price} ₽ = ${item.price * item.quantity} ₽`).join('\n')}

Итого: ${orderDetails.totalPrice.toLocaleString('ru-RU')} ₽

${orderDetails.deliveryAddress ? `Адрес доставки: ${orderDetails.deliveryAddress}${orderDetails.deliveryFloor ? `, ${orderDetails.deliveryFloor}` : ''}` : ''}

Оплата заказа: https://t.me/sculp2ra

После оплаты мы свяжемся с вами для уточнения деталей доставки.

С уважением,
Команда КОТОЗАВОД
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    // Более детальная обработка ошибок
    let errorMessage = error.message;
    if (error.code === 'ETIMEDOUT' || error.code === 'ESOCKET') {
      errorMessage = 'Таймаут подключения к SMTP серверу. Проверьте настройки SMTP_HOST и SMTP_PORT, или используйте другой почтовый сервис (например, Yandex или Mail.ru)';
    } else if (error.code === 'EAUTH') {
      errorMessage = 'Ошибка аутентификации. Проверьте правильность SMTP_USER и SMTP_PASS';
    }
    console.error('Error sending order confirmation email:', errorMessage);
    console.error('Error details:', error.code, error.command);
    return { success: false, error: errorMessage };
  }
};

module.exports = {
  sendRegistrationEmail,
  sendOrderConfirmationEmail
};

