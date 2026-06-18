import { STORAGE_KEY } from './constants.js';

/**
 * Загружает список желаний из localStorage.
 * Если данных нет, создаёт демо-список.
 * @returns {Array} массив объектов желаний
 */
export function loadWishes() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.warn('Ошибка парсинга данных, создаём демо.');
    }
  }
  // Демо-данные
  const demoWishes = [
    {
      id: Date.now() + 1,
      title: "Побывать в горах",
      description: "Поездка в Алтай, треккинг и звёздное небо",
      imageData: null,
      priority: "urgent",
      status: "active",
      dateAdded: new Date(2025, 2, 14).toLocaleDateString()
    },
    {
      id: Date.now() + 2,
      title: "Научиться играть на гитаре",
      description: "Выучить 10 аккордов и любимые песни",
      imageData: null,
      priority: "someday",
      status: "active",
      dateAdded: new Date(2025, 2, 10).toLocaleDateString()
    },
    {
      id: Date.now() + 3,
      title: "Прочитать 20 книг в год",
      description: "Саморазвитие и художественная литература",
      imageData: null,
      priority: "urgent",
      status: "completed",
      dateAdded: new Date(2025, 1, 5).toLocaleDateString()
    }
  ];
  saveWishes(demoWishes);
  return demoWishes;
}

/**
 * Сохраняет массив желаний в localStorage.
 * @param {Array} wishes
 */
export function saveWishes(wishes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
}

/**
 * Добавляет новое желание.
 * @param {Object} wishObj - объект желания без id (генерируется автоматически)
 * @returns {Array} обновлённый список
 */
export function addWish(wishObj) {
  const wishes = loadWishes();
  const newWish = {
    id: Date.now(),
    ...wishObj,
    status: wishObj.status || 'active',
    dateAdded: wishObj.dateAdded || new Date().toLocaleDateString()
  };
  wishes.push(newWish);
  saveWishes(wishes);
  return wishes;
}

/**
 * Обновляет существующее желание по id.
 * @param {Object} updatedWish - объект с полным набором полей
 * @returns {Array} обновлённый список
 */
export function updateWish(updatedWish) {
  let wishes = loadWishes();
  const index = wishes.findIndex(w => w.id === updatedWish.id);
  if (index !== -1) {
    wishes[index] = updatedWish;
    saveWishes(wishes);
  }
  return wishes;
}

/**
 * Удаляет желание по id.
 * @param {number|string} wishId
 * @returns {Array} обновлённый список
 */
export function deleteWish(wishId) {
  let wishes = loadWishes();
  wishes = wishes.filter(w => w.id !== wishId);
  saveWishes(wishes);
  return wishes;
}