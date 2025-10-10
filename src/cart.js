// ===== Cart Page Functionality =====

// Cart state
let cart = [];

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

function calculateTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// ===== Cart Rendering =====
function renderCart() {
  const cartEmpty = document.getElementById('cart-empty');
  const cartItems = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  const cartSidebar = document.getElementById('cart-sidebar');

  if (!cartEmpty || !cartItems || !cartTotal || !cartSidebar) return;

  if (cart.length === 0) {
    // Show empty state
    cartEmpty.style.display = 'block';
    cartItems.style.display = 'none';
    cartTotal.style.display = 'none';
    cartSidebar.style.display = 'none';
  } else {
    // Show cart items
    cartEmpty.style.display = 'none';
    cartItems.style.display = 'block';
    cartTotal.style.display = 'block';
    cartSidebar.style.display = 'block';

    // Render items
    cartItems.innerHTML = '';
    for (const item of cart) {
      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.innerHTML = `
        <div class="cart-item__image">
          <svg width="60" height="60" viewBox="0 0 100 100" fill="none">
            <path d="M30 40C30 35 33 30 38 30C41 30 44 33 44 36M70 40C70 35 67 30 62 30C59 30 56 33 56 36M40 50H60M50 65C60 65 67 58 67 50C67 42 60 35 50 35C40 35 33 42 33 50C33 58 40 65 50 65Z"
              stroke="#9CA3AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name}</div>
          <div class="cart-item__details">${item.description}</div>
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

    // Update total
    updateTotal();
  }
}

function updateTotal() {
  const totalPrice = document.getElementById('total-price');
  if (totalPrice) {
    totalPrice.textContent = formatPrice(calculateTotal());
  }
}

// ===== Cart Actions =====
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

// ===== Modal Functions =====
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
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(checkoutForm);
      const fullname = formData.get('fullname');
      const email = formData.get('email');

      if (!fullname || !email) {
        return;
      }

      // Show success state
      const modalForm = document.querySelector('.modal__form');
      const modalSuccess = document.getElementById('checkout-success');

      if (modalForm && modalSuccess) {
        modalForm.style.display = 'none';
        modalSuccess.style.display = 'block';
      }
    });
  }
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
  loadCartFromLocalStorage();
  updateCartBadge();
  renderCart();
  setupCheckoutForm();

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeModal();
    }
  });
});
