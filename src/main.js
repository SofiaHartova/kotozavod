let cart = [];

let currentStep = 1;
let catConfig = {
  breed: null,
  color: null,
  personality: null,
  age: null,
  accessory: null
};

const catConfigs = {
  breeds: {
    british: { name: 'Британская', basePrice: 25000, rarity: 'common' },
    persian: { name: 'Персидская', basePrice: 30000, rarity: 'common' },
    maine: { name: 'Мейн-кун', basePrice: 35000, rarity: 'common' },
    sphinx: { name: 'Сфинкс', basePrice: 40000, rarity: 'uncommon' },
    siamese: { name: 'Сиамская', basePrice: 32000, rarity: 'common' },
    bengal: { name: 'Бенгальская', basePrice: 45000, rarity: 'rare' },
    russian: { name: 'Русская голубая', basePrice: 28000, rarity: 'uncommon' },
    norwegian: { name: 'Норвежская лесная', basePrice: 38000, rarity: 'uncommon' },
    ragdoll: { name: 'Рэгдолл', basePrice: 42000, rarity: 'rare' },
    scottish: { name: 'Шотландская вислоухая', basePrice: 36000, rarity: 'uncommon' },
    magical: { name: 'Магический', basePrice: 80000, rarity: 'legendary' },
    cyber: { name: 'Кибер-кот', basePrice: 60000, rarity: 'epic' }
  },
  colors: {
    gray: { name: 'серая', color: '#9CA3AF', pattern: 'solid' },
    white: { name: 'белая', color: '#F3F4F6', pattern: 'solid' },
    ginger: { name: 'рыжая', color: '#F59E0B', pattern: 'solid' },
    pink: { name: 'розовая', color: '#FBB6CE', pattern: 'solid' },
    black: { name: 'чёрная', color: '#1F2937', pattern: 'solid' },
    brown: { name: 'коричневая', color: '#92400E', pattern: 'solid' },
    cream: { name: 'кремовая', color: '#FEF3C7', pattern: 'solid' },
    blue: { name: 'голубая', color: '#93C5FD', pattern: 'solid' },
    tortie: { name: 'черепаховая', color: '#F59E0B', pattern: 'tortoiseshell' },
    calico: { name: 'трёхцветная', color: '#F59E0B', pattern: 'calico' },
    tabby: { name: 'полосатая', color: '#D97706', pattern: 'tabby' },
    rainbow: { name: 'радужная', color: '#8B5CF6', pattern: 'rainbow' }
  },
  personalities: {
    playful: { name: 'игривый', modifier: 1.0, emoji: '🎾' },
    calm: { name: 'спокойный', modifier: 0.9, emoji: '😌' },
    curious: { name: 'любознательный', modifier: 1.1, emoji: '🔍' },
    lazy: { name: 'ленивый', modifier: 0.8, emoji: '😴' },
    affectionate: { name: 'ласковый', modifier: 1.2, emoji: '🥰' },
    independent: { name: 'независимый', modifier: 0.9, emoji: '😎' },
    energetic: { name: 'энергичный', modifier: 1.1, emoji: '⚡' },
    phlegmatic: { name: 'флегматичный', modifier: 0.8, emoji: '🧘' },
    mischievous: { name: 'озорной', modifier: 1.0, emoji: '😈' },
    wise: { name: 'мудрый', modifier: 1.3, emoji: '🧙' }
  },
  ages: {
    kitten: { name: 'котёнок (2-6 мес)', modifier: 1.2, size: 'small' },
    young: { name: 'молодой (6 мес - 2 года)', modifier: 1.0, size: 'medium' },
    adult: { name: 'взрослый (2-7 лет)', modifier: 1.0, size: 'large' },
    senior: { name: 'пожилой (7+ лет)', modifier: 0.9, size: 'large' },
    ancient: { name: 'древний (10+ лет)', modifier: 1.5, size: 'large' }
  },
  accessories: {
    none: { name: 'без аксессуаров', price: 0, type: 'none' },
    collar: { name: 'с ошейником', price: 2000, type: 'collar' },
    bow: { name: 'с бантом', price: 1500, type: 'bow' },
    hat: { name: 'в шляпке', price: 3000, type: 'hat' },
    tie: { name: 'с галстуком', price: 2500, type: 'tie' },
    glasses: { name: 'в очках', price: 4000, type: 'glasses' },
    mustache: { name: 'с усами', price: 1000, type: 'mustache' },
    bandana: { name: 'с банданой', price: 1800, type: 'bandana' },
    crown: { name: 'с короной', price: 8000, type: 'crown' },
    cape: { name: 'с плащом', price: 5000, type: 'cape' },
    bowtie: { name: 'с бабочкой', price: 2200, type: 'bowtie' },
    flower: { name: 'с цветком', price: 1200, type: 'flower' }
  }
};

const reviews = [
  { id: 1, name: 'Анна', text: 'Мой котик просто чудо! Ласковый и игривый, дети в восторге!', avatar: '😺' },
  { id: 2, name: 'Михаил', text: 'Отличное качество! Котик точно как на картинке, очень доволен покупкой.', avatar: '🐱' },
  { id: 3, name: 'Елена', text: 'Быстрая доставка, котик пришёл в отличном настроении. Рекомендую!', avatar: '😸' },
  { id: 4, name: 'Дмитрий', text: 'Заказывал двух котиков, оба прекрасные! Теперь дома веселье.', avatar: '😻' },
  { id: 5, name: 'Ольга', text: 'Котик стал лучшим другом для всей семьи. Спасибо КОТОЗАВОД!', avatar: '😹' },
  { id: 6, name: 'Сергей', text: 'Превзошло все ожидания! Котик умный и воспитанный.', avatar: '😼' }
];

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

function initializeCatBuilder() {
  const optionCards = document.querySelectorAll('.option-card');
  const nextBtn = document.getElementById('next-step');
  const prevBtn = document.getElementById('prev-step');
  const addToCartBtn = document.getElementById('add-to-cart');

  optionCards.forEach(card => {
    card.addEventListener('click', handleOptionSelect);
  });

  if (nextBtn) nextBtn.addEventListener('click', nextStep);
  if (prevBtn) prevBtn.addEventListener('click', prevStep);
  if (addToCartBtn) addToCartBtn.addEventListener('click', addCustomCatToCart);

  updateBuilderUI();
}

function handleOptionSelect(event) {
  const card = event.currentTarget;
  const step = card.closest('.builder__step');
  const stepNumber = parseInt(step.dataset.step);

  const siblings = step.querySelectorAll('.option-card');
  siblings.forEach(sibling => sibling.classList.remove('active'));

  card.classList.add('active');

  switch (stepNumber) {
    case 1:
      catConfig.breed = card.dataset.breed;
      catConfig.color = card.dataset.color;
      break;
    case 2:
      catConfig.personality = card.dataset.personality;
      break;
    case 3:
      catConfig.age = card.dataset.age;
      break;
    case 4:
      catConfig.accessory = card.dataset.accessory;
      break;
  }

  updateCatPreview();
  updateBuilderUI();
}

function nextStep() {
  if (currentStep < 4) {
    currentStep++;
    updateBuilderUI();
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateBuilderUI();
  }
}

function updateBuilderUI() {
  const steps = document.querySelectorAll('.builder__step');
  const nextBtn = document.getElementById('next-step');
  const prevBtn = document.getElementById('prev-step');
  const addToCartBtn = document.getElementById('add-to-cart');

  steps.forEach(step => {
    const stepNumber = parseInt(step.dataset.step);
    step.classList.toggle('active', stepNumber === currentStep);
  });

  if (prevBtn) {
    prevBtn.style.display = currentStep > 1 ? 'block' : 'none';
  }

  if (nextBtn && addToCartBtn) {
    if (currentStep === 4) {
      nextBtn.style.display = 'none';
      addToCartBtn.style.display = 'block';
    } else {
      nextBtn.style.display = 'block';
      addToCartBtn.style.display = 'none';
    }
  }

  const currentStepEl = document.querySelector(`[data-step="${currentStep}"]`);
  const hasSelection = currentStepEl && currentStepEl.querySelector('.option-card.active');
  
  if (nextBtn) {
    nextBtn.disabled = !hasSelection;
  }
}

function updateCatPreview() {
  const preview = document.getElementById('builder-preview');
  const info = document.getElementById('preview-info');
  
  if (!preview || !info) return;

  if (!catConfig.breed || !catConfig.color) {
    preview.innerHTML = `
      <svg width="300" height="300" viewBox="0 0 300 300" fill="none">
        <rect width="300" height="300" fill="#F3F4F6"/>
        <text x="150" y="150" text-anchor="middle" fill="#9CA3AF" font-family="Manrope" font-size="16">Выберите параметры</text>
        </svg>
    `;
    info.innerHTML = '<p>Выберите параметры для создания котика</p>';
    return;
  }

  const breed = catConfigs.breeds[catConfig.breed];
  const color = catConfigs.colors[catConfig.color];
  const personality = catConfig.personality ? catConfigs.personalities[catConfig.personality] : null;
  const age = catConfig.age ? catConfigs.ages[catConfig.age] : null;
  const accessory = catConfig.accessory ? catConfigs.accessories[catConfig.accessory] : null;

  let catSvg = generateCatSVG(color.color, accessory, catConfig.breed, catConfig.color, catConfig.personality);
  preview.innerHTML = catSvg;

  let description = `${breed.name} ${color.name}`;
  if (personality) description += `, ${personality.name}`;
  if (age) description += `, ${age.name}`;
  if (accessory) description += `, ${accessory.name}`;

  const price = calculateCatPrice();
  info.innerHTML = `
    <h4>${description}</h4>
    <div class="preview-price">${formatPrice(price)}</div>
  `;
}

function generateCatSVG(furColor, accessory, breed, color, personality) {
  let catEmoji = '🐱';
  
  if (breed === 'bengal') {
    catEmoji = '🐅';
  } else if (breed === 'persian') {
    catEmoji = '🐈';
  } else if (breed === 'maine') {
    catEmoji = '🐱';
  } else if (breed === 'sphinx') {
    catEmoji = '🐱';
  } else if (breed === 'siamese') {
    catEmoji = '🐱';
  } else if (breed === 'russian') {
    catEmoji = '🐱';
  } else if (breed === 'norwegian') {
    catEmoji = '🐱';
  } else if (breed === 'ragdoll') {
    catEmoji = '🐱';
  } else if (breed === 'scottish') {
    catEmoji = '🐱';
  } else if (breed === 'magical') {
    catEmoji = '✨';
  } else if (breed === 'cyber') {
    catEmoji = '🤖';
  }

  let accessoryEmoji = '';
  if (accessory) {
    switch (accessory.type) {
      case 'collar':
        accessoryEmoji = '🔗';
        break;
      case 'bow':
        accessoryEmoji = '🎀';
        break;
      case 'hat':
        accessoryEmoji = '🎩';
        break;
      case 'tie':
        accessoryEmoji = '👔';
        break;
      case 'glasses':
        accessoryEmoji = '🤓';
        break;
      case 'mustache':
        accessoryEmoji = '🧔';
        break;
      case 'bandana':
        accessoryEmoji = '🧕';
        break;
      case 'crown':
        accessoryEmoji = '👑';
        break;
      case 'cape':
        accessoryEmoji = '🦸';
        break;
      case 'bowtie':
        accessoryEmoji = '🎀';
        break;
      case 'flower':
        accessoryEmoji = '🌸';
        break;
    }
  }

  return `
    <div style="font-size: 120px; text-align: center; line-height: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 300px;">
      <div style="position: relative;">
        ${catEmoji}
        ${accessoryEmoji ? `<div style="position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 40px;">${accessoryEmoji}</div>` : ''}
      </div>
    </div>
  `;
}

function calculateCatPrice() {
  if (!catConfig.breed) return 0;

  const breed = catConfigs.breeds[catConfig.breed];
  const personality = catConfig.personality ? catConfigs.personalities[catConfig.personality] : { modifier: 1.0 };
  const age = catConfig.age ? catConfigs.ages[catConfig.age] : { modifier: 1.0 };
  const accessory = catConfig.accessory ? catConfigs.accessories[catConfig.accessory] : { price: 0 };

  const basePrice = breed.basePrice;
  const personalityModifier = personality.modifier;
  const ageModifier = age.modifier;
  const accessoryPrice = accessory.price;

  return Math.round((basePrice * personalityModifier * ageModifier) + accessoryPrice);
}

async function addCustomCatToCart() {
  if (!catConfig.breed || !catConfig.color) return;

  const breed = catConfigs.breeds[catConfig.breed];
  const color = catConfigs.colors[catConfig.color];
  const personality = catConfig.personality ? catConfigs.personalities[catConfig.personality] : null;
  const age = catConfig.age ? catConfigs.ages[catConfig.age] : null;
  const accessory = catConfig.accessory ? catConfigs.accessories[catConfig.accessory] : null;

  let name = `${breed.name} ${color.name}`;
  if (personality) name += `, ${personality.name}`;
  if (age) name += `, ${age.name}`;
  if (accessory) name += `, ${accessory.name}`;

  const price = calculateCatPrice();
  const id = Date.now();

  const customCat = {
    id,
    name,
    price,
    quantity: 1,
    custom: true,
    config: { ...catConfig }
  };

  if (api.isAuthenticated()) {
    try {
      const catData = {
        name,
        breed: catConfig.breed,
        color: catConfig.color,
        personality: catConfig.personality,
        age: catConfig.age,
        accessory: catConfig.accessory,
        price,
        config: catConfig
      };

      const result = await api.createCat(catData);
      customCat.db_id = result.id;
      showSuccessMessage('Котик создан и добавлен в корзину!');
    } catch (error) {
      console.error('Failed to save cat to database:', error);
      showSuccessMessage('Котик добавлен в корзину (локально)!');
    }
  } else {
    showSuccessMessage('Котик добавлен в корзину!');
  }

  cart.push(customCat);
  saveCartToLocalStorage();
  updateCartBadge();
}

function showSuccessMessage(message) {
  const messageEl = document.createElement('div');
  messageEl.className = 'success-message';
  messageEl.textContent = message;
  messageEl.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: #10B981;
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    z-index: 1000;
    font-family: 'Manrope', sans-serif;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;

  document.body.appendChild(messageEl);

  setTimeout(() => {
    messageEl.style.transform = 'translateX(0)';
  }, 100);

  setTimeout(() => {
    messageEl.style.transform = 'translateX(100%)';
  setTimeout(() => {
      document.body.removeChild(messageEl);
    }, 300);
  }, 3000);
}

let currentSlide = 0;

function renderCarousel() {
  const track = document.getElementById('carousel-track');
  const dotsContainer = document.getElementById('carousel-dots');

  if (!track || !dotsContainer) return;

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
window.scrollToBuilder = function() {
  const builder = document.getElementById('cat-builder');
  if (builder) {
    const headerHeight = 72;
    const targetPosition = builder.offsetTop - headerHeight;
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  loadCartFromLocalStorage();
  updateCartBadge();
  initializeCatBuilder();
  renderCarousel();
  setupContactForm();
  setupSmoothScroll();

  // Update carousel on window resize
  window.addEventListener('resize', () => {
    updateCarousel();
  });
});