// ===== State Management =====

// Cart state
let cart = [];

// Products data
const products = [
  { id: 1, name: 'Котик №1 — Ласковый коржик', description: 'Мягкий и пушистый, любит обниматься', price: 1500 },
  { id: 2, name: 'Котик №2 — Снежный плюш', description: 'Белоснежный красавец с голубыми глазами', price: 1700 },
  { id: 3, name: 'Котик №3 — Рыжий торопыжка', description: 'Энергичный и игривый, всегда в движении', price: 1600 },
  { id: 4, name: 'Котик №4 — Граф Серый', description: 'Благородный и величественный', price: 1800 },
  { id: 5, name: 'Котик №5 — Чёрный бархат', description: 'Загадочный и элегантный', price: 1900 },
  { id: 6, name: 'Котик №6 — Тигровый шкодник', description: 'Полосатый озорник с характером', price: 1650 },
  { id: 7, name: 'Котик №7 — Голубой мечтатель', description: 'Спокойный и задумчивый философ', price: 1750 },
  { id: 8, name: 'Котик №8 — Белый зефир', description: 'Нежный как облачко, ласковый друг', price: 2000 }
];

// Reviews data
const reviews = [
  { id: 1, name: 'Анна', text: 'Мой котик просто чудо! Ласковый и игривый, дети в восторге!', avatar: '😺' },
  { id: 2, name: 'Михаил', text: 'Отличное качество! Котик точно как на картинке, очень доволен покупкой.', avatar: '🐱' },
  { id: 3, name: 'Елена', text: 'Быстрая доставка, котик пришёл в отличном настроении. Рекомендую!', avatar: '😸' },
  { id: 4, name: 'Дмитрий', text: 'Заказывал двух котиков, оба прекрасные! Теперь дома веселье.', avatar: '😻' },
  { id: 5, name: 'Ольга', text: 'Котик стал лучшим другом для всей семьи. Спасибо КОТОЗАВОД!', avatar: '😹' },
  { id: 6, name: 'Сергей', text: 'Превзошло все ожидания! Котик умный и воспитанный.', avatar: '😼' }
];

// ===== Utility Functions =====
function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} ₽`;
}

function saveCartToLocalStorage() {
  localStorage.setItem('kotozavod_cart', JSON.stringify(cart));
}

function loadCartFromLocalStorage() {
  const savedCart = localStorage.getItem('kotozavod_cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (badge) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems.toString();
    badge.style.display = totalItems > 0 ? 'block' : 'none';
  }
}

// ===== Product Functions =====
function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  grid.innerHTML = '';

  products.forEach((product, index) => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.style.animationDelay = `${index * 0.1}s`;

    const isInCart = cart.some(item => item.id === product.id);

    card.innerHTML = `
      <div class="product-card__image">
        <svg width="100" height="100" viewBox="0 0 100 100" fill="none">
          <path d="M30 40C30 35 33 30 38 30C41 30 44 33 44 36M70 40C70 35 67 30 62 30C59 30 56 33 56 36M40 50H60M50 65C60 65 67 58 67 50C67 42 60 35 50 35C40 35 33 42 33 50C33 58 40 65 50 65Z"
            stroke="#9CA3AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3 class="product-card__title">${product.name}</h3>
      <p class="product-card__description">${product.description}</p>
      <div class="product-card__price">${formatPrice(product.price)}</div>
      <button class="product-card__btn ${isInCart ? 'in-cart' : ''}"
              data-product-id="${product.id}"
              ${isInCart ? 'disabled' : ''}>
        ${isInCart ? '✓ В корзине' : 'Добавить'}
      </button>
    `;

    grid.appendChild(card);
  });

  // Add event listeners to buttons
  const buttons = document.querySelectorAll('.product-card__btn');
  for (const btn of buttons) {
    btn.addEventListener('click', handleAddToCart);
  }
}

function handleAddToCart(event) {
  const button = event.target;
  const productId = parseInt(button.dataset.productId || '0');
  const product = products.find(p => p.id === productId);

  if (!product) return;

  // Check if already in cart
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  // Update button state
  button.classList.add('in-cart');
  button.textContent = '✓ В корзине';
  button.disabled = true;

  // Save and update UI
  saveCartToLocalStorage();
  updateCartBadge();

  // Add animation
  button.style.transform = 'scale(0.95)';
  setTimeout(() => {
    button.style.transform = '';
  }, 200);
}

// ===== Carousel Functions =====
let currentSlide = 0;

function renderCarousel() {
  const track = document.getElementById('carousel-track');
  const dotsContainer = document.getElementById('carousel-dots');

  if (!track || !dotsContainer) return;

  // Render review cards
  track.innerHTML = '';
  for (const review of reviews) {
    const card = document.createElement('div');
    card.className = 'review-card';
    card.innerHTML = `
      <div class="review-card__avatar">${review.avatar}</div>
      <div class="review-card__name">${review.name}</div>
      <div class="review-card__text">${review.text}</div>
    `;
    track.appendChild(card);
  }

  // Render dots
  dotsContainer.innerHTML = '';
  const slidesCount = Math.ceil(reviews.length / getVisibleSlides());
  for (let i = 0; i < slidesCount; i++) {
    const dot = document.createElement('button');
    dot.className = `carousel__dot ${i === 0 ? 'active' : ''}`;
    dot.onclick = () => goToSlide(i);
    dotsContainer.appendChild(dot);
  }

  // Set up carousel controls
  const prevBtn = document.querySelector('.carousel__btn--prev');
  const nextBtn = document.querySelector('.carousel__btn--next');

  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
}

function getVisibleSlides() {
  const width = window.innerWidth;
  if (width < 768) return 1;
  if (width < 1024) return 2;
  return 3;
}

function updateCarousel() {
  const track = document.getElementById('carousel-track');
  const dots = document.querySelectorAll('.carousel__dot');

  if (!track) return;

  const cardWidth = 280 + 24; // card width + gap
  const offset = currentSlide * cardWidth * getVisibleSlides();
  track.style.transform = `translateX(-${offset}px)`;

  // Update dots
  dots.forEach((dot, index) => {
    dot.classList.toggle('active', index === currentSlide);
  });
}

function nextSlide() {
  const maxSlide = Math.ceil(reviews.length / getVisibleSlides()) - 1;
  currentSlide = currentSlide >= maxSlide ? 0 : currentSlide + 1;
  updateCarousel();
}

function prevSlide() {
  const maxSlide = Math.ceil(reviews.length / getVisibleSlides()) - 1;
  currentSlide = currentSlide <= 0 ? maxSlide : currentSlide - 1;
  updateCarousel();
}

function goToSlide(index) {
  currentSlide = index;
  updateCarousel();
}

// ===== Form Functions =====
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const name = formData.get('name');
    const phone = formData.get('phone');
    const email = formData.get('email');
    const agree = formData.get('agree');

    if (!name || !phone || !email || !agree) {
      showFormMessage('Пожалуйста, заполните все обязательные поля', 'error');
      return;
    }

    // Simulate form submission
    showFormMessage('Спасибо! Мы свяжемся с вами в ближайшее время.', 'success');
    form.reset();
  });

  // Phone mask
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 0) {
        if (value[0] === '7') value = value.substring(1);
        if (value[0] === '8') value = value.substring(1);

        let formatted = '+7';
        if (value.length > 0) formatted += ` (${value.substring(0, 3)}`;
        if (value.length > 3) formatted += `) ${value.substring(3, 6)}`;
        if (value.length > 6) formatted += `-${value.substring(6, 8)}`;
        if (value.length > 8) formatted += `-${value.substring(8, 10)}`;

        e.target.value = formatted;
      }
    });
  }
}

function showFormMessage(message, type) {
  const messageEl = document.getElementById('form-message');
  if (!messageEl) return;

  messageEl.textContent = message;
  messageEl.className = `form__message ${type}`;

  setTimeout(() => {
    messageEl.className = 'form__message';
  }, 5000);
}

// ===== Smooth Scroll =====
function setupSmoothScroll() {
  const anchors = document.querySelectorAll('a[href^="#"]');
  for (const anchor of anchors) {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const link = anchor;
      const target = document.querySelector(link.getAttribute('href') || '');
      if (target) {
        const headerHeight = 72;
        const targetPosition = target.offsetTop - headerHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  }
}

// Global function for the onclick attribute
window.scrollToCatalog = function() {
  const catalog = document.getElementById('catalog');
  if (catalog) {
    const headerHeight = 72;
    const targetPosition = catalog.offsetTop - headerHeight;
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }
};

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
  loadCartFromLocalStorage();
  updateCartBadge();
  renderProducts();
  renderCarousel();
  setupContactForm();
  setupSmoothScroll();

  // Update carousel on window resize
  window.addEventListener('resize', () => {
    updateCarousel();
  });
});
