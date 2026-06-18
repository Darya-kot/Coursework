import { loadWishes, updateWish, deleteWish, addWish } from './data.js';
import { QUOTES_BANK } from './constants.js';

// DOM-ссылки (будут установлены при инициализации)
let contentDiv, filtersDiv, quoteSpan;

/**
 * Инициализирует ссылки на DOM-элементы.
 * @param {HTMLElement} content - контейнер для динамического контента
 * @param {HTMLElement} filters - блок фильтров
 * @param {HTMLElement} quote - элемент для отображения цитаты
 */
export function initUI(content, filters, quote) {
  contentDiv = content;
  filtersDiv = filters;
  quoteSpan = quote;
}

// --- Утилиты ---
export function getRandomQuote() {
  return QUOTES_BANK[Math.floor(Math.random() * QUOTES_BANK.length)];
}

export function priorityText(priority) {
  return priority === 'urgent' ? 'Срочно ❗' : 'Когда-нибудь 🌱';
}

export function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, (m) => {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// --- Рендеринг ---

/**
 * Отображает цитату.
 */
export function renderQuote() {
  if (quoteSpan) quoteSpan.textContent = getRandomQuote();
}

/**
 * Рендерит главный список с учётом фильтров.
 * @param {Function} showDetail - функция для перехода к детальному просмотру
 */
export function renderMainView(showDetail) {
  if (!contentDiv || !filtersDiv) return;
  filtersDiv.style.display = 'flex';
  let wishes = loadWishes();
  const statusFilter = document.getElementById('statusFilter').value;
  const priorityFilter = document.getElementById('priorityFilter').value;

  let filtered = wishes.filter(w => {
    let matchStatus = true;
    if (statusFilter === 'active') matchStatus = w.status === 'active';
    else if (statusFilter === 'completed') matchStatus = w.status === 'completed';
    let matchPriority = true;
    if (priorityFilter === 'urgent') matchPriority = w.priority === 'urgent';
    else if (priorityFilter === 'someday') matchPriority = w.priority === 'someday';
    return matchStatus && matchPriority;
  });

  if (filtered.length === 0) {
    contentDiv.innerHTML = `<div style="text-align:center; padding:3rem; background:rgba(255,255,255,0.8); border-radius:2rem; backdrop-filter:blur(4px);"><i class="fas fa-cloud-moon"></i> <br/> Ничего не найдено. Добавьте новое желание!</div>`;
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'wish-grid';
  filtered.forEach(wish => {
    const card = document.createElement('div');
    card.className = 'wish-card';
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      showDetail(wish.id);
    });
    const imageHtml = wish.imageData
      ? `<img src="${wish.imageData}" alt="иллюстрация">`
      : `<div class="no-img"><i class="fas fa-image"></i> нет фото</div>`;
    const priorityClass = wish.priority === 'urgent' ? 'priority-urgent' : 'priority-someday';
    const statusClass = wish.status === 'completed' ? 'status-completed' : '';
    const statusText = wish.status === 'completed' ? '✓ Выполнено' : '● В процессе';
    card.innerHTML = `
      <div class="card-img">${imageHtml}</div>
      <div class="card-info">
        <div class="card-title">
          <span>${escapeHtml(wish.title)}</span>
          <span class="priority-badge ${priorityClass}">${priorityText(wish.priority)}</span>
        </div>
        <div><span class="status-chip ${statusClass}">${statusText}</span></div>
        <div class="card-footer">
          <span><i class="far fa-calendar-alt"></i> ${wish.dateAdded || 'недавно'}</span>
          <span><i class="fas fa-info-circle"></i> подробнее</span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
  contentDiv.innerHTML = '';
  contentDiv.appendChild(grid);
}

/**
 * Рендерит раздел выполненных желаний.
 * @param {Function} showDetail - функция для перехода к детальному просмотру
 * @param {Function} switchView - функция переключения вида
 */
export function renderCompletedSection(showDetail, switchView) {
  if (!contentDiv) return;
  filtersDiv.style.display = 'none';
  let wishes = loadWishes();
  const completedWishes = wishes.filter(w => w.status === 'completed');
  if (completedWishes.length === 0) {
    contentDiv.innerHTML = `<div style="background:rgba(255,255,255,0.8); border-radius:2rem; padding:2rem; text-align:center; backdrop-filter:blur(4px);"><i class="fas fa-check-circle"></i> Пока нет выполненных желаний. Добавьте и отметьте!</div>`;
    return;
  }
  const grid = document.createElement('div');
  grid.className = 'wish-grid';
  completedWishes.forEach(wish => {
    const card = document.createElement('div');
    card.className = 'wish-card';
    card.addEventListener('click', () => showDetail(wish.id));
    const imageHtml = wish.imageData ? `<img src="${wish.imageData}">` : `<div class="no-img"><i class="fas fa-image"></i> </div>`;
    const priorityClass = wish.priority === 'urgent' ? 'priority-urgent' : 'priority-someday';
    card.innerHTML = `
      <div class="card-img">${imageHtml}</div>
      <div class="card-info">
        <div class="card-title"><span>${escapeHtml(wish.title)}</span><span class="priority-badge ${priorityClass}">${priorityText(wish.priority)}</span></div>
        <div><span class="status-chip status-completed">🏆 Выполнено</span></div>
        <div class="card-footer"><i class="far fa-calendar-alt"></i> ${wish.dateAdded}</div>
      </div>
    `;
    grid.appendChild(card);
  });
  const backBtn = document.createElement('button');
  backBtn.className = 'btn-secondary btn';
  backBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Назад к списку';
  backBtn.style.marginTop = '1.5rem';
  backBtn.onclick = () => switchView('main');
  contentDiv.innerHTML = '';
  contentDiv.appendChild(grid);
  contentDiv.appendChild(backBtn);
}

/**
 * Рендерит форму добавления нового желания.
 * @param {Function} switchView - функция переключения вида
 */
export function renderAddForm(switchView) {
  if (!contentDiv) return;
  filtersDiv.style.display = 'none';
  contentDiv.innerHTML = `
    <div style="max-width:700px; margin:0 auto; background:rgba(255,255,255,0.9); border-radius:2rem; padding:2rem; backdrop-filter:blur(4px);">
      <h2><i class="fas fa-gift"></i> Новое желание</h2>
      <div id="addFormError" class="error-msg"></div>
      <div class="form-group">
        <label>Название *</label>
        <input type="text" id="wishTitle" placeholder="Купить квартиру, выучить язык...">
      </div>
      <div class="form-group">
        <label>Описание</label>
        <textarea id="wishDesc" rows="3" placeholder="Детали твоей мечты"></textarea>
      </div>
      <div class="form-group">
        <label>Изображение (JPG/PNG)</label>
        <input type="file" id="wishImage" accept="image/jpeg,image/png">
        <div id="imagePreview" style="margin-top:0.5rem;"></div>
      </div>
      <div class="form-group">
        <label>Приоритет</label>
        <select id="wishPriority">
          <option value="urgent">Срочно (высокая важность)</option>
          <option value="someday">Когда-нибудь (низкая срочность)</option>
        </select>
      </div>
      <div>
        <button id="saveWishBtn" class="btn btn-success"><i class="fas fa-save"></i> Сохранить</button>
        <button id="cancelAddBtn" class="btn-secondary btn">Отмена</button>
      </div>
    </div>
  `;

  const fileInput = document.getElementById('wishImage');
  const previewDiv = document.getElementById('imagePreview');

  // Предпросмотр изображения
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        previewDiv.innerHTML = `<img src="${ev.target.result}" style="max-width:120px; border-radius:12px;">`;
        previewDiv.dataset.base64 = ev.target.result;
      };
      reader.readAsDataURL(file);
    } else if (file) {
      previewDiv.innerHTML = '<span class="error-msg">Неверный формат (только JPG/PNG)</span>';
      previewDiv.dataset.base64 = '';
    } else {
      previewDiv.innerHTML = '';
    }
  });

  document.getElementById('saveWishBtn').addEventListener('click', () => {
    const title = document.getElementById('wishTitle').value.trim();
    const errorEl = document.getElementById('addFormError');
    if (!title) {
      errorEl.innerText = 'Название обязательно!';
      return;
    }
    errorEl.innerText = '';
    const description = document.getElementById('wishDesc').value.trim() || '';
    const priority = document.getElementById('wishPriority').value;
    const imageData = previewDiv.dataset.base64 || null;

    const newWish = {
      title,
      description,
      imageData,
      priority,
      status: 'active',
      dateAdded: new Date().toLocaleDateString()
    };
    addWish(newWish);
    switchView('main');
  });

  document.getElementById('cancelAddBtn').addEventListener('click', () => switchView('main'));
}

/**
 * Рендерит форму редактирования желания.
 * @param {number|string} wishId
 * @param {Function} switchView - функция переключения вида
 */
export function renderEditForm(wishId, switchView) {
  if (!contentDiv) return;
  filtersDiv.style.display = 'none';
  const wishes = loadWishes();
  const wish = wishes.find(w => w.id === wishId);
  if (!wish) {
    contentDiv.innerHTML = '<div>Желание не найдено</div>';
    return;
  }

  contentDiv.innerHTML = `
    <div style="max-width:700px; margin:0 auto; background:rgba(255,255,255,0.9); border-radius:2rem; padding:2rem; backdrop-filter:blur(4px);">
      <h2><i class="fas fa-edit"></i> Редактировать желание</h2>
      <div id="editFormError" class="error-msg"></div>
      <div class="form-group">
        <label>Название *</label>
        <input type="text" id="editWishTitle" value="${escapeHtml(wish.title)}">
      </div>
      <div class="form-group">
        <label>Описание</label>
        <textarea id="editWishDesc" rows="3">${escapeHtml(wish.description)}</textarea>
      </div>
      <div class="form-group">
        <label>Изображение (JPG/PNG)</label>
        <input type="file" id="editWishImage" accept="image/jpeg,image/png">
        <div id="editImagePreview" style="margin-top:0.5rem;">
          ${wish.imageData ? `<img src="${wish.imageData}" style="max-width:120px; border-radius:12px;">` : ''}
        </div>
      </div>
      <div class="form-group">
        <label>Приоритет</label>
        <select id="editWishPriority">
          <option value="urgent" ${wish.priority === 'urgent' ? 'selected' : ''}>Срочно (высокая важность)</option>
          <option value="someday" ${wish.priority === 'someday' ? 'selected' : ''}>Когда-нибудь (низкая срочность)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Статус</label>
        <select id="editWishStatus">
          <option value="active" ${wish.status === 'active' ? 'selected' : ''}>Активно</option>
          <option value="completed" ${wish.status === 'completed' ? 'selected' : ''}>Выполнено</option>
        </select>
      </div>
      <div>
        <button id="updateWishBtn" class="btn btn-success"><i class="fas fa-save"></i> Обновить</button>
        <button id="cancelEditBtn" class="btn-secondary btn">Отмена</button>
      </div>
    </div>
  `;

  const fileInput = document.getElementById('editWishImage');
  const previewDiv = document.getElementById('editImagePreview');
  let currentBase64 = wish.imageData || null;

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        previewDiv.innerHTML = `<img src="${ev.target.result}" style="max-width:120px; border-radius:12px;">`;
        previewDiv.dataset.base64 = ev.target.result;
      };
      reader.readAsDataURL(file);
    } else if (file) {
      previewDiv.innerHTML = '<span class="error-msg">Неверный формат (только JPG/PNG)</span>';
      previewDiv.dataset.base64 = '';
    } else {
      previewDiv.innerHTML = wish.imageData ? `<img src="${wish.imageData}" style="max-width:120px; border-radius:12px;">` : '';
    }
  });

  document.getElementById('updateWishBtn').addEventListener('click', () => {
    const title = document.getElementById('editWishTitle').value.trim();
    const errorEl = document.getElementById('editFormError');
    if (!title) {
      errorEl.innerText = 'Название обязательно!';
      return;
    }
    errorEl.innerText = '';
    const description = document.getElementById('editWishDesc').value.trim() || '';
    const priority = document.getElementById('editWishPriority').value;
    const status = document.getElementById('editWishStatus').value;
    let imageData = previewDiv.dataset.base64 !== undefined ? previewDiv.dataset.base64 : currentBase64;
    if (!imageData && wish.imageData) imageData = wish.imageData;

    const updatedWish = {
      ...wish,
      title,
      description,
      imageData: imageData || null,
      priority,
      status
    };
    updateWish(updatedWish);
    switchView('main');
  });

  document.getElementById('cancelEditBtn').addEventListener('click', () => switchView('main'));
}

/**
 * Рендерит детальный просмотр желания.
 * @param {number|string} wishId
 * @param {Function} switchView - функция переключения вида
 */
export function showDetailView(wishId, switchView) {
  if (!contentDiv) return;
  filtersDiv.style.display = 'none';
  const wishes = loadWishes();
  const wish = wishes.find(w => w.id === wishId);
  if (!wish) {
    contentDiv.innerHTML = '<div>Желание не найдено</div>';
    return;
  }

  const isCompleted = wish.status === 'completed';
  const priorityClass = wish.priority === 'urgent' ? 'Срочно 🔥' : 'Когда-нибудь 🌿';
  const imageHtml = wish.imageData
    ? `<img src="${wish.imageData}" alt="изображение">`
    : `<div style="background:rgba(0,0,0,0.05); padding:2rem; border-radius:1rem;"><i class="fas fa-camera"></i> Изображение не загружено</div>`;

  contentDiv.innerHTML = `
    <div class="detail-container">
      <h2>✨ ${escapeHtml(wish.title)}</h2>
      <div class="detail-img">${imageHtml}</div>
      <div class="detail-field"><strong><i class="fas fa-align-left"></i> Описание:</strong> ${escapeHtml(wish.description) || '—'}</div>
      <div class="detail-field"><strong><i class="fas fa-flag-checkered"></i> Приоритет:</strong> ${priorityClass}</div>
      <div class="detail-field"><strong><i class="fas fa-calendar-plus"></i> Дата добавления:</strong> ${wish.dateAdded || 'неизвестно'}</div>
      <div class="detail-field"><strong><i class="fas fa-tasks"></i> Статус:</strong> ${wish.status === 'completed' ? '✅ Выполнено' : '🟢 Активно'}</div>
      <div>
        ${!isCompleted ? `<button id="markCompleteBtn" class="btn btn-success"><i class="fas fa-check"></i> Отметить выполненным</button>` : ''}
        <button id="editDetailBtn" class="btn btn-warning"><i class="fas fa-pen"></i> Редактировать</button>
        <button id="deleteDetailBtn" class="btn btn-danger"><i class="fas fa-trash"></i> Удалить</button>
        <button id="backToListBtn" class="btn-secondary btn"><i class="fas fa-arrow-left"></i> Назад</button>
      </div>
    </div>
  `;

  if (!isCompleted) {
    document.getElementById('markCompleteBtn').addEventListener('click', () => {
      wish.status = 'completed';
      updateWish(wish);
      // Обновляем отображение
      showDetailView(wish.id, switchView);
    });
  }

  document.getElementById('editDetailBtn').addEventListener('click', () => {
    renderEditForm(wish.id, switchView);
  });

  document.getElementById('deleteDetailBtn').addEventListener('click', () => {
    if (confirm(`Удалить желание "${wish.title}"?`)) {
      deleteWish(wish.id);
      switchView('main');
    }
  });

  document.getElementById('backToListBtn').addEventListener('click', () => {
    switchView('main');
  });
}