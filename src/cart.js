let cart = [];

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

function calculateTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function renderCart() {
  const cartEmpty = document.getElementById('cart-empty');
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  const cartSidebar = document.getElementById('cart-sidebar');

  if (!cartEmpty || !cartItems || !cartTotal || !cartSidebar) return;

  if (cart.length === 0) {
    cartEmpty.style.display = 'block';
    cartItems.style.display = 'none';
    cartTotal.style.display = 'none';
    cartSidebar.style.display = 'none';
  } else {
    cartEmpty.style.display = 'none';
    cartItems.style.display = 'block';
    cartTotal.style.display = 'block';
    cartSidebar.style.display = 'block';

    cartItems.innerHTML = '';
    for (const item of cart) {
      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      
      const catImage = generateCartCatImage(item);
      
      itemEl.innerHTML = `
        <div class="cart-item__image">
          ${catImage}
        </div>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name}</div>
          <div class="cart-item__details">${item.custom ? 'Собранный котик' : 'Готовый котик'}</div>
        </div>
        <div class="cart-item__price">${formatPrice(item.price)}</div>
        <div class="cart-item__controls">
          <div class="quantity-controls">
            <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">−</button>
            <span class="quantity-value">${item.quantity}</span>
            <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
          </div>
          <button class="cart-item__remove" onclick="removeFromCart(${item.id})" aria-label="Удалить">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      `;
      cartItems.appendChild(itemEl);
    }

    updateTotal();
  }
}

function generateCartCatImage(item) {
  if (!item.custom || !item.config) {
    return `
      <div style="font-size: 40px; text-align: center; line-height: 1; display: flex; align-items: center; justify-content: center; height: 60px;">
        🐱
      </div>
    `;
  }

  const config = item.config;
  let catEmoji = '🐱';
  
  if (config.breed === 'bengal') {
    catEmoji = '🐅';
  } else if (config.breed === 'persian') {
    catEmoji = '🐈';
  } else if (config.breed === 'magical') {
    catEmoji = '✨';
  } else if (config.breed === 'cyber') {
    catEmoji = '🤖';
  }

  let accessoryEmoji = '';
  if (config.accessory) {
    switch (config.accessory) {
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
      case 'crown':
        accessoryEmoji = '👑';
        break;
      case 'flower':
        accessoryEmoji = '🌸';
        break;
    }
  }

  return `
    <div style="font-size: 40px; text-align: center; line-height: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 60px;">
      <div style="position: relative;">
        ${catEmoji}
        ${accessoryEmoji ? `<div style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%); font-size: 20px;">${accessoryEmoji}</div>` : ''}
      </div>
    </div>
  `;
}

function updateTotal() {
  const totalPrice = document.getElementById('total-price');
  if (totalPrice) {
    totalPrice.textContent = formatPrice(calculateTotal());
  }
}

window.increaseQuantity = function(productId) {
  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity++;
    saveCartToLocalStorage();
    renderCart();
    updateCartBadge();
  }
};

window.decreaseQuantity = function(productId) {
  const item = cart.find(item => item.id === productId);
  if (item && item.quantity > 1) {
    item.quantity--;
    saveCartToLocalStorage();
    renderCart();
    updateCartBadge();
  }
};

window.removeFromCart = function(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCartToLocalStorage();
  renderCart();
  updateCartBadge();
};

function openCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

window.closeModal = function() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
};

window.closeModalAndRedirect = function() {
  cart = [];
  saveCartToLocalStorage();
  window.location.href = '/';
};

function setupCheckoutForm() {
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutForm = document.getElementById('checkout-form');

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', openCheckoutModal);
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(checkoutForm);
      const fullname = formData.get('fullname');
      const email = formData.get('email');

      if (!fullname || !email) {
        return;
      }

      if (!api.isAuthenticated()) {
        showAuthMessage('Для оформления заказа необходимо войти в аккаунт', 'error');
        return;
      }

      try {
        const orderItems = cart.map(item => ({
          cat_id: item.db_id || item.id,
          quantity: item.quantity,
          price: item.price
        }));

        const orderData = {
          items: orderItems,
          delivery_address: document.getElementById('city')?.value || '',
          delivery_floor: document.getElementById('floor')?.value || '',
          delivery_comment: document.getElementById('comment')?.value || '',
          call_before: document.getElementById('call-before')?.checked || false,
          email: email,
          fullname: fullname
        };

        const result = await api.createOrder(orderData);
        
        const modalForm = document.querySelector('.modal__form');
        const modalSuccess = document.getElementById('checkout-success');

        if (modalForm && modalSuccess) {
          modalForm.style.display = 'none';
          modalSuccess.style.display = 'block';
        }

        cart = [];
        saveCartToLocalStorage();
        updateCartBadge();
        renderCart();

      } catch (error) {
        console.error('Order creation failed:', error);
        showAuthMessage('Ошибка при создании заказа: ' + error.message, 'error');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCartFromLocalStorage();
  updateCartBadge();
  renderCart();
  setupCheckoutForm();

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeModal();
    }
  });
});
