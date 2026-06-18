/**
 * Главный модуль приложения.
 */
import {
  initUI,
  renderQuote,
  renderMainView,
  renderCompletedSection,
  renderAddForm,
  showDetailView
} from './ui.js';

// --- Состояние приложения ---
let currentView = 'main';
let currentDetailId = null;

// --- DOM-ссылки ---
const contentDiv = document.getElementById('dynamicContent');
const filtersDiv = document.getElementById('filtersSection');
const quoteSpan = document.getElementById('quoteDisplay');

// --- Инициализация UI-модуля ---
initUI(contentDiv, filtersDiv, quoteSpan);

// --- Функции переключения видов ---
function switchView(view, detailId = null) {
  currentView = view;
  if (view === 'main') {
    currentDetailId = null;
    renderMainView(showDetailViewHandler);
    filtersDiv.style.display = 'flex';
  } else if (view === 'completed') {
    currentDetailId = null;
    renderCompletedSection(showDetailViewHandler, switchView);
    filtersDiv.style.display = 'none';
  } else if (view === 'add') {
    currentDetailId = null;
    renderAddForm(switchView);
    filtersDiv.style.display = 'none';
  } else if (view === 'detail' && detailId) {
    currentDetailId = detailId;
    showDetailView(detailId, switchView);
    filtersDiv.style.display = 'none';
  }
  updateActiveNav(view);
}

/**
 * Обработчик перехода в детальный просмотр.
 */
function showDetailViewHandler(id) {
  switchView('detail', id);
}

// --- Обновление активной кнопки навигации ---
function updateActiveNav(view) {
  const mainBtn = document.getElementById('nav-main');
  const compBtn = document.getElementById('nav-completed');
  const addBtn = document.getElementById('nav-add');
  [mainBtn, compBtn, addBtn].forEach(b => b.classList.remove('active'));
  if (view === 'main') mainBtn.classList.add('active');
  else if (view === 'completed') compBtn.classList.add('active');
  else if (view === 'add') addBtn.classList.add('active');
}

// --- Выбор темы ---
function initTheme() {
  const saved = localStorage.getItem('wishlist_theme') || 'light';
  document.body.className = `theme-${saved}`;
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.classList.toggle('active', dot.dataset.theme === saved);
  });
}

function setTheme(theme) {
  document.body.className = `theme-${theme}`;
  localStorage.setItem('wishlist_theme', theme);
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.classList.toggle('active', dot.dataset.theme === theme);
  });
}

// --- Назначение событий ---
function initEventListeners() {
  document.getElementById('nav-main').addEventListener('click', () => switchView('main'));
  document.getElementById('nav-completed').addEventListener('click', () => switchView('completed'));
  document.getElementById('nav-add').addEventListener('click', () => switchView('add'));
  document.getElementById('newQuoteBtn').addEventListener('click', renderQuote);

  // Фильтры
  const statusFilter = document.getElementById('statusFilter');
  const priorityFilter = document.getElementById('priorityFilter');
  statusFilter.addEventListener('change', () => {
    if (currentView === 'main') renderMainView(showDetailViewHandler);
  });
  priorityFilter.addEventListener('change', () => {
    if (currentView === 'main') renderMainView(showDetailViewHandler);
  });

  // Тема
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.addEventListener('click', () => setTheme(dot.dataset.theme));
  });
}

//  Старт 
function init() {
  initTheme();
  renderQuote();
  initEventListeners();
  switchView('main');
}

init();