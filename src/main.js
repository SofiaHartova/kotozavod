let cart = [];

let currentStep = 0;
let catConfig = {};
let builderSteps = [];
let MANIFEST = null;

const translations = {
  sleek: "Худое",
  chonk: "Пухлое",

  ginger: "Рыжий",
  gray: "Серый",
  black: "Чёрный",
  white: "Белый",
  cream: "Кремовый",
  
  straight: "Прямой",
  curled: "Закрученный",
  fluffy: "Пушистый",
  bobtail: "Короткий",

  default: "Обычные",
  socks_short: "Носочки короткие",
  socks_long: "Носочки длинные",

  round: "Круглая",
  oval: "Овальная",
  triangle: "Треугольная",
  fluffy: "Пушистая",
  
  pointy: "Острые",
  rounded: "Закруглённые",
  folded: "Сложенные",
  tufted: "С кисточками",
  
  green: "Зелёные",
  blue: "Голубые",
  amber: "Янтарные",
  hetero: "Разноцветные",
  teal: "Бирюзовые",
  violet: "Фиолетовые",
  happy: "Весёлые",
  
  smile: "Улыбка",
  tongue: "Язычок",
  
  tabby_ginger: "Полосатый рыжий",
  tabby_gray: "Полосатый серый",
  spots: "Пятнистый",
  tuxedo: "Смокинг",
  calico: "Трёхцветный",
  points_siamese: "Сиамский окрас",
  
  collar: "Ошейник",
  bowtie: "Бабочка",
  glasses: "Очки",
  red: "красный",
  blue: "синий",
  pink: "розовый"
};

async function loadManifest() {
  try {
    const response = await fetch('/svg/manifest.json');
    if (!response.ok) throw new Error('Failed to load manifest');
    MANIFEST = await response.json();
    return MANIFEST;
  } catch (error) {
    console.error('Error loading manifest:', error);
    return null;
  }
}

function generateCombinations(pattern) {
  function expandNestedOptions(str) {
    const result = [];
    let i = 0;
    
    while (i < str.length) {
      let current = '';
      let depth = 0;
      let start = i;
      
      while (i < str.length && str[i] === ' ') i++;
      start = i;
      
      while (i < str.length) {
        const char = str[i];
        
        if (char === '(') {
          depth++;
          current += char;
        } else if (char === ')') {
          depth--;
          current += char;
        } else if (char === '|' && depth === 0) {
          break;
        } else {
          current += char;
        }
        i++;
      }
      
      if (current.trim()) {
        const processed = processNestedParentheses(current.trim());
        result.push(...processed);
      }
      
      if (i < str.length && str[i] === '|') {
        i++;
      }
    }
    
    return result.length > 0 ? result : [str];
  }
  
  function processNestedParentheses(str) {
    const result = [];
    const parenIndex = str.indexOf('(');
    
    if (parenIndex === -1) {
      return [str];
    }
    
    const base = str.substring(0, parenIndex).replace(/_$/, '');
    const rest = str.substring(parenIndex + 1);
    const closingParen = rest.indexOf(')');
    
    if (closingParen === -1) {
      return [str]; 
    }
    
    const nestedOptions = rest.substring(0, closingParen).split('|').map(s => s.trim());
    
    nestedOptions.forEach(nested => {
      result.push(base ? `${base}_${nested}` : nested);
    });
    
    return result;
  }
  
  const regex = /\[([^\]]+)\]/g;
  const matches = [];
  let match;
  
  while ((match = regex.exec(pattern)) !== null) {
    const optionsStr = match[1];
    const expanded = expandNestedOptions(optionsStr);
    matches.push(expanded);
  }
  
  if (matches.length === 0) {
    const fileName = pattern.replace('.svg', '');
    return [{
      value: fileName,
      filename: pattern,
      displayName: getDisplayName(fileName)
    }];
  }
  
  function cartesianProduct(arrays) {
    return arrays.reduce((acc, curr) => {
      return acc.flatMap(x => curr.map(y => [...x, y]));
    }, [[]]);
  }
  
  const combinations = cartesianProduct(matches);
  const componentType = pattern.split('_')[0];
  
  return combinations.map(combo => {
    const value = combo.join('_');
    let filename = pattern;
    
    let comboIndex = 0;
    filename = filename.replace(/\[([^\]]+)\]/g, () => {
      return combo[comboIndex++];
    });
    
    return {
      value: value,
      filename: filename,
      displayName: getDisplayName(`${componentType}_${value}`)
    };
  });
}

function getDisplayName(key) {
  const parts = key.split('_');
  // Убираем первую часть (название компонента: body, tail и т.д.)
  const componentTypes = ['body', 'tail', 'paws', 'head', 'ears', 'eyes', 'muzzle', 'whiskers', 'pattern', 'accessory'];
  // Убираем только первую часть, если она является типом компонента
  const filteredParts = parts.length > 0 && componentTypes.includes(parts[0]) 
    ? parts.slice(1) 
    : parts;
  
  const translatedParts = filteredParts.map(part => {
    if (translations[part]) {
      return translations[part];
    }
    const subParts = part.split('_');
    if (subParts.length > 1) {
      const translatedSubParts = subParts.map(subPart => translations[subPart] || subPart);
      return translatedSubParts.join(' ');
    }
    return part;
  });
  return translatedParts.join(' ');
}

function parseManifest() {
  if (!MANIFEST) {
    console.error('Manifest not loaded');
    return;
  }

  const stepNames = {
    "body": "Тело",
    "tail": "Хвост",
    "paws": "Лапы",
    "head": "Голова",
    "ears": "Уши",
    "eyes": "Глаза",
    "muzzle": "Морда",
    "whiskers": "Усы",
    "pattern": "Узор",
    "accessory": "Аксессуар"
  };

  builderSteps = MANIFEST.order.map((pattern, index) => {
    const componentType = pattern.split('_')[0];
    const stepId = componentType;
    const stepName = stepNames[componentType] || `Шаг ${index + 1}`;
    
    const combinations = generateCombinations(pattern);
    
    const options = combinations.map(combo => ({
      value: combo.value,
      filename: combo.filename,
      displayName: combo.displayName,
      svgPath: `/svg/${combo.filename}`
    }));

    // Не устанавливаем дефолтные значения автоматически - пусть пользователь выбирает
    // Это предотвращает автоматический выбор ginger (рыжего) цвета

    return {
      id: stepId,
      name: stepName,
      pattern: pattern,
      options: options
    };
  });

  builderSteps.push({
    id: "summary",
    name: "Обзор",
    options: [],
    isSummary: true
  });

  if (!catConfig.summary) {
    catConfig.summary = "ready";
  }
}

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
  const nextBtn = document.getElementById('next-step');
  const prevBtn = document.getElementById('prev-step');
  const addToCartBtn = document.getElementById('add-to-cart');

  if (nextBtn) nextBtn.addEventListener('click', nextStep);
  if (prevBtn) prevBtn.addEventListener('click', prevStep);
  if (addToCartBtn) addToCartBtn.addEventListener('click', addCustomCatToCart);

  renderBuilderSteps();
  updateBuilderUI();
}

function renderBuilderSteps() {
  const builderOptionsContainer = document.getElementById('builder-options-container');
  if (!builderOptionsContainer) {
    const builderOptions = document.querySelector('.builder__options');
    if (builderOptions) {
      builderOptions.innerHTML = '<div id="builder-options-container"></div>';
      const container = document.getElementById('builder-options-container');
      if (container) {
        renderStepsToContainer(container);
      }
    }
    return;
  }

  renderStepsToContainer(builderOptionsContainer);
}

function renderStepsToContainer(container) {
  container.innerHTML = '';
  
  builderSteps.forEach((step, index) => {
    if (step.isSummary) return;
    
    const stepElement = document.createElement('div');
    stepElement.className = `builder__step ${index === currentStep ? 'active' : ''}`;
    stepElement.dataset.step = index;
    stepElement.innerHTML = `
      <h3 class="builder__step-title">${index + 1}. ${step.name}</h3>
      <div class="options-grid" id="options-for-step-${step.id}">
        ${step.options.map(option => {
          const isActive = catConfig[step.id] === option.value ? 'active' : '';
          return `
          <div class="option-card ${isActive}" data-step-id="${step.id}" data-option-value="${option.value}">
            <div class="option-card__image">
              <img src="${option.svgPath}" alt="${option.displayName}" onerror="this.style.display='none'">
            </div>
            <span class="option-card__name">${option.displayName}</span>
          </div>
        `;
        }).join('')}
      </div>
    `;
    container.appendChild(stepElement);
  });

  document.querySelectorAll('.option-card').forEach(card => {
    card.addEventListener('click', handleOptionSelect);
  });
}

function handleOptionSelect(event) {
  const card = event.currentTarget;
  const stepId = card.dataset.stepId;
  const optionValue = card.dataset.optionValue;

  const currentStepElement = document.querySelector(`.builder__step[data-step="${currentStep}"]`);
  if (currentStepElement) {
    currentStepElement.querySelectorAll('.option-card').forEach(sibling => {
      sibling.classList.remove('active');
    });
  }
  
  card.classList.add('active');

  catConfig[stepId] = optionValue;
  
  // Отладка для body
  if (stepId === 'body') {
    console.log(`🎨 Body selected: value="${optionValue}", saved to catConfig.body`);
  }

  // Если выбран body, применяем цвет ко всем частям, которые зависят от цвета
  if (stepId === 'body') {
    const colorParts = optionValue.split('_');
    const colors = ['ginger', 'gray', 'black', 'white', 'cream'];
    const selectedColor = colorParts.find(part => colors.includes(part)) || colorParts[colorParts.length - 1];
    
    // Применяем цвет к tail, paws, head, ears
    const colorDependentSteps = ['tail', 'paws', 'head', 'ears'];
    colorDependentSteps.forEach(dependentStepId => {
      const step = builderSteps.find(s => s.id === dependentStepId);
      if (step && step.options.length > 0) {
        // Если значение еще не выбрано, берем первую опцию с нужным цветом
        let currentValue = catConfig[dependentStepId];
        
        if (!currentValue) {
          // Ищем первую опцию с выбранным цветом
          const colorOption = step.options.find(opt => {
            const parts = opt.value.split('_');
            return parts.includes(selectedColor);
          });
          if (colorOption) {
            currentValue = colorOption.value;
          } else {
            // Если не нашли, берем первую опцию и заменяем цвет
            currentValue = step.options[0].value;
          }
        }
        
        // Извлекаем части без цвета
        const currentParts = currentValue.split('_');
        const lastPart = currentParts[currentParts.length - 1];
        
        // Если последняя часть - цвет, заменяем её
        if (colors.includes(lastPart)) {
          currentParts[currentParts.length - 1] = selectedColor;
        } else {
          // Если цвета нет, добавляем его
          currentParts.push(selectedColor);
        }
        
        const newValue = currentParts.join('_');
        
        // Проверяем, существует ли такая опция
        const optionExists = step.options.find(opt => opt.value === newValue);
        if (optionExists) {
          catConfig[dependentStepId] = newValue;
          
          // Обновляем активную карточку в UI
          const stepElement = document.querySelector(`.builder__step[data-step="${builderSteps.indexOf(step)}"]`);
          if (stepElement) {
            stepElement.querySelectorAll('.option-card').forEach(card => {
              card.classList.remove('active');
              if (card.dataset.optionValue === newValue) {
                card.classList.add('active');
              }
            });
          }
        }
      }
    });
  }

  updateCatPreview();
  updateBuilderUI();
}

function nextStep() {
  if (currentStep < builderSteps.length - 1) {
    currentStep++;
    updateBuilderUI();
  }
}

function prevStep() {
  if (currentStep > 0) {
    currentStep--;
    updateBuilderUI();
  }
}

function updateBuilderUI() {
  const steps = document.querySelectorAll('.builder__step');
  const nextBtn = document.getElementById('next-step');
  const prevBtn = document.getElementById('prev-step');
  const addToCartBtn = document.getElementById('add-to-cart');

  steps.forEach((step, index) => {
    step.classList.toggle('active', index === currentStep);
  });

  if (prevBtn) {
    prevBtn.style.display = currentStep > 0 ? 'block' : 'none';
  }

  const currentBuilderStep = builderSteps[currentStep];
  if (currentBuilderStep && currentBuilderStep.isSummary) {
    if (nextBtn) nextBtn.style.display = 'none';
    if (addToCartBtn) addToCartBtn.style.display = 'block';
  } else {
    if (nextBtn) nextBtn.style.display = 'block';
    if (addToCartBtn) addToCartBtn.style.display = 'none';
  }

  // Отключаем кнопку "Далее" если не выбрана опция
  if (nextBtn && !currentBuilderStep.isSummary) {
    const currentStepId = builderSteps[currentStep].id;
    const hasSelection = !!catConfig[currentStepId];
    nextBtn.disabled = !hasSelection;
  } else if (nextBtn) {
    nextBtn.disabled = false;
  }

  // Обновляем активное состояние карточек
  document.querySelectorAll('.option-card').forEach(card => {
    const stepId = card.dataset.stepId;
    const optionValue = card.dataset.optionValue;
    card.classList.toggle('active', catConfig[stepId] === optionValue);
  });

  // Обновляем индикатор шага
  const stepIndicator = document.getElementById('step-indicator');
  if (stepIndicator) {
    stepIndicator.textContent = `Шаг ${currentStep + 1} из ${builderSteps.length}`;
  }
}

async function updateCatPreview() {
  const preview = document.getElementById('builder-preview');
  const info = document.getElementById('preview-info');
  if (!preview || !info) return;

  // Генерируем промежуточный SVG на основе выбранных шагов
  let partialSvg = await generateCatSVG();
  preview.innerHTML = partialSvg;
  
  // Принудительно обновляем превью если выбран body (для гарантии обновления цвета)
  if (catConfig.body) {
    // Небольшая задержка для гарантии обновления
    setTimeout(async () => {
      const updatedSvg = await generateCatSVG();
      preview.innerHTML = updatedSvg;
    }, 100);
  }

  // Формируем описание на русском
  const descriptionParts = [];
  for (const step of builderSteps) {
    if (step.isSummary) continue;
    if (catConfig[step.id]) {
      const option = step.options.find(opt => opt.value === catConfig[step.id]);
      if (option) {
        descriptionParts.push(`${step.name}: ${option.displayName}`);
      }
    }
  }

  if (descriptionParts.length === 0) {
    info.innerHTML = '<p>Выберите параметры для создания котика</p>';
  } else {
    const price = calculateCatPrice();
    info.innerHTML = `
      <h4>Ваш котик</h4>
      <p>${descriptionParts.join('<br>')}</p>
      ${price > 0 ? `<div class="preview-price">${formatPrice(price)}</div>` : ''}
    `;
  }
}

async function generateCatSVG() {
  if (!MANIFEST) return '<svg width="300" height="300"></svg>';
  
  let svgContent = `<svg width="${MANIFEST.canvas.width}" height="${MANIFEST.canvas.height}" viewBox="${MANIFEST.canvas.viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg">`;

  // Получаем цвет из body, если он выбран
  let selectedColor = null;
  if (catConfig.body) {
    const bodyParts = catConfig.body.split('_');
    const colors = ['ginger', 'gray', 'black', 'white', 'cream'];
    selectedColor = bodyParts.find(part => colors.includes(part)) || bodyParts[bodyParts.length - 1];
  }

  // Порядок загрузки важен - сначала body, потом остальное
  const stepOrder = ['body', 'tail', 'paws', 'head', 'ears', 'eyes', 'muzzle', 'whiskers', 'pattern', 'accessory'];
  
  for (const stepId of stepOrder) {
    const step = builderSteps.find(s => s.id === stepId);
    if (!step || step.isSummary) continue;
    
    if (catConfig[step.id]) {
      let optionValue = catConfig[step.id];
      
      // Для body - КРИТИЧЕСКИ ВАЖНО: используем ТОЧНО выбранное значение, без fallback!
      if (step.id === 'body') {
        // Ищем ТОЧНОЕ совпадение по value
        let selectedOption = step.options.find(opt => opt.value === optionValue);
        
        if (!selectedOption) {
          // Если не нашли, пробуем найти по filename
          const bodyFilename = `body_${optionValue}.svg`;
          selectedOption = step.options.find(opt => opt.filename === bodyFilename);
        }
        
        if (selectedOption) {
          // Загружаем SVG с кеш-бастером чтобы избежать кеширования
          try {
            const cacheBuster = `?t=${Date.now()}`;
            const response = await fetch(selectedOption.svgPath + cacheBuster);
            if (response.ok) {
              const svgPart = await response.text();
              const innerSvgContent = svgPart.replace(/<svg[^>]*?>|<\/svg>/g, '');
              svgContent += innerSvgContent;
              console.log(`✅ Body SVG loaded: ${selectedOption.svgPath}, value: ${optionValue}, color: ${selectedColor || 'unknown'}`);
            } else {
              console.error(`❌ Could not load body SVG: ${selectedOption.svgPath} - ${response.statusText}`);
            }
          } catch (error) {
            console.error(`❌ Error fetching body SVG:`, error);
          }
        } else {
          console.error(`❌ Body option NOT FOUND! Value: ${optionValue}, Available:`, step.options.map(o => o.value));
        }
        continue; // Пропускаем остальную логику для body
      }
      
      // Для остальных частей - применяем цвет из body
      const colorDependentSteps = ['tail', 'paws', 'head', 'ears'];
      if (selectedColor && colorDependentSteps.includes(step.id)) {
        const valueParts = optionValue.split('_');
        const colors = ['ginger', 'gray', 'black', 'white', 'cream'];
        const lastPart = valueParts[valueParts.length - 1];
        
        // Если последняя часть - цвет, заменяем его
        if (colors.includes(lastPart)) {
          valueParts[valueParts.length - 1] = selectedColor;
          optionValue = valueParts.join('_');
        } else {
          // Если цвета нет, добавляем его
          optionValue = `${optionValue}_${selectedColor}`;
        }
      }
      
      // Ищем точное совпадение
      let selectedOption = step.options.find(opt => opt.value === optionValue);
      
      // Если не нашли, ищем вариант с правильным цветом (для других частей)
      if (!selectedOption && selectedColor && colorDependentSteps.includes(step.id)) {
        selectedOption = step.options.find(opt => {
          const optParts = opt.value.split('_');
          const configParts = optionValue.split('_');
          // Сравниваем структуру без цвета
          const optWithoutColor = optParts.filter(p => !['ginger', 'gray', 'black', 'white', 'cream'].includes(p));
          const configWithoutColor = configParts.filter(p => !['ginger', 'gray', 'black', 'white', 'cream'].includes(p));
          return optWithoutColor.join('_') === configWithoutColor.join('_') && optParts.includes(selectedColor);
        });
      }
      
      if (selectedOption) {
        try {
          const response = await fetch(selectedOption.svgPath);
          if (response.ok) {
            const svgPart = await response.text();
            const innerSvgContent = svgPart.replace(/<svg[^>]*?>|<\/svg>/g, '');
            svgContent += innerSvgContent;
          } else {
            console.warn(`Could not load SVG for ${selectedOption.svgPath}: ${response.statusText}`);
          }
        } catch (error) {
          console.error(`Error fetching SVG for ${selectedOption.svgPath}:`, error);
        }
      } else {
        console.warn(`Option not found for ${step.id}: ${optionValue}`);
      }
    }
  }

  svgContent += '</svg>';
  return svgContent;
}

// Создание рандомного кота
window.createRandomCat = function() {
  if (!MANIFEST || builderSteps.length === 0) {
    showSuccessMessage('Загрузка конструктора...');
    setTimeout(() => {
      if (builderSteps.length > 0) {
        createRandomCat();
      }
    }, 500);
    return;
  }

  // Выбираем случайный цвет для всех частей
  const colors = ['ginger', 'gray', 'black', 'white', 'cream'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];

  // Сбрасываем конфигурацию
  catConfig = {};

  // Для каждого шага выбираем случайную опцию
  for (const step of builderSteps) {
    if (step.isSummary) {
      catConfig[step.id] = 'ready';
      continue;
    }

    if (step.options.length === 0) continue;

    let randomOption;
    
    // Для частей, зависящих от цвета, выбираем опцию с выбранным цветом
    const colorDependentSteps = ['body', 'tail', 'paws', 'head', 'ears'];
    if (colorDependentSteps.includes(step.id)) {
      // Фильтруем опции с нужным цветом
      const colorOptions = step.options.filter(opt => {
        const parts = opt.value.split('_');
        return parts.includes(randomColor);
      });
      
      if (colorOptions.length > 0) {
        randomOption = colorOptions[Math.floor(Math.random() * colorOptions.length)];
      } else {
        randomOption = step.options[Math.floor(Math.random() * step.options.length)];
      }
    } else {
      // Для остальных частей выбираем любую опцию
      randomOption = step.options[Math.floor(Math.random() * step.options.length)];
    }

    if (randomOption) {
      catConfig[step.id] = randomOption.value;
    }
  }

  // Прокручиваем к конструктору
  scrollToBuilder();
  
  // Обновляем UI
  renderBuilderSteps();
  
  // Устанавливаем текущий шаг на последний (summary)
  currentStep = builderSteps.length - 1;
  updateBuilderUI();
  updateCatPreview();
  
  // Обновляем активные карточки
  setTimeout(() => {
    for (const step of builderSteps) {
      if (step.isSummary) continue;
      if (catConfig[step.id]) {
        const stepElement = document.querySelector(`.builder__step[data-step="${builderSteps.indexOf(step)}"]`);
        if (stepElement) {
          const card = stepElement.querySelector(`[data-option-value="${catConfig[step.id]}"]`);
          if (card) {
            stepElement.querySelectorAll('.option-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
          }
        }
      }
    }
    
    // Автоматически добавляем кота в корзину
    addCustomCatToCart();
  }, 200);
  
  showSuccessMessage('Рандомный котик создан и добавлен в корзину! 🎲');
};

// Загрузка дефолтного кота для hero секции
async function loadDefaultCat() {
  if (!MANIFEST) return;
  
  const heroPreview = document.getElementById('hero-preview');
  if (!heroPreview) return;

  // Дефолтные компоненты (первые варианты из каждого шага)
  const defaultComponents = [
    'body_sleek_ginger.svg',
    'tail_straight_ginger.svg',
    'paws_default_ginger.svg',
    'head_round_ginger.svg',
    'ears_pointy_ginger.svg',
    'eyes_round_green.svg',
    'muzzle_default.svg',
    'whiskers_default.svg',
    'pattern_tabby_ginger.svg'
  ];

  let svgContent = `<svg width="${MANIFEST.canvas.width}" height="${MANIFEST.canvas.height}" viewBox="${MANIFEST.canvas.viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg">`;

  for (const component of defaultComponents) {
    try {
      const response = await fetch(`/svg/${component}`);
      if (response.ok) {
        const svgPart = await response.text();
        const innerSvgContent = svgPart.replace(/<svg[^>]*?>|<\/svg>/g, '');
        svgContent += innerSvgContent;
      }
    } catch (error) {
      console.error(`Error loading default cat component ${component}:`, error);
    }
  }

  svgContent += '</svg>';
  heroPreview.innerHTML = svgContent;
}

function calculateCatPrice() {
  let totalPrice = 0;
  const basePrice = 5000;
  const accessoryPrice = 3000;
  
  for (const step of builderSteps) {
    if (catConfig[step.id] && !step.isSummary) {
      totalPrice += basePrice;
      if (step.id === "accessory") {
        totalPrice += accessoryPrice;
      }
    }
  }
  return totalPrice > 0 ? totalPrice : 0;
}

async function addCustomCatToCart() {
  const allStepsSelected = builderSteps.every(step => catConfig[step.id] || step.isSummary);
  if (!allStepsSelected) {
    showFormMessage('Пожалуйста, выберите все параметры котика перед добавлением в корзину', 'error');
    return;
  }

  const nameParts = [];
  for (const step of builderSteps) {
    if (step.isSummary) continue;
    if (catConfig[step.id]) {
      const option = step.options.find(opt => opt.value === catConfig[step.id]);
      if (option) {
        nameParts.push(option.displayName);
      }
    }
  }
  const name = `Кастомный котик (${nameParts.join(', ')})`;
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

  if (api && api.isAuthenticated()) {
    try {
      const catData = {
        name,
        breed: catConfig.body ? catConfig.body.split('_')[0] : 'default',
        color: catConfig.body ? catConfig.body.split('_').slice(-1)[0] : 'default',
        personality: 'custom',
        age: 'custom',
        accessory: catConfig.accessory || 'none',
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
const reviews = [
  { id: 1, name: 'Анна', text: 'Мой котик просто чудо! Ласковый и игривый, дети в восторге!', avatar: '😺' },
  { id: 2, name: 'Михаил', text: 'Отличное качество! Котик точно как на картинке, очень доволен покупкой.', avatar: '🐱' },
  { id: 3, name: 'Елена', text: 'Быстрая доставка, котик пришёл в отличном настроении. Рекомендую!', avatar: '😸' },
  { id: 4, name: 'Дмитрий', text: 'Заказывал двух котиков, оба прекрасные! Теперь дома веселье.', avatar: '😻' },
  { id: 5, name: 'Ольга', text: 'Котик стал лучшим другом для всей семьи. Спасибо КОТОЗАВОД!', avatar: '😹' },
  { id: 6, name: 'Сергей', text: 'Превзошло все ожидания! Котик умный и воспитанный.', avatar: '😼' }
];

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

  const cardWidth = 280 + 24;
  const offset = currentSlide * cardWidth * getVisibleSlides();
  track.style.transform = `translateX(-${offset}px)`;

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

    showFormMessage('Спасибо! Мы свяжемся с вами в ближайшее время.', 'success');
    form.reset();
  });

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

document.addEventListener('DOMContentLoaded', async () => {
  await loadManifest();
  
  if (MANIFEST) {
    parseManifest();
    loadCartFromLocalStorage();
    updateCartBadge();
    initializeCatBuilder();
    // Загружаем дефолтного кота в hero секцию
    await loadDefaultCat();
  } else {
    console.error('Failed to load manifest.json');
  }
  
  renderCarousel();
  setupContactForm();
  setupSmoothScroll();

  window.addEventListener('resize', () => {
    updateCarousel();
  });
});
