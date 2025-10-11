class KotozavodAPI {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
    this.token = localStorage.getItem('kotozavod_token');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    if (this.token) {
      config.headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async register(email, password, name, phone) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, phone })
    });

    if (data.token) {
      this.token = data.token;
      localStorage.setItem('kotozavod_token', this.token);
      localStorage.setItem('kotozavod_user', JSON.stringify(data.user));
    }

    return data;
  }

  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (data.token) {
      this.token = data.token;
      localStorage.setItem('kotozavod_token', this.token);
      localStorage.setItem('kotozavod_user', JSON.stringify(data.user));
    }

    return data;
  }

  logout() {
    this.token = null;
    localStorage.removeItem('kotozavod_token');
    localStorage.removeItem('kotozavod_user');
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('kotozavod_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated() {
    return !!this.token;
  }

  async createCat(catData) {
    return await this.request('/cats', {
      method: 'POST',
      body: JSON.stringify(catData)
    });
  }

  async getCats(userId = null, status = 'available') {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (status) params.append('status', status);

    const query = params.toString() ? `?${params.toString()}` : '';
    return await this.request(`/cats${query}`);
  }

  async getCat(id) {
    return await this.request(`/cats/${id}`);
  }

  async createOrder(orderData) {
    return await this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  async getOrders() {
    return await this.request('/orders');
  }

  async createReview(reviewData) {
    return await this.request('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
  }

  async getReviews(catId = null) {
    const query = catId ? `?cat_id=${catId}` : '';
    return await this.request(`/reviews${query}`);
  }
}

window.api = new KotozavodAPI();

function showAuthModal() {
  const modal = document.createElement('div');
  modal.className = 'auth-modal';
  modal.innerHTML = `
    <div class="auth-modal__overlay" onclick="closeAuthModal()"></div>
    <div class="auth-modal__content">
      <button class="auth-modal__close" onclick="closeAuthModal()">×</button>
      
      <div class="auth-tabs">
        <button class="auth-tab active" onclick="switchAuthTab('login')">Вход</button>
        <button class="auth-tab" onclick="switchAuthTab('register')">Регистрация</button>
      </div>

      <form class="auth-form" id="login-form" onsubmit="handleLogin(event)">
        <h3>Вход в аккаунт</h3>
        <div class="form__field">
          <label for="login-email">E-mail</label>
          <input type="email" id="login-email" required>
        </div>
        <div class="form__field">
          <label for="login-password">Пароль</label>
          <input type="password" id="login-password" required>
        </div>
        <button type="submit" class="btn btn--primary">Войти</button>
      </form>

      <form class="auth-form" id="register-form" onsubmit="handleRegister(event)" style="display: none;">
        <h3>Регистрация</h3>
        <div class="form__field">
          <label for="register-name">Имя</label>
          <input type="text" id="register-name" required>
        </div>
        <div class="form__field">
          <label for="register-email">E-mail</label>
          <input type="email" id="register-email" required>
        </div>
        <div class="form__field">
          <label for="register-phone">Телефон</label>
          <input type="tel" id="register-phone">
        </div>
        <div class="form__field">
          <label for="register-password">Пароль</label>
          <input type="password" id="register-password" required>
        </div>
        <button type="submit" class="btn btn--primary">Зарегистрироваться</button>
      </form>

      <div class="auth-message" id="auth-message"></div>
    </div>
  `;

  document.body.appendChild(modal);
}

function closeAuthModal() {
  const modal = document.querySelector('.auth-modal');
  if (modal) {
    modal.remove();
  }
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabs = document.querySelectorAll('.auth-tab');

  tabs.forEach(t => t.classList.remove('active'));

  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    tabs[0].classList.add('active');
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    tabs[1].classList.add('active');
  }
}

async function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    await api.login(email, password);
    closeAuthModal();
    updateAuthUI();
    showSuccessMessage('Добро пожаловать!');
  } catch (error) {
    showAuthMessage(error.message, 'error');
  }
}

async function handleRegister(event) {
  event.preventDefault();
  
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const phone = document.getElementById('register-phone').value;
  const password = document.getElementById('register-password').value;

  try {
    await api.register(email, password, name, phone);
    closeAuthModal();
    updateAuthUI();
    showSuccessMessage('Регистрация успешна!');
  } catch (error) {
    showAuthMessage(error.message, 'error');
  }
}

function showAuthMessage(message, type) {
  const messageEl = document.getElementById('auth-message');
  if (messageEl) {
    messageEl.textContent = message;
    messageEl.className = `auth-message ${type}`;
  }
}

function updateAuthUI() {
  const user = api.getCurrentUser();
  const profileBtn = document.querySelector('.header__actions .icon-btn[aria-label="Профиль"]');
  
  if (user) {
    if (profileBtn) {
      profileBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 10C12.21 10 14 8.21 14 6C14 3.79 12.21 2 10 2C7.79 2 6 3.79 6 6C6 8.21 7.79 10 10 10ZM10 12C7.33 12 2 13.34 2 16V18H18V16C18 13.34 12.67 12 10 12Z" fill="currentColor"/>
        </svg>
        <span class="user-name">${user.name}</span>
      `;
      profileBtn.onclick = showUserMenu;
    }
  } else {
    if (profileBtn) {
      profileBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 10C12.21 10 14 8.21 14 6C14 3.79 12.21 2 10 2C7.79 2 6 3.79 6 6C6 8.21 7.79 10 10 10ZM10 12C7.33 12 2 13.34 2 16V18H18V16C18 13.34 12.67 12 10 12Z" fill="currentColor"/>
        </svg>
      `;
      profileBtn.onclick = showAuthModal;
    }
  }
}

function showUserMenu() {
  const user = api.getCurrentUser();
  if (!user) return;

  const menu = document.createElement('div');
  menu.className = 'user-menu';
  menu.innerHTML = `
    <div class="user-menu__item">
      <strong>${user.name}</strong>
      <small>${user.email}</small>
    </div>
    <div class="user-menu__item" onclick="showMyOrders()">Мои заказы</div>
    <div class="user-menu__item" onclick="showMyCats()">Мои котики</div>
    <div class="user-menu__item" onclick="logout()">Выйти</div>
  `;

  // Position menu
  const profileBtn = document.querySelector('.header__actions .icon-btn[aria-label="Профиль"]');
  const rect = profileBtn.getBoundingClientRect();
  menu.style.position = 'fixed';
  menu.style.top = `${rect.bottom + 5}px`;
  menu.style.right = `${window.innerWidth - rect.right}px`;
  menu.style.zIndex = '1000';

  document.body.appendChild(menu);

  // Close menu on click outside
  setTimeout(() => {
    document.addEventListener('click', function closeMenu(e) {
      if (!menu.contains(e.target) && e.target !== profileBtn) {
        menu.remove();
        document.removeEventListener('click', closeMenu);
      }
    });
  }, 100);
}

function logout() {
  api.logout();
  updateAuthUI();
  showSuccessMessage('Вы вышли из аккаунта');
}

function showMyOrders() {
  // TODO: Implement orders page
  showSuccessMessage('Страница заказов в разработке');
}

function showMyCats() {
  // TODO: Implement my cats page
  showSuccessMessage('Страница моих котиков в разработке');
}

document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
});
