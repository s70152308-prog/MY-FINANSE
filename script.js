'use strict';

/* ==========================================================================
   MY FINANCE — личный финансовый менеджер
   Разделы кода:
   1.  Константы и иконки
   2.  Утилиты: даты, деньги, текст
   3.  Состояние и работа с LocalStorage
   4.  Управление категориями
   5.  Управление операциями
   6.  Расчёт баланса и статистики
   7.  Работа с графиками
   8.  Уведомления и модальные окна
   9.  Отрисовка страниц
   10. Формы
   11. Экспорт и импорт данных
   12. Навигация
   13. События и запуск
   ========================================================================== */

/* ---------- 1. Константы и иконки ---------- */

const STORAGE_KEY = 'myFinance.data.v1';
const DATA_VERSION = 1;
const MAX_AMOUNT = 1000000000000;
const MAX_RATE = 1000000;
const MAX_COMMENT_LENGTH = 200;
const MAX_CATEGORY_LENGTH = 40;
const HISTORY_PAGE_SIZE = 50;
const RECENT_LIMIT = 10;
const RATE_BASE = 'TJS';
const FONT_FAMILY = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

/* Supabase: адрес проекта и публичный ключ (его можно хранить в коде сайта).
   Доступ к данным защищён входом и политиками Row Level Security в базе. */
const SUPABASE_URL = 'https://leorhynrliiimcusgjfs.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xFk1DPmOyPL3DxC7KhYhtQ_nwPhv7c5';
const AUTH_STORAGE_KEY = 'myFinance.auth';
const QUEUE_KEY = 'myFinance.queue.v1';
const SYNC_INTERVAL = 30000;
const FETCH_PAGE_SIZE = 1000;
const UPLOAD_CHUNK = 500;

const CURRENCIES = {
  TJS: { code: 'TJS', name: 'Сомони', symbol: 'смн' },
  USD: { code: 'USD', name: 'Доллар США', symbol: '$' },
  CNY: { code: 'CNY', name: 'Китайский юань', symbol: '¥' }
};
const RATE_CURRENCIES = ['USD', 'CNY'];

const DEFAULT_CATEGORIES = {
  income: ['Аппарат', 'Бозор', 'Хитой'],
  expense: ['Маршрутка', 'Такси', 'Еда', 'Школа', 'Учёба', 'Покупки', 'Бизнес', 'Другое']
};

const TYPE_LABELS = { income: 'Доход', expense: 'Расход' };

const PAGES = {
  dashboard: 'Главная',
  income: 'Доходы',
  expense: 'Расходы',
  history: 'История',
  analytics: 'Аналитика',
  settings: 'Настройки'
};

const ANALYTICS_PERIODS = [
  { id: 'today', label: 'Сегодня' },
  { id: 'yesterday', label: 'Вчера' },
  { id: '7d', label: '7 дней' },
  { id: '30d', label: '30 дней' },
  { id: 'month', label: 'Текущий месяц' },
  { id: 'prevMonth', label: 'Прошлый месяц' },
  { id: 'year', label: 'Текущий год' },
  { id: 'prevYear', label: 'Прошлый год' },
  { id: 'custom', label: 'Свой период' }
];

const CATEGORY_COLORS = [
  '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ef4444', '#06b6d4', '#ec4899', '#84cc16',
  '#f97316', '#14b8a6', '#6366f1', '#eab308', '#0ea5e9', '#d946ef', '#10b981', '#fb7185'
];
const UNCATEGORIZED_COLOR = '#64748b';

const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const MONTHS_NOMINATIVE = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

const ICONS = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  trendingUp: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  trendingDown: '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  chart: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  settings: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h8"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  arrowIn: '<path d="M17 7 7 17"/><path d="M17 17H7V7"/>',
  arrowOut: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  tag: '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  cloudCheck: '<path d="m17 15-5.5 5.5L9 18"/><path d="M5 17.743A7 7 0 1 1 15.71 10h1.79a4.5 4.5 0 0 1 1.5 8.742"/>',
  cloudOff: '<path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
  cloudAlert: '<path d="M12 12v4"/><path d="M12 20h.01"/><path d="M17 18h.5a1 1 0 0 0 0-9h-1.79A7 7 0 1 0 7 17.708"/>',
  logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>'
};

function icon(name, extraClass) {
  const cls = extraClass ? `icon ${extraClass}` : 'icon';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

function hydrateIcons(root) {
  root.querySelectorAll('i[data-icon]').forEach((el) => {
    const tpl = document.createElement('template');
    const extra = el.className ? el.className : '';
    tpl.innerHTML = icon(el.dataset.icon, extra);
    el.replaceWith(tpl.content.firstChild);
  });
}

/* ---------- 2. Утилиты ---------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function uid(prefix) {
  let random = '';
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    random = Array.from(window.crypto.getRandomValues(new Uint32Array(2))).map((n) => n.toString(36)).join('');
  } else {
    random = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  }
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

function escapeHtml(value) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, (ch) => map[ch]);
}

function cleanText(value, maxLength) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function debounce(fn, wait) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

function plural(n, forms) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

/* --- Даты: все даты операций хранятся как локальные строки YYYY-MM-DD,
       поэтому часовой пояс не сдвигает операцию на соседний день. --- */

const pad2 = (n) => String(n).padStart(2, '0');

function toDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(2000, 0, 1, 0, 0, 0, 0);
  date.setFullYear(y, m - 1, d);
  return date;
}

function isValidDateKey(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const year = Number(key.slice(0, 4));
  if (year < 1900 || year > 2199) return false;
  return toDateKey(parseDateKey(key)) === key;
}

function todayKey() {
  return toDateKey(new Date());
}

function addDays(key, days) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

function daysBetween(fromKey, toKey) {
  const a = parseDateKey(fromKey);
  const b = parseDateKey(toKey);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

function monthKeyOf(dateKey) {
  return dateKey.slice(0, 7);
}

function addMonths(monthKey, n) {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(2000, 0, 1);
  date.setFullYear(y, m - 1 + n, 1);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

function monthEndKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(2000, 0, 1);
  date.setFullYear(y, m, 0);
  return toDateKey(date);
}

const fmtFullDate = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtDayMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const fmtDayMonthYear = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtWeekdayShort = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });

function stripYearSuffix(text) {
  return text.replace(/\s?г\.$/, '');
}

function formatDateLong(key) {
  return stripYearSuffix(fmtDayMonthYear.format(parseDateKey(key)));
}

function formatDateHuman(key, withWeekday) {
  const today = todayKey();
  if (key === today) return 'Сегодня';
  if (key === addDays(today, -1)) return 'Вчера';
  const date = parseDateKey(key);
  const base = date.getFullYear() === new Date().getFullYear()
    ? fmtDayMonth.format(date)
    : stripYearSuffix(fmtDayMonthYear.format(date));
  return withWeekday ? `${base}, ${fmtWeekdayShort.format(date)}` : base;
}

function shortDateLabel(key) {
  const date = parseDateKey(key);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

function monthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}`;
}

function formatRangeLabel(from, to) {
  if (from === to) return formatDateLong(from);
  const days = daysBetween(from, to) + 1;
  return `${formatDateLong(from)} — ${formatDateLong(to)} · ${days} ${plural(days, ['день', 'дня', 'дней'])}`;
}

/* --- Деньги --- */

const nf0 = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nfCompact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 });

function roundMoney(value) {
  const rounded = Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;
  return value < 0 ? -rounded : rounded;
}

function formatNumber(value) {
  const abs = roundMoney(Math.abs(value));
  return (Math.round(abs * 100) % 100 === 0 ? nf0 : nf2).format(abs);
}

function isAmountsHidden() {
  return Boolean(state.data && state.data.settings.hideAmounts);
}

function formatMoney(value, currency, options = {}) {
  const code = CURRENCIES[currency] ? currency : getDisplayCurrency();
  const symbol = CURRENCIES[code].symbol;
  if (isAmountsHidden() && !options.ignoreHidden) return `••••• ${symbol}`;
  const v = roundMoney(value);
  let sign = '';
  if (v < 0) sign = '−';
  else if (options.signed && v > 0) sign = '+';
  return `${sign}${formatNumber(v)} ${symbol}`;
}

function formatAxis(value) {
  if (isAmountsHidden()) return '';
  return nfCompact.format(value);
}

function formatPercent(part, total) {
  if (!total) return '0%';
  const pct = (part / total) * 100;
  return `${pct.toFixed(pct >= 10 ? 0 : 1).replace('.', ',')}%`;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(2).replace('.', ',')} МБ`;
}

function isValidAmount(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= MAX_AMOUNT;
}

function parseAmountInput(raw) {
  const str = String(raw === null || raw === undefined ? '' : raw)
    .trim()
    .replace(/[\s  ']/g, '')
    .replace(',', '.');
  if (!str) return { error: 'Введите сумму' };
  if (str.startsWith('-')) return { error: 'Сумма не может быть отрицательной' };
  if (!/^\d+(\.\d+)?$/.test(str)) return { error: 'Введите корректное число, например 1250,50' };
  if (/\.\d{3,}$/.test(str)) return { error: 'Не более двух знаков после запятой' };
  const value = roundMoney(parseFloat(str));
  if (!(value > 0)) return { error: 'Сумма должна быть больше нуля' };
  if (value > MAX_AMOUNT) return { error: 'Слишком большая сумма' };
  return { value };
}

function parseRateInput(raw) {
  const str = String(raw === null || raw === undefined ? '' : raw)
    .trim()
    .replace(/[\s  ]/g, '')
    .replace(',', '.');
  if (!str) return { value: null };
  if (!/^\d+(\.\d+)?$/.test(str)) return { error: 'Введите положительное число' };
  const value = parseFloat(str);
  if (!(value > 0)) return { error: 'Курс должен быть больше нуля' };
  if (value > MAX_RATE) return { error: 'Слишком большое значение' };
  return { value: Math.round(value * 1000000) / 1000000 };
}

function amountForInput(value) {
  return String(value).replace('.', ',');
}

/* ---------- 3. Состояние и LocalStorage ---------- */

function defaultHistoryFilters() {
  return { search: '', type: 'all', category: 'all', from: '', to: '', limit: HISTORY_PAGE_SIZE };
}

const state = {
  data: null,
  queue: { replace: false, items: {} },
  storageOk: true,
  loadError: false,
  currentDay: '',
  ui: {
    page: 'dashboard',
    dashRange: '7d',
    analytics: { period: 'month', from: '', to: '' },
    history: defaultHistoryFilters(),
    modal: { type: 'income', editId: null }
  }
};

function createDefaultData() {
  return {
    version: DATA_VERSION,
    ownerId: null,
    transactions: [],
    categories: {
      income: DEFAULT_CATEGORIES.income.map((name) => ({ id: uid('cat'), name })),
      expense: DEFAULT_CATEGORIES.expense.map((name) => ({ id: uid('cat'), name }))
    },
    settings: {
      theme: 'dark',
      currency: 'TJS',
      hideAmounts: false,
      rates: { USD: null, CNY: null }
    }
  };
}

function sanitizeTransaction(raw, categories, usedIds) {
  if (!raw || typeof raw !== 'object') return null;
  const type = raw.type === 'income' || raw.type === 'expense' ? raw.type : null;
  if (!type) return null;
  const amount = roundMoney(Number(raw.amount));
  if (!isValidAmount(amount)) return null;
  if (!isValidDateKey(raw.date)) return null;
  const currency = CURRENCIES[raw.currency] ? raw.currency : 'TJS';
  let categoryId = typeof raw.categoryId === 'string' && raw.categoryId ? raw.categoryId : null;
  if (categoryId && !categories[type].some((c) => c.id === categoryId)) categoryId = null;
  let id = typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 80) : uid('tx');
  if (usedIds.has(id)) id = uid('tx');
  usedIds.add(id);
  const createdAt = Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now();
  const updatedAt = Number.isFinite(raw.updatedAt) ? raw.updatedAt : createdAt;
  return {
    id,
    type,
    amount,
    currency,
    categoryId,
    date: raw.date,
    comment: cleanText(raw.comment, MAX_COMMENT_LENGTH),
    createdAt,
    updatedAt
  };
}

function normalizeData(input) {
  if (!input || typeof input !== 'object') throw new Error('Неверный формат данных');
  const defaults = createDefaultData();
  const result = {
    version: DATA_VERSION,
    ownerId: typeof input.ownerId === 'string' && input.ownerId ? input.ownerId : null,
    transactions: [],
    categories: { income: [], expense: [] },
    settings: {
      theme: defaults.settings.theme,
      currency: defaults.settings.currency,
      hideAmounts: false,
      rates: { USD: null, CNY: null }
    }
  };

  ['income', 'expense'].forEach((type) => {
    const list = input.categories && Array.isArray(input.categories[type]) ? input.categories[type] : null;
    if (!list) {
      result.categories[type] = defaults.categories[type];
      return;
    }
    const ids = new Set();
    const names = new Set();
    list.forEach((cat) => {
      if (!cat || typeof cat !== 'object') return;
      const name = cleanText(cat.name, MAX_CATEGORY_LENGTH);
      const lower = name.toLocaleLowerCase('ru');
      if (!name || names.has(lower)) return;
      let id = typeof cat.id === 'string' && cat.id ? cat.id.slice(0, 80) : uid('cat');
      if (ids.has(id)) id = uid('cat');
      ids.add(id);
      names.add(lower);
      result.categories[type].push({ id, name });
    });
  });

  const s = input.settings && typeof input.settings === 'object' ? input.settings : {};
  if (s.theme === 'light' || s.theme === 'dark') result.settings.theme = s.theme;
  if (CURRENCIES[s.currency]) result.settings.currency = s.currency;
  result.settings.hideAmounts = s.hideAmounts === true;
  if (s.rates && typeof s.rates === 'object') {
    RATE_CURRENCIES.forEach((code) => {
      const rate = Number(s.rates[code]);
      result.settings.rates[code] = s.rates[code] !== null && Number.isFinite(rate) && rate > 0 && rate <= MAX_RATE ? rate : null;
    });
  }

  if (Array.isArray(input.transactions)) {
    const usedIds = new Set();
    input.transactions.forEach((raw) => {
      const tx = sanitizeTransaction(raw, result.categories, usedIds);
      if (tx) result.transactions.push(tx);
    });
  }
  return result;
}

function loadData() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    state.storageOk = false;
    return createDefaultData();
  }
  if (!raw) return createDefaultData();
  try {
    return normalizeData(JSON.parse(raw));
  } catch (err) {
    try {
      localStorage.setItem(`${STORAGE_KEY}.corrupt.${Date.now()}`, raw);
    } catch (backupErr) {
      state.storageOk = false;
    }
    state.loadError = true;
    return createDefaultData();
  }
}

function hasStoredData() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch (err) {
    return false;
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    state.storageOk = true;
    return true;
  } catch (err) {
    state.storageOk = false;
    showToast('Не удалось сохранить: хранилище браузера недоступно или переполнено', 'error');
    return false;
  }
}

/** Сохраняет данные и сразу обновляет весь интерфейс. */
function commit() {
  const ok = saveData();
  renderAll();
  return ok;
}

/* ---------- 4. Управление категориями ---------- */

function getCategories(type) {
  return state.data.categories[type];
}

function findCategory(type, id) {
  if (!id) return null;
  return getCategories(type).find((c) => c.id === id) || null;
}

function getCategoryName(type, id) {
  const cat = findCategory(type, id);
  return cat ? cat.name : 'Без категории';
}

function colorForCategory(type, id) {
  const index = getCategories(type).findIndex((c) => c.id === id);
  return index < 0 ? UNCATEGORIZED_COLOR : CATEGORY_COLORS[index % CATEGORY_COLORS.length];
}

function countCategoryUsage(type, id) {
  return state.data.transactions.filter((t) => t.type === type && t.categoryId === id).length;
}

function validateCategoryName(type, name, exceptId) {
  const clean = cleanText(name, 1000);
  if (!clean) return { error: 'Введите название категории' };
  if (clean.length > MAX_CATEGORY_LENGTH) return { error: `Не длиннее ${MAX_CATEGORY_LENGTH} символов` };
  const lower = clean.toLocaleLowerCase('ru');
  const exists = getCategories(type).some((c) => c.id !== exceptId && c.name.toLocaleLowerCase('ru') === lower);
  if (exists) return { error: 'Такая категория уже есть' };
  return { value: clean };
}

function addCategory(type, name) {
  const check = validateCategoryName(type, name, null);
  if (check.error) return check;
  const category = { id: uid('cat'), name: check.value };
  getCategories(type).push(category);
  commit();
  enqueueChange(`cat:${category.id}`, 'upsert');
  return { value: category };
}

function renameCategory(type, id, name) {
  const category = findCategory(type, id);
  if (!category) return { error: 'Категория не найдена' };
  const check = validateCategoryName(type, name, id);
  if (check.error) return check;
  category.name = check.value;
  commit();
  enqueueChange(`cat:${category.id}`, 'upsert');
  return { value: category };
}

function deleteCategory(type, id) {
  state.data.transactions.forEach((t) => {
    if (t.type === type && t.categoryId === id) {
      t.categoryId = null;
      t.updatedAt = Date.now();
    }
  });
  state.data.categories[type] = getCategories(type).filter((c) => c.id !== id);
  commit();
  enqueueChange(`cat:${id}`, 'delete');
}

/* ---------- 5. Управление операциями ---------- */

function getTransactions() {
  return state.data.transactions;
}

function findTransaction(id) {
  return getTransactions().find((t) => t.id === id) || null;
}

/** Сначала новые: по дате, затем по времени создания. */
function sortTransactions(list) {
  return list.slice().sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

function validateTxInput(raw) {
  const errors = {};
  const type = raw.type === 'expense' ? 'expense' : 'income';
  const amount = parseAmountInput(raw.amount);
  if (amount.error) errors.amount = amount.error;
  if (!CURRENCIES[raw.currency]) errors.amount = errors.amount || 'Выберите валюту';
  let categoryId = raw.categoryId || null;
  if (getCategories(type).length) {
    if (!findCategory(type, categoryId)) errors.category = 'Выберите категорию';
  } else {
    categoryId = null;
  }
  if (!isValidDateKey(raw.date)) errors.date = 'Укажите корректную дату';
  return {
    errors,
    value: {
      type,
      amount: amount.value,
      currency: raw.currency,
      categoryId,
      date: raw.date,
      comment: cleanText(raw.comment, MAX_COMMENT_LENGTH)
    }
  };
}

function addTransaction(data) {
  const now = Date.now();
  const tx = {
    id: uid('tx'),
    type: data.type,
    amount: data.amount,
    currency: data.currency,
    categoryId: data.categoryId,
    date: data.date,
    comment: data.comment,
    createdAt: now,
    updatedAt: now
  };
  state.data.transactions.push(tx);
  commit();
  enqueueChange(`tx:${tx.id}`, 'upsert');
  return tx;
}

function updateTransaction(id, data) {
  const tx = findTransaction(id);
  if (!tx) return null;
  tx.type = data.type;
  tx.amount = data.amount;
  tx.currency = data.currency;
  tx.categoryId = data.categoryId;
  tx.date = data.date;
  tx.comment = data.comment;
  tx.updatedAt = Date.now();
  commit();
  enqueueChange(`tx:${tx.id}`, 'upsert');
  return tx;
}

function deleteTransaction(id) {
  const before = state.data.transactions.length;
  state.data.transactions = state.data.transactions.filter((t) => t.id !== id);
  if (state.data.transactions.length !== before) {
    commit();
    enqueueChange(`tx:${id}`, 'delete');
  }
}

/* ---------- 6. Расчёт баланса и статистики ---------- */

function getDisplayCurrency() {
  return state.data ? state.data.settings.currency : 'TJS';
}

/** Курс валюты в сомони; null — курс не задан пользователем. */
function getRate(code) {
  if (code === RATE_BASE) return 1;
  const rate = state.data.settings.rates[code];
  return typeof rate === 'number' && rate > 0 ? rate : null;
}

/** Конвертация только по курсам пользователя. Без курса — null. */
function convertAmount(amount, from, to) {
  if (from === to) return amount;
  const fromRate = getRate(from);
  const toRate = getRate(to);
  if (!fromRate || !toRate) return null;
  return (amount * fromRate) / toRate;
}

function txValue(tx, currency) {
  return convertAmount(tx.amount, tx.currency, currency);
}

function filterByRange(list, from, to) {
  return list.filter((t) => t.date >= from && t.date <= to);
}

/** Баланс = доходы − расходы (в основной валюте). */
function calcTotals(list, currency) {
  const cur = currency || getDisplayCurrency();
  let income = 0;
  let expense = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  let skipped = 0;
  list.forEach((t) => {
    if (t.type === 'income') incomeCount += 1;
    else expenseCount += 1;
    const value = txValue(t, cur);
    if (value === null) {
      skipped += 1;
      return;
    }
    if (t.type === 'income') income += value;
    else expense += value;
  });
  return {
    income: roundMoney(income),
    expense: roundMoney(expense),
    net: roundMoney(income - expense),
    count: list.length,
    incomeCount,
    expenseCount,
    skipped
  };
}

function calcBalance() {
  return calcTotals(getTransactions());
}

function calcByCategory(list, type, currency) {
  const cur = currency || getDisplayCurrency();
  const map = new Map();
  list.forEach((t) => {
    if (t.type !== type) return;
    const value = txValue(t, cur);
    if (value === null) return;
    const key = t.categoryId && findCategory(type, t.categoryId) ? t.categoryId : '__none__';
    if (!map.has(key)) {
      map.set(key, { id: key === '__none__' ? null : key, name: getCategoryName(type, t.categoryId), total: 0, count: 0 });
    }
    const entry = map.get(key);
    entry.total += value;
    entry.count += 1;
  });
  return Array.from(map.values())
    .map((e) => ({ ...e, total: roundMoney(e.total) }))
    .sort((a, b) => b.total - a.total);
}

function getPeriodRange(period) {
  const now = new Date();
  const today = toDateKey(now);
  const y = now.getFullYear();
  const currentMonth = monthKeyOf(today);
  switch (period) {
    case 'today':
      return { from: today, to: today };
    case 'yesterday': {
      const key = addDays(today, -1);
      return { from: key, to: key };
    }
    case '7d':
      return { from: addDays(today, -6), to: today };
    case '30d':
      return { from: addDays(today, -29), to: today };
    case 'month':
      return { from: `${currentMonth}-01`, to: monthEndKey(currentMonth) };
    case 'prevMonth': {
      const prev = addMonths(currentMonth, -1);
      return { from: `${prev}-01`, to: monthEndKey(prev) };
    }
    case 'year':
      return { from: `${y}-01-01`, to: `${y}-12-31` };
    case 'prevYear':
      return { from: `${y - 1}-01-01`, to: `${y - 1}-12-31` };
    default:
      return { from: today, to: today };
  }
}

function getGranularity(from, to) {
  return daysBetween(from, to) + 1 <= 62 ? 'day' : 'month';
}

function buildTimeBuckets(from, to, granularity) {
  const buckets = [];
  if (granularity === 'day') {
    let key = from;
    while (key <= to) {
      buckets.push({ key, label: shortDateLabel(key) });
      key = addDays(key, 1);
    }
  } else {
    let month = monthKeyOf(from);
    const last = monthKeyOf(to);
    while (month <= last) {
      buckets.push({ key: month, label: monthLabel(month) });
      month = addMonths(month, 1);
    }
  }
  return buckets;
}

function buildSeries(from, to, granularity, currency) {
  const cur = currency || getDisplayCurrency();
  const buckets = buildTimeBuckets(from, to, granularity);
  const index = new Map(buckets.map((b, i) => [b.key, i]));
  const income = new Array(buckets.length).fill(0);
  const expense = new Array(buckets.length).fill(0);
  getTransactions().forEach((t) => {
    if (t.date < from || t.date > to) return;
    const key = granularity === 'day' ? t.date : monthKeyOf(t.date);
    const i = index.get(key);
    if (i === undefined) return;
    const value = txValue(t, cur);
    if (value === null) return;
    if (t.type === 'income') income[i] += value;
    else expense[i] += value;
  });
  return {
    labels: buckets.map((b) => b.label),
    income: income.map(roundMoney),
    expense: expense.map(roundMoney)
  };
}

/** Баланс на конец каждого интервала с учётом всех операций до начала периода. */
function buildBalanceSeries(from, to, granularity, currency) {
  const cur = currency || getDisplayCurrency();
  const series = buildSeries(from, to, granularity, cur);
  let start = 0;
  getTransactions().forEach((t) => {
    if (t.date >= from) return;
    const value = txValue(t, cur);
    if (value === null) return;
    start += t.type === 'income' ? value : -value;
  });
  let running = start;
  const balance = series.income.map((inc, i) => {
    running += inc - series.expense[i];
    return roundMoney(running);
  });
  return { labels: series.labels, balance, start: roundMoney(start) };
}

/* ---------- 7. Работа с графиками ---------- */

const chartRegistry = {};

function isChartLibReady() {
  return typeof window.Chart === 'function';
}

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function chartTheme() {
  return {
    text: cssVar('--text-muted'),
    grid: cssVar('--chart-grid'),
    income: cssVar('--income'),
    expense: cssVar('--expense'),
    primary: cssVar('--primary'),
    surface: cssVar('--surface'),
    tooltipBg: cssVar('--tooltip-bg'),
    tooltipText: cssVar('--tooltip-text')
  };
}

function withAlpha(hex, alpha) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function tooltipStyle(theme) {
  return {
    backgroundColor: theme.tooltipBg,
    titleColor: theme.tooltipText,
    bodyColor: theme.tooltipText,
    borderColor: withAlpha('#ffffff', 0.12),
    borderWidth: 1,
    padding: 12,
    cornerRadius: 12,
    usePointStyle: true,
    boxPadding: 4,
    titleFont: { family: FONT_FAMILY, weight: '600', size: 13 },
    bodyFont: { family: FONT_FAMILY, size: 13 }
  };
}

function baseChartOptions(theme) {
  const font = { family: FONT_FAMILY, size: 12 };
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    animation: { duration: 500 },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: theme.text, usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 18, font }
      },
      tooltip: {
        ...tooltipStyle(theme),
        callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${formatMoney(ctx.parsed.y)}` }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: theme.text, maxRotation: 0, autoSkip: true, maxTicksLimit: 8, font }
      },
      y: {
        beginAtZero: true,
        grid: { color: theme.grid },
        border: { display: false },
        ticks: { color: theme.text, maxTicksLimit: 6, font, callback: (v) => formatAxis(v) }
      }
    }
  };
}

function barChartConfig(series) {
  const theme = chartTheme();
  const common = { borderRadius: 6, borderSkipped: false, maxBarThickness: 26, categoryPercentage: 0.7, barPercentage: 0.85 };
  return {
    type: 'bar',
    data: {
      labels: series.labels,
      datasets: [
        { label: 'Доходы', data: series.income, backgroundColor: theme.income, hoverBackgroundColor: theme.income, ...common },
        { label: 'Расходы', data: series.expense, backgroundColor: theme.expense, hoverBackgroundColor: theme.expense, ...common }
      ]
    },
    options: baseChartOptions(theme)
  };
}

function lineChartConfig(labels, data) {
  const theme = chartTheme();
  const options = baseChartOptions(theme);
  options.plugins.legend.display = false;
  options.scales.y.beginAtZero = false;
  options.plugins.tooltip.callbacks.label = (ctx) => ` Баланс: ${formatMoney(ctx.parsed.y)}`;
  return {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Баланс',
        data,
        borderColor: theme.primary,
        borderWidth: 2.5,
        tension: 0.35,
        fill: true,
        backgroundColor: (ctx) => {
          const { chart } = ctx;
          const area = chart.chartArea;
          if (!area) return withAlpha(theme.primary, 0.15);
          const gradient = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
          gradient.addColorStop(0, withAlpha(theme.primary, 0.32));
          gradient.addColorStop(1, withAlpha(theme.primary, 0));
          return gradient;
        },
        pointRadius: data.length > 31 ? 0 : 3,
        pointHoverRadius: 5,
        pointBackgroundColor: theme.primary,
        pointBorderColor: theme.surface,
        pointBorderWidth: 2
      }]
    },
    options
  };
}

function doughnutConfig(items, type) {
  const theme = chartTheme();
  const total = items.reduce((sum, i) => sum + i.total, 0);
  return {
    type: 'doughnut',
    data: {
      labels: items.map((i) => i.name),
      datasets: [{
        data: items.map((i) => i.total),
        backgroundColor: items.map((i) => colorForCategory(type, i.id)),
        borderColor: theme.surface,
        borderWidth: 3,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      animation: { duration: 500 },
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipStyle(theme),
          callbacks: { label: (ctx) => ` ${ctx.label}: ${formatMoney(ctx.parsed)} (${formatPercent(ctx.parsed, total)})` }
        }
      }
    }
  };
}

function setChartEmpty(canvas, isEmpty, message) {
  if (!canvas) return;
  const box = canvas.closest('.chart-box');
  box.classList.toggle('is-empty', isEmpty);
  const msg = box.querySelector('.chart-empty');
  if (msg) msg.textContent = message || 'Нет данных за выбранный период';
}

function renderChart(key, canvas, config) {
  if (!canvas) return;
  if (!isChartLibReady()) {
    setChartEmpty(canvas, true, 'Графики недоступны: библиотека Chart.js не загрузилась. Проверьте подключение к интернету.');
    return;
  }
  const existing = chartRegistry[key];
  if (existing && existing.config.type === config.type && existing.canvas === canvas) {
    existing.data = config.data;
    existing.options = config.options;
    existing.update();
    return;
  }
  if (existing) existing.destroy();
  chartRegistry[key] = new window.Chart(canvas, config);
}

/* ---------- 8. Уведомления и модальные окна ---------- */

function showToast(message, type = 'success') {
  const stack = $('#toastStack');
  if (!stack) return;
  const iconName = type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check';
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = `<span class="toast-icon">${icon(iconName)}</span><span>${escapeHtml(message)}</span>`;
  stack.appendChild(el);
  while (stack.children.length > 4) stack.firstElementChild.remove();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  };
  setTimeout(remove, type === 'error' ? 4800 : 2800);
  el.addEventListener('click', remove);
}

const openModals = [];

function openModal(modal) {
  if (!modal) return;
  clearTimeout(modal._hideTimer);
  if (modal.classList.contains('open')) return;
  modal._returnFocus = document.activeElement;
  modal.hidden = false;
  openModals.push(modal);
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('open')));
}

function closeModal(modal) {
  if (!modal || !modal.classList.contains('open')) {
    if (modal && !modal.hidden && !modal.classList.contains('open')) modal.hidden = true;
    return;
  }
  modal.classList.remove('open');
  const index = openModals.indexOf(modal);
  if (index >= 0) openModals.splice(index, 1);
  if (!openModals.length) document.body.classList.remove('modal-open');
  modal._hideTimer = setTimeout(() => {
    if (!modal.classList.contains('open')) modal.hidden = true;
  }, 240);
  if (typeof modal._onClose === 'function') {
    const handler = modal._onClose;
    modal._onClose = null;
    handler();
  }
  const back = modal._returnFocus;
  if (back && typeof back.focus === 'function' && document.contains(back)) {
    try { back.focus({ preventScroll: true }); } catch (err) { back.focus(); }
  }
}

function confirmDialog({ title, message, confirmText = 'Подтвердить', danger = false }) {
  return new Promise((resolve) => {
    const modal = $('#confirmModal');
    const okBtn = $('#confirmOk');
    $('#confirmTitle').textContent = title;
    $('#confirmMessage').textContent = message;
    okBtn.textContent = confirmText;
    okBtn.className = `btn ${danger ? 'btn-danger' : 'btn-primary'}`;
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      okBtn.removeEventListener('click', onOk);
      resolve(value);
    };
    const onOk = () => {
      finish(true);
      closeModal(modal);
    };
    okBtn.addEventListener('click', onOk);
    modal._onClose = () => finish(false);
    openModal(modal);
    setTimeout(() => okBtn.focus({ preventScroll: true }), 60);
  });
}

function promptDialog({ title, label, value = '', confirmText = 'Сохранить', validate, inputType = 'text', maxLength = MAX_CATEGORY_LENGTH }) {
  return new Promise((resolve) => {
    const modal = $('#promptModal');
    const form = $('#promptForm');
    const input = $('#promptInput');
    const error = $('#promptError');
    input.type = inputType;
    input.maxLength = maxLength;
    input.autocomplete = inputType === 'password' ? 'new-password' : 'off';
    $('#promptTitle').textContent = title;
    $('#promptLabel').textContent = label;
    $('#promptOk').textContent = confirmText;
    input.value = value;
    error.textContent = '';
    input.closest('.field').classList.remove('has-error');
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      form.removeEventListener('submit', onSubmit);
      resolve(result);
    };
    const onSubmit = (event) => {
      event.preventDefault();
      const check = validate ? validate(input.value) : { value: input.value };
      if (check.error) {
        error.textContent = check.error;
        input.closest('.field').classList.add('has-error');
        input.focus();
        return;
      }
      finish(check.value);
      closeModal(modal);
    };
    form.addEventListener('submit', onSubmit);
    modal._onClose = () => finish(null);
    openModal(modal);
    setTimeout(() => {
      input.focus();
      input.select();
    }, 80);
  });
}

/* ---------- 9. Отрисовка страниц ---------- */

function applyTheme() {
  const theme = state.data.settings.theme;
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0d12' : '#f2f4f8');
}

function renderAll() {
  applyTheme();
  renderHeader();
  renderPage(state.ui.page);
}

function renderPage(page) {
  switch (page) {
    case 'dashboard': renderDashboard(); break;
    case 'income': renderTypePage('income'); break;
    case 'expense': renderTypePage('expense'); break;
    case 'history': renderHistory(); break;
    case 'analytics': renderAnalytics(); break;
    case 'settings': renderSettings(); break;
    default: renderDashboard();
  }
}

function renderHeader() {
  const now = new Date();
  $('#todayLabel').textContent = capitalize(stripYearSuffix(fmtFullDate.format(now)));
  $('#pageTitle').textContent = PAGES[state.ui.page];
  const hidden = isAmountsHidden();
  const privacyBtn = $('#privacyBtn');
  privacyBtn.innerHTML = icon(hidden ? 'eyeOff' : 'eye');
  privacyBtn.classList.toggle('is-on', hidden);
  privacyBtn.setAttribute('aria-pressed', String(hidden));
  privacyBtn.title = hidden ? 'Показать суммы' : 'Скрыть суммы';
  privacyBtn.setAttribute('aria-label', privacyBtn.title);
  const dark = state.data.settings.theme === 'dark';
  const themeBtn = $('#themeBtn');
  themeBtn.innerHTML = icon(dark ? 'sun' : 'moon');
  themeBtn.title = dark ? 'Светлая тема' : 'Тёмная тема';
  themeBtn.setAttribute('aria-label', themeBtn.title);
  const balance = calcBalance();
  const sidebarBalance = $('#sidebarBalance');
  sidebarBalance.textContent = formatMoney(balance.net);
  sidebarBalance.classList.toggle('negative', balance.net < 0);
  renderSyncIndicator();
}

function emptyStateHTML({ iconName = 'inbox', title, text, actions = [] }) {
  const buttons = actions.map((type) => `
    <button type="button" class="btn ${type === 'income' ? 'btn-income' : 'btn-expense'} btn-sm" data-action="quick-add" data-type="${type}">
      ${icon(type === 'income' ? 'plus' : 'minus')}${type === 'income' ? 'Добавить доход' : 'Добавить расход'}
    </button>`).join('');
  return `
    <div class="empty">
      <div class="empty-icon">${icon(iconName)}</div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(text)}</p>
      ${buttons ? `<div class="empty-actions">${buttons}</div>` : ''}
    </div>`;
}

function txItemHTML(tx, options = {}) {
  const isIncome = tx.type === 'income';
  const cur = getDisplayCurrency();
  const amount = formatMoney(isIncome ? tx.amount : -tx.amount, tx.currency, { signed: true });
  let converted = '';
  if (tx.currency !== cur) {
    const value = txValue(tx, cur);
    converted = value === null
      ? '<span class="tx-sub-amount warn">курс не задан</span>'
      : `<span class="tx-sub-amount num">≈ ${formatMoney(value, cur)}</span>`;
  }
  const meta = [`<span class="tx-badge">${TYPE_LABELS[tx.type]}</span>`];
  if (!options.hideDate) meta.push(`<span>${escapeHtml(formatDateHuman(tx.date))}</span>`);
  if (tx.comment) meta.push(`<span class="tx-comment">${escapeHtml(tx.comment)}</span>`);
  const actions = options.actions === false ? '' : `
    <div class="tx-actions">
      <button type="button" class="icon-btn sm" data-action="edit-tx" data-id="${escapeHtml(tx.id)}" aria-label="Редактировать" title="Редактировать">${icon('edit')}</button>
      <button type="button" class="icon-btn sm danger" data-action="delete-tx" data-id="${escapeHtml(tx.id)}" aria-label="Удалить" title="Удалить">${icon('trash')}</button>
    </div>`;
  return `
    <div class="tx-item ${tx.type}">
      <div class="tx-icon">${icon(isIncome ? 'arrowIn' : 'arrowOut')}</div>
      <div class="tx-main">
        <div class="tx-title">${escapeHtml(getCategoryName(tx.type, tx.categoryId))}</div>
        <div class="tx-meta">${meta.join('')}</div>
      </div>
      <div class="tx-side">
        <div class="tx-amount">${amount}</div>
        ${converted}
        ${actions}
      </div>
    </div>`;
}

function renderTxList(container, list, emptyOptions) {
  if (!container) return;
  container.innerHTML = list.length
    ? list.map((tx) => txItemHTML(tx)).join('')
    : emptyStateHTML(emptyOptions);
}

function renderRateNotice(el, skipped) {
  if (!el) return;
  if (!skipped) {
    el.hidden = true;
    el.innerHTML = '';
    return;
  }
  const word = plural(skipped, ['операция', 'операции', 'операций']);
  const verb = skipped % 10 === 1 && skipped % 100 !== 11 ? 'не учтена' : 'не учтены';
  el.hidden = false;
  el.innerHTML = `${icon('alert')}<div><strong>${skipped} ${word} в другой валюте ${verb} в итогах.</strong> Задайте курс в <a href="#settings">Настройках</a>, чтобы пересчитать их в ${getDisplayCurrency()}.</div>`;
}

function periodCaption(id, range) {
  const now = new Date();
  switch (id) {
    case 'today': return formatDateHuman(range.from) === 'Сегодня' ? shortDateLabel(range.from) : formatDateHuman(range.from);
    case '7d': return `${shortDateLabel(range.from)} — ${shortDateLabel(range.to)}`;
    case 'month': return `${MONTHS_NOMINATIVE[now.getMonth()]} ${now.getFullYear()}`;
    case 'year': return `${now.getFullYear()} год`;
    default: return '';
  }
}

function periodCardHTML(title, caption, totals) {
  const sum = totals.income + totals.expense;
  const incomeWidth = sum ? (totals.income / sum) * 100 : 0;
  const expenseWidth = sum ? (totals.expense / sum) * 100 : 0;
  const netClass = totals.net > 0 ? 'text-income' : totals.net < 0 ? 'text-expense' : '';
  return `
    <article class="card period-card">
      <div class="period-head">
        <span class="period-title">${escapeHtml(title)}</span>
        <span class="period-caption">${escapeHtml(caption)}</span>
      </div>
      <div>
        <div class="period-net-label">Чистый результат</div>
        <div class="period-net num ${netClass}">${formatMoney(totals.net, null, { signed: true })}</div>
      </div>
      <div class="period-rows">
        <div class="period-row"><i class="dot income"></i><span>Доход</span><strong class="text-income num">${formatMoney(totals.income)}</strong></div>
        <div class="period-row"><i class="dot expense"></i><span>Расход</span><strong class="text-expense num">${formatMoney(totals.expense)}</strong></div>
      </div>
      <div class="period-bar" aria-hidden="true">
        <span class="income" style="width:${incomeWidth.toFixed(2)}%"></span>
        <span class="expense" style="width:${expenseWidth.toFixed(2)}%"></span>
      </div>
    </article>`;
}

function renderDashboard() {
  const all = getTransactions();
  const totals = calcTotals(all);

  $('#heroDate').textContent = shortDateLabel(todayKey()) + ' ' + new Date().getFullYear();
  $('#totalBalance').textContent = formatMoney(totals.net);
  $('#totalCount').textContent = all.length
    ? `${all.length} ${plural(all.length, ['операция', 'операции', 'операций'])} · ${CURRENCIES[getDisplayCurrency()].name}`
    : `Операций пока нет · ${CURRENCIES[getDisplayCurrency()].name}`;
  $('#totalIncome').textContent = formatMoney(totals.income);
  $('#totalExpense').textContent = formatMoney(totals.expense);
  $('#totalIncomeMeta').textContent = `${totals.incomeCount} ${plural(totals.incomeCount, ['операция', 'операции', 'операций'])}`;
  $('#totalExpenseMeta').textContent = `${totals.expenseCount} ${plural(totals.expenseCount, ['операция', 'операции', 'операций'])}`;
  renderRateNotice($('#dashNotice'), totals.skipped);

  const periods = [
    { id: 'today', title: 'Сегодня' },
    { id: '7d', title: 'Последние 7 дней' },
    { id: 'month', title: 'Текущий месяц' },
    { id: 'year', title: 'Текущий год' }
  ];
  $('#periodCards').innerHTML = periods.map((p) => {
    const range = getPeriodRange(p.id);
    return periodCardHTML(p.title, periodCaption(p.id, range), calcTotals(filterByRange(all, range.from, range.to)));
  }).join('');

  renderDashboardChart();

  renderTxList($('#recentList'), sortTransactions(all).slice(0, RECENT_LIMIT), {
    title: 'Операций пока нет',
    text: 'Добавьте первый доход или расход — он сразу появится здесь и в статистике.',
    actions: ['income', 'expense']
  });
}

function renderDashboardChart() {
  const range = state.ui.dashRange;
  $$('#dashRange [data-value]').forEach((b) => b.classList.toggle('active', b.dataset.value === range));
  const today = todayKey();
  let series;
  if (range === '12m') {
    const currentMonth = monthKeyOf(today);
    series = buildSeries(`${addMonths(currentMonth, -11)}-01`, monthEndKey(currentMonth), 'month');
  } else {
    const days = range === '30d' ? 30 : 7;
    series = buildSeries(addDays(today, -(days - 1)), today, 'day');
  }
  const canvas = $('#dashChart');
  const empty = series.income.every((v) => v === 0) && series.expense.every((v) => v === 0);
  setChartEmpty(canvas, empty, 'Нет операций за этот период');
  renderChart('dashboard', canvas, barChartConfig(series));
}

function getSelectedCategory(form) {
  const checked = form.querySelector('input[name="category"]:checked');
  return checked ? checked.value : undefined;
}

function renderTypePage(type) {
  const form = $(`#${type}Form`);
  renderCategoryChips(form, type, getSelectedCategory(form));

  const cats = getCategories(type);
  $(`#${type}CatCount`).textContent = `${cats.length} ${plural(cats.length, ['категория', 'категории', 'категорий'])}`;
  const list = $(`#${type}CatList`);
  list.innerHTML = cats.length
    ? cats.map((cat) => {
      const count = countCategoryUsage(type, cat.id);
      return `
        <li class="cat-item">
          <span class="cat-color" style="background:${colorForCategory(type, cat.id)}"></span>
          <div class="cat-info">
            <span class="cat-name">${escapeHtml(cat.name)}</span>
            <span class="cat-count">${count ? `${count} ${plural(count, ['операция', 'операции', 'операций'])}` : 'Нет операций'}</span>
          </div>
          <div class="cat-actions">
            <button type="button" class="icon-btn sm" data-action="rename-cat" data-type="${type}" data-id="${escapeHtml(cat.id)}" aria-label="Переименовать" title="Переименовать">${icon('edit')}</button>
            <button type="button" class="icon-btn sm danger" data-action="delete-cat" data-type="${type}" data-id="${escapeHtml(cat.id)}" aria-label="Удалить" title="Удалить">${icon('trash')}</button>
          </div>
        </li>`;
    }).join('')
    : `<li>${emptyStateHTML({ iconName: 'tag', title: 'Категорий нет', text: 'Добавьте первую категорию в поле выше.' })}</li>`;

  const ofType = getTransactions().filter((t) => t.type === type);
  const month = getPeriodRange('month');
  const monthTotals = calcTotals(filterByRange(ofType, month.from, month.to));
  $(`#${type}MonthTotal`).textContent = formatMoney(type === 'income' ? monthTotals.income : monthTotals.expense);

  renderTxList($(`#${type}Recent`), sortTransactions(ofType).slice(0, RECENT_LIMIT), {
    title: type === 'income' ? 'Доходов пока нет' : 'Расходов пока нет',
    text: type === 'income' ? 'Заполните форму выше, чтобы записать первый доход.' : 'Заполните форму выше, чтобы записать первый расход.'
  });
}

/* --- История --- */

function buildHistoryCategoryOptions(typeFilter) {
  const values = new Set(['all']);
  let html = '<option value="all">Все категории</option>';
  ['income', 'expense'].forEach((type) => {
    if (typeFilter !== 'all' && typeFilter !== type) return;
    const options = getCategories(type).map((c) => {
      const value = `${type}:${c.id}`;
      values.add(value);
      return `<option value="${escapeHtml(value)}">${escapeHtml(c.name)}</option>`;
    });
    if (getTransactions().some((t) => t.type === type && !findCategory(type, t.categoryId))) {
      values.add(`${type}:none`);
      options.push(`<option value="${type}:none">Без категории</option>`);
    }
    if (options.length) html += `<optgroup label="${type === 'income' ? 'Доходы' : 'Расходы'}">${options.join('')}</optgroup>`;
  });
  return { html, values };
}

function getFilteredHistory() {
  const h = state.ui.history;
  const query = h.search.trim().toLocaleLowerCase('ru');
  const queryNumber = query.replace(/[\s  ]/g, '').replace(',', '.');
  let catType = null;
  let catId = null;
  if (h.category !== 'all') {
    const sep = h.category.indexOf(':');
    catType = h.category.slice(0, sep);
    catId = h.category.slice(sep + 1);
  }
  return sortTransactions(getTransactions()).filter((t) => {
    if (h.type !== 'all' && t.type !== h.type) return false;
    if (catType) {
      if (t.type !== catType) return false;
      const txCat = findCategory(t.type, t.categoryId) ? t.categoryId : 'none';
      if (txCat !== catId) return false;
    }
    if (h.from && t.date < h.from) return false;
    if (h.to && t.date > h.to) return false;
    if (query) {
      const haystack = [
        getCategoryName(t.type, t.categoryId),
        t.comment,
        TYPE_LABELS[t.type],
        t.currency,
        formatDateHuman(t.date),
        formatDateLong(t.date),
        t.date
      ].join(' ').toLocaleLowerCase('ru');
      const amountMatch = queryNumber && /^[\d.]+$/.test(queryNumber) && String(t.amount).includes(queryNumber);
      if (!haystack.includes(query) && !amountMatch) return false;
    }
    return true;
  });
}

function renderHistory() {
  const h = state.ui.history;
  const cur = getDisplayCurrency();

  $$('#historyType [data-value]').forEach((b) => b.classList.toggle('active', b.dataset.value === h.type));
  const options = buildHistoryCategoryOptions(h.type);
  if (!options.values.has(h.category)) h.category = 'all';
  const select = $('#historyCategory');
  select.innerHTML = options.html;
  select.value = h.category;

  const search = $('#historySearch');
  if (document.activeElement !== search && search.value !== h.search) search.value = h.search;
  $('#historyFrom').value = h.from;
  $('#historyTo').value = h.to;
  $('#historyResetBtn').disabled = !(h.search || h.type !== 'all' || h.category !== 'all' || h.from || h.to);

  const list = getFilteredHistory();
  const totals = calcTotals(list);
  const hint = h.from && h.to && h.from > h.to
    ? '<div class="summary-hint">Дата начала позже даты окончания — проверьте фильтр дат.</div>'
    : '';
  $('#historySummary').innerHTML = `
    <div class="summary-pill"><span>Найдено</span><strong class="num">${list.length}</strong></div>
    <div class="summary-pill income"><span>Доходы</span><strong class="num">${formatMoney(totals.income)}</strong></div>
    <div class="summary-pill expense"><span>Расходы</span><strong class="num">${formatMoney(totals.expense)}</strong></div>
    <div class="summary-pill"><span>Итог</span><strong class="num ${totals.net > 0 ? 'text-income' : totals.net < 0 ? 'text-expense' : ''}">${formatMoney(totals.net, cur, { signed: true })}</strong></div>
    ${hint}`;

  const container = $('#historyList');
  const moreBtn = $('#historyMoreBtn');
  if (!list.length) {
    container.innerHTML = getTransactions().length
      ? emptyStateHTML({ iconName: 'search', title: 'Ничего не найдено', text: 'Измените условия поиска или сбросьте фильтры.' })
      : emptyStateHTML({ title: 'История пуста', text: 'Здесь будут все ваши доходы и расходы.', actions: ['income', 'expense'] });
    moreBtn.hidden = true;
    return;
  }

  const dayNet = new Map();
  list.forEach((t) => {
    const value = txValue(t, cur);
    if (value === null) return;
    dayNet.set(t.date, (dayNet.get(t.date) || 0) + (t.type === 'income' ? value : -value));
  });

  const visible = list.slice(0, h.limit);
  const groups = [];
  visible.forEach((t) => {
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) last.items.push(t);
    else groups.push({ date: t.date, items: [t] });
  });

  container.innerHTML = groups.map((g) => {
    const net = roundMoney(dayNet.get(g.date) || 0);
    const cls = net > 0 ? 'text-income' : net < 0 ? 'text-expense' : 'text-muted';
    return `
      <div class="tx-group">
        <div class="tx-group-head">
          <span>${escapeHtml(formatDateHuman(g.date, true))}</span>
          <span class="num ${cls}">${formatMoney(net, cur, { signed: true })}</span>
        </div>
        <div class="tx-list">${g.items.map((t) => txItemHTML(t, { hideDate: true })).join('')}</div>
      </div>`;
  }).join('');

  const rest = list.length - visible.length;
  moreBtn.hidden = rest <= 0;
  moreBtn.textContent = `Показать ещё (${rest})`;
}

/* --- Аналитика --- */

function getAnalyticsRange() {
  const a = state.ui.analytics;
  if (a.period !== 'custom') return { range: getPeriodRange(a.period) };
  if (!isValidDateKey(a.from) || !isValidDateKey(a.to)) return { error: 'Выберите дату начала и дату окончания периода' };
  if (a.from > a.to) return { error: 'Дата начала не может быть позже даты окончания' };
  return { range: { from: a.from, to: a.to } };
}

function kpiHTML({ label, value, sub, tone, iconName }) {
  return `
    <div class="card kpi">
      <div class="kpi-icon ${tone}">${icon(iconName)}</div>
      <div class="kpi-body">
        <div class="kpi-label">${escapeHtml(label)}</div>
        <div class="kpi-value num ${tone === 'primary' ? '' : tone}">${value}</div>
        ${sub ? `<div class="kpi-sub">${sub}</div>` : ''}
      </div>
    </div>`;
}

function breakdownHTML(items, type) {
  const total = items.reduce((sum, i) => sum + i.total, 0);
  return items.map((i) => {
    const color = colorForCategory(type, i.id);
    const pct = total ? (i.total / total) * 100 : 0;
    return `
      <li>
        <span class="bd-dot" style="background:${color}"></span>
        <span class="bd-name">${escapeHtml(i.name)} <small>· ${i.count}</small></span>
        <span class="bd-value num">${formatMoney(i.total)} <small>${formatPercent(i.total, total)}</small></span>
        <div class="bd-bar"><span style="width:${pct.toFixed(2)}%;background:${color}"></span></div>
      </li>`;
  }).join('');
}

function renderAnalytics() {
  const a = state.ui.analytics;
  $$('#analyticsPeriods [data-value]').forEach((b) => {
    const on = b.dataset.value === a.period;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  $('#customRange').hidden = a.period !== 'custom';
  $('#customFrom').value = a.from;
  $('#customTo').value = a.to;

  const result = getAnalyticsRange();
  const errorEl = $('#analyticsError');
  if (result.error) {
    errorEl.textContent = result.error;
    $('#analyticsRangeLabel').textContent = 'Период не выбран';
    return;
  }
  errorEl.textContent = '';
  const { from, to } = result.range;
  $('#analyticsRangeLabel').textContent = formatRangeLabel(from, to);

  const cur = getDisplayCurrency();
  const list = filterByRange(getTransactions(), from, to);
  const totals = calcTotals(list);
  renderRateNotice($('#analyticsNotice'), totals.skipped);
  const incomeCats = calcByCategory(list, 'income');
  const expenseCats = calcByCategory(list, 'expense');
  const topIncome = incomeCats[0];
  const topExpense = expenseCats[0];

  const netLabel = totals.net > 0 ? 'Чистая прибыль' : totals.net < 0 ? 'Чистый убыток' : 'Чистый результат';
  $('#analyticsKpis').innerHTML = [
    kpiHTML({ label: 'Общий доход', value: formatMoney(totals.income), tone: 'income', iconName: 'trendingUp' }),
    kpiHTML({ label: 'Общий расход', value: formatMoney(totals.expense), tone: 'expense', iconName: 'trendingDown' }),
    kpiHTML({ label: netLabel, value: formatMoney(totals.net, cur, { signed: true }), tone: totals.net < 0 ? 'expense' : 'income', iconName: 'wallet' }),
    kpiHTML({ label: 'Количество операций', value: String(totals.count), sub: `доходов: ${totals.incomeCount} · расходов: ${totals.expenseCount}`, tone: 'primary', iconName: 'list' }),
    kpiHTML({ label: 'Самая прибыльная категория', value: topIncome ? escapeHtml(topIncome.name) : '—', sub: topIncome ? formatMoney(topIncome.total) : 'нет доходов', tone: 'income', iconName: 'tag' }),
    kpiHTML({ label: 'Самая затратная категория', value: topExpense ? escapeHtml(topExpense.name) : '—', sub: topExpense ? formatMoney(topExpense.total) : 'нет расходов', tone: 'expense', iconName: 'tag' })
  ].join('');

  const granularity = getGranularity(from, to);
  $('#ieCaption').textContent = granularity === 'day' ? 'По дням' : 'По месяцам';
  const series = buildSeries(from, to, granularity);
  const ieCanvas = $('#chartIE');
  setChartEmpty(ieCanvas, totals.income === 0 && totals.expense === 0, 'Нет операций за выбранный период');
  renderChart('analytics-ie', ieCanvas, barChartConfig(series));

  const balance = buildBalanceSeries(from, to, granularity);
  $('#balanceCaption').textContent = `На начало периода: ${formatMoney(balance.start)}`;
  const balanceCanvas = $('#chartBalance');
  setChartEmpty(balanceCanvas, getTransactions().length === 0, 'Добавьте операции, чтобы увидеть динамику баланса');
  renderChart('analytics-balance', balanceCanvas, lineChartConfig(balance.labels, balance.balance));

  const incCanvas = $('#chartIncCats');
  setChartEmpty(incCanvas, !incomeCats.length, 'Нет доходов за период');
  $('#incCatsTotal').textContent = formatMoney(totals.income);
  renderChart('analytics-inc', incCanvas, doughnutConfig(incomeCats, 'income'));
  $('#incCatsList').innerHTML = breakdownHTML(incomeCats, 'income');

  const expCanvas = $('#chartExpCats');
  setChartEmpty(expCanvas, !expenseCats.length, 'Нет расходов за период');
  $('#expCatsTotal').textContent = formatMoney(totals.expense);
  renderChart('analytics-exp', expCanvas, doughnutConfig(expenseCats, 'expense'));
  $('#expCatsList').innerHTML = breakdownHTML(expenseCats, 'expense');
}

/* --- Настройки --- */

function renderSettings() {
  const s = state.data.settings;
  renderAccount();
  $$('#themeSeg [data-value]').forEach((b) => b.classList.toggle('active', b.dataset.value === s.theme));
  $$('#currencySeg [data-value]').forEach((b) => b.classList.toggle('active', b.dataset.value === s.currency));
  $('#privacySwitch').checked = s.hideAmounts;

  RATE_CURRENCIES.forEach((code) => {
    const input = $(`#rate${code}`);
    if (document.activeElement !== input) input.value = s.rates[code] ? amountForInput(s.rates[code]) : '';
  });
  const parts = RATE_CURRENCIES.map((code) => (s.rates[code] ? `1 ${code} = ${amountForInput(s.rates[code])} TJS` : `${code}: курс не задан`));
  $('#rateHint').textContent = `Сейчас: ${parts.join(' · ')}`;

  const tx = getTransactions();
  const incomeCount = tx.filter((t) => t.type === 'income').length;
  let size = 0;
  try {
    size = new Blob([JSON.stringify(state.data)]).size;
  } catch (err) {
    size = 0;
  }
  const catCount = getCategories('income').length + getCategories('expense').length;
  const stats = [
    ['Операций', String(tx.length), ''],
    ['Доходов', String(incomeCount), ''],
    ['Расходов', String(tx.length - incomeCount), ''],
    ['Категорий', String(catCount), ''],
    ['Объём данных', formatBytes(size), ''],
    ['Не отправлено', String(queueSize()), queueSize() ? 'bad' : 'ok']
  ];
  $('#dataStats').innerHTML = stats
    .map(([label, value, cls]) => `<div class="data-stat"><span>${label}</span><strong class="${cls}">${escapeHtml(value)}</strong></div>`)
    .join('');
}

/* ---------- 10. Формы ---------- */

function txFormHTML(type, prefix) {
  const isIncome = type === 'income';
  const currencyOptions = Object.values(CURRENCIES).map((c) => `<option value="${c.code}">${c.code}</option>`).join('');
  return `
    <div class="field" data-field="amount">
      <label class="label" for="${prefix}-amount">Сумма</label>
      <div class="amount-row">
        <input id="${prefix}-amount" name="amount" class="input input-amount" type="text" inputmode="decimal" autocomplete="off" placeholder="0" maxlength="20" enterkeyhint="done">
        <select name="currency" class="input" aria-label="Валюта">${currencyOptions}</select>
      </div>
      <div class="field-error" data-error-for="amount"></div>
    </div>
    <div class="field" data-field="category">
      <span class="label">Категория</span>
      <div class="chip-group" data-role="categories" role="radiogroup" aria-label="Категория"></div>
      <div class="field-error" data-error-for="category"></div>
    </div>
    <div class="field-grid">
      <div class="field" data-field="date">
        <label class="label" for="${prefix}-date">Дата</label>
        <input id="${prefix}-date" name="date" class="input" type="date" min="1900-01-01" max="2199-12-31">
        <div class="field-error" data-error-for="date"></div>
      </div>
      <div class="field" data-field="comment">
        <label class="label" for="${prefix}-comment">Комментарий</label>
        <input id="${prefix}-comment" name="comment" class="input" type="text" maxlength="${MAX_COMMENT_LENGTH}" placeholder="Необязательно" autocomplete="off">
      </div>
    </div>
    <button type="submit" class="btn btn-block btn-lg ${isIncome ? 'btn-income' : 'btn-expense'}">
      ${icon('check')}<span data-role="submit-label">${isIncome ? 'Сохранить доход' : 'Сохранить расход'}</span>
    </button>`;
}

/**
 * selectedId: строка — выбрать эту категорию (или первую, если её нет),
 * null — ничего не выбирать, undefined — выбрать первую.
 */
function renderCategoryChips(form, type, selectedId) {
  const box = form.querySelector('[data-role="categories"]');
  if (!box) return;
  const cats = getCategories(type);
  if (!cats.length) {
    box.innerHTML = `<p class="chips-empty">Категорий пока нет — добавьте их в разделе «${type === 'income' ? 'Доходы' : 'Расходы'}». Операция сохранится без категории.</p>`;
    return;
  }
  let selected = null;
  if (cats.some((c) => c.id === selectedId)) selected = selectedId;
  else if (selectedId !== null) selected = cats[0].id;
  box.innerHTML = cats.map((c) => `
    <label class="chip">
      <input type="radio" name="category" value="${escapeHtml(c.id)}"${c.id === selected ? ' checked' : ''}>
      <span><i class="chip-dot" style="background:${colorForCategory(type, c.id)}"></i>${escapeHtml(c.name)}</span>
    </label>`).join('');
}

function buildTxForm(form, type, prefix) {
  form.dataset.type = type;
  form.innerHTML = txFormHTML(type, prefix);
  renderCategoryChips(form, type, undefined);
}

function readTxForm(form) {
  return {
    type: form.dataset.type,
    amount: form.elements.amount.value,
    currency: form.elements.currency.value,
    categoryId: getSelectedCategory(form) || null,
    date: form.elements.date.value,
    comment: form.elements.comment.value
  };
}

function showFormErrors(form, errors) {
  form.querySelectorAll('[data-error-for]').forEach((el) => {
    const key = el.dataset.errorFor;
    const message = errors[key] || '';
    el.textContent = message;
    const field = form.querySelector(`[data-field="${key}"]`);
    if (field) field.classList.toggle('has-error', Boolean(message));
  });
}

function clearFormErrors(form) {
  showFormErrors(form, {});
}

function clearFieldError(form, key) {
  const el = form.querySelector(`[data-error-for="${key}"]`);
  if (el) el.textContent = '';
  const field = form.querySelector(`[data-field="${key}"]`);
  if (field) field.classList.remove('has-error');
}

function resetTxForm(form) {
  form.elements.amount.value = '';
  form.elements.comment.value = '';
  form.elements.date.value = todayKey();
  form.elements.currency.value = getDisplayCurrency();
  clearFormErrors(form);
}

function fillTxForm(form, tx) {
  form.elements.amount.value = amountForInput(tx.amount);
  form.elements.currency.value = tx.currency;
  form.elements.date.value = tx.date;
  form.elements.comment.value = tx.comment;
  renderCategoryChips(form, tx.type, findCategory(tx.type, tx.categoryId) ? tx.categoryId : null);
  clearFormErrors(form);
}

function handleTxFormSubmit(form) {
  const raw = readTxForm(form);
  const { errors, value } = validateTxInput(raw);
  showFormErrors(form, errors);
  const keys = Object.keys(errors);
  if (keys.length) {
    const firstInput = form.querySelector(`[data-field="${keys[0]}"] input:not([type="radio"])`);
    if (firstInput) firstInput.focus();
    return;
  }

  const isModal = form.id === 'txModalForm';
  const editId = isModal ? state.ui.modal.editId : null;

  if (editId) {
    const updated = updateTransaction(editId, value);
    closeModal($('#txModal'));
    showToast(updated ? 'Изменения сохранены' : 'Операция не найдена', updated ? 'success' : 'error');
    return;
  }

  addTransaction(value);
  const label = value.type === 'income' ? 'Доход' : 'Расход';
  showToast(`${label} ${formatMoney(value.amount, value.currency)} сохранён`);
  if (isModal) closeModal($('#txModal'));
  else resetTxForm(form);
}

function updateModalTypeSwitch() {
  const type = state.ui.modal.type;
  const wrap = $('#txModalType');
  wrap.dataset.active = type;
  $$('[data-type]', wrap).forEach((b) => {
    const on = b.dataset.type === type;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (!state.ui.modal.editId) {
    $('#txModalTitle').textContent = type === 'income' ? 'Новый доход' : 'Новый расход';
  }
}

function setModalSubmitLabel(form) {
  if (!state.ui.modal.editId) return;
  const label = form.querySelector('[data-role="submit-label"]');
  if (label) label.textContent = 'Сохранить изменения';
}

function openTxModal(type, editId) {
  let tx = null;
  if (editId) {
    tx = findTransaction(editId);
    if (!tx) {
      showToast('Операция не найдена', 'error');
      return;
    }
  }
  const txType = tx ? tx.type : (type === 'expense' ? 'expense' : 'income');
  state.ui.modal = { type: txType, editId: tx ? tx.id : null };
  const form = $('#txModalForm');
  buildTxForm(form, txType, 'modal');
  if (tx) fillTxForm(form, tx);
  else resetTxForm(form);
  setModalSubmitLabel(form);
  $('#txModalTitle').textContent = tx ? 'Редактирование операции' : (txType === 'income' ? 'Новый доход' : 'Новый расход');
  updateModalTypeSwitch();
  openModal($('#txModal'));
  if (!tx && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    setTimeout(() => form.elements.amount.focus(), 90);
  }
}

function switchModalType(type) {
  if (type !== 'income' && type !== 'expense') return;
  if (state.ui.modal.type === type) return;
  const form = $('#txModalForm');
  const keep = readTxForm(form);
  state.ui.modal.type = type;
  buildTxForm(form, type, 'modal');
  form.elements.amount.value = keep.amount;
  form.elements.currency.value = CURRENCIES[keep.currency] ? keep.currency : getDisplayCurrency();
  form.elements.date.value = keep.date;
  form.elements.comment.value = keep.comment;
  setModalSubmitLabel(form);
  updateModalTypeSwitch();
}

function handleCategoryAdd(form) {
  const type = form.dataset.type;
  const input = form.elements.name;
  const result = addCategory(type, input.value);
  if (result.error) {
    showFormErrors(form, { name: result.error });
    input.focus();
    return;
  }
  clearFormErrors(form);
  input.value = '';
  showToast(`Категория «${result.value.name}» добавлена`);
}

async function handleCategoryRename(type, id) {
  const category = findCategory(type, id);
  if (!category) return;
  const name = await promptDialog({
    title: 'Переименовать категорию',
    label: 'Новое название',
    value: category.name,
    confirmText: 'Сохранить',
    validate: (v) => validateCategoryName(type, v, id)
  });
  if (name === null || name === category.name) return;
  const result = renameCategory(type, id, name);
  if (result.error) showToast(result.error, 'error');
  else showToast('Категория переименована');
}

async function handleCategoryDelete(type, id) {
  const category = findCategory(type, id);
  if (!category) return;
  const count = countCategoryUsage(type, id);
  const message = count
    ? `Категория «${category.name}» используется в ${count} ${plural(count, ['операции', 'операциях', 'операциях'])}. Операции сохранятся и будут отмечены как «Без категории».`
    : `Категория «${category.name}» будет удалена.`;
  const ok = await confirmDialog({ title: 'Удалить категорию?', message, confirmText: 'Удалить', danger: true });
  if (!ok) return;
  deleteCategory(type, id);
  showToast('Категория удалена');
}

async function handleTxDelete(id) {
  const tx = findTransaction(id);
  if (!tx) return;
  const ok = await confirmDialog({
    title: 'Удалить операцию?',
    message: `${TYPE_LABELS[tx.type]} · ${getCategoryName(tx.type, tx.categoryId)} · ${formatMoney(tx.amount, tx.currency)} · ${formatDateLong(tx.date)}. Это действие нельзя отменить.`,
    confirmText: 'Удалить',
    danger: true
  });
  if (!ok) return;
  deleteTransaction(id);
  showToast('Операция удалена');
}

function handleRatesSave(form) {
  const errors = {};
  const next = {};
  RATE_CURRENCIES.forEach((code) => {
    const result = parseRateInput(form.elements[code].value);
    if (result.error) errors[code] = result.error;
    else next[code] = result.value;
  });
  showFormErrors(form, errors);
  if (Object.keys(errors).length) return;
  state.data.settings.rates = next;
  if (document.activeElement && form.contains(document.activeElement)) document.activeElement.blur();
  commit();
  enqueueChange('settings', 'upsert');
  showToast('Курсы валют сохранены');
}

function setTheme(theme) {
  if (theme !== 'dark' && theme !== 'light') return;
  if (state.data.settings.theme === theme) return;
  state.data.settings.theme = theme;
  commit();
}

function setCurrency(code) {
  if (!CURRENCIES[code] || state.data.settings.currency === code) return;
  state.data.settings.currency = code;
  ['incomeForm', 'expenseForm'].forEach((id) => {
    const form = $(`#${id}`);
    if (form && !form.elements.amount.value) form.elements.currency.value = code;
  });
  commit();
  enqueueChange('settings', 'upsert');
  showToast(`Основная валюта: ${CURRENCIES[code].name} (${code})`, 'info');
}

function togglePrivacy() {
  state.data.settings.hideAmounts = !state.data.settings.hideAmounts;
  commit();
  showToast(state.data.settings.hideAmounts ? 'Суммы скрыты' : 'Суммы показаны', 'info');
}

async function handleClearData() {
  const count = getTransactions().length;
  const ok = await confirmDialog({
    title: 'Удалить все данные?',
    message: `Будут удалены все операции (${count}) и ваши категории — в облаке и на всех устройствах; категории и настройки вернутся к исходным. Сначала рекомендуем сделать экспорт в JSON. Действие нельзя отменить.`,
    confirmText: 'Удалить всё',
    danger: true
  });
  if (!ok) return;
  const { theme, hideAmounts } = state.data.settings;
  const ownerId = state.data.ownerId;
  state.data = createDefaultData();
  state.data.settings.theme = theme;
  state.data.settings.hideAmounts = hideAmounts;
  state.data.ownerId = ownerId;
  state.ui.history = defaultHistoryFilters();
  ['income', 'expense'].forEach((type) => {
    const form = $(`#${type}Form`);
    renderCategoryChips(form, type, undefined);
    resetTxForm(form);
  });
  commit();
  enqueueReplaceAll();
  showToast('Все данные удалены');
}

/* ---------- 11. Экспорт и импорт данных ---------- */

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function exportJSON() {
  const payload = {
    app: 'MY FINANCE',
    format: 'my-finance-backup',
    exportedAt: new Date().toISOString(),
    version: state.data.version,
    transactions: state.data.transactions,
    categories: state.data.categories,
    settings: state.data.settings
  };
  downloadFile(`my-finance-backup-${todayKey()}.json`, JSON.stringify(payload, null, 2), 'application/json');
  showToast('Резервная копия сохранена в файл');
}

function csvCell(value) {
  let text = String(value === null || value === undefined ? '' : value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportCSV() {
  const list = sortTransactions(getTransactions());
  if (!list.length) {
    showToast('Нет операций для экспорта', 'error');
    return;
  }
  const header = ['Дата', 'Тип', 'Категория', 'Сумма', 'Валюта', 'Комментарий'];
  const rows = list.map((t) => [
    t.date,
    TYPE_LABELS[t.type],
    getCategoryName(t.type, t.categoryId),
    amountForInput(t.amount),
    t.currency,
    t.comment
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n');
  downloadFile(`my-finance-operations-${todayKey()}.csv`, `﻿${csv}`, 'text/csv;charset=utf-8');
  showToast(`Экспортировано операций: ${list.length}`);
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('Ошибка чтения файла'));
    reader.readAsText(file, 'utf-8');
  });
}

async function importJSONFile(file) {
  if (!file) return;
  if (file.size > 20 * 1024 * 1024) {
    showToast('Файл слишком большой', 'error');
    return;
  }
  let text;
  try {
    text = await readFileAsText(file);
  } catch (err) {
    showToast('Не удалось прочитать файл', 'error');
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(text.replace(/^﻿/, ''));
  } catch (err) {
    showToast('Файл не является корректным JSON', 'error');
    return;
  }
  if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.transactions) && !parsed.categories)) {
    showToast('Файл не похож на резервную копию MY FINANCE', 'error');
    return;
  }
  let normalized;
  try {
    normalized = normalizeData(parsed);
  } catch (err) {
    showToast('Не удалось разобрать данные из файла', 'error');
    return;
  }
  const incoming = Array.isArray(parsed.transactions) ? parsed.transactions.length : 0;
  const skipped = incoming - normalized.transactions.length;
  const current = getTransactions().length;
  const ok = await confirmDialog({
    title: 'Заменить данные?',
    message: `Текущие данные (${current} ${plural(current, ['операция', 'операции', 'операций'])}) в облаке и на всех устройствах будут полностью заменены данными из файла «${file.name}» (${normalized.transactions.length} ${plural(normalized.transactions.length, ['операция', 'операции', 'операций'])}${skipped > 0 ? `, ${skipped} некорректных будут пропущены` : ''}).`,
    confirmText: 'Заменить данные',
    danger: true
  });
  if (!ok) return;
  normalized.ownerId = state.data.ownerId;
  normalized.settings.theme = state.data.settings.theme;
  normalized.settings.hideAmounts = state.data.settings.hideAmounts;
  state.data = normalized;
  state.ui.history = defaultHistoryFilters();
  ['income', 'expense'].forEach((type) => {
    const form = $(`#${type}Form`);
    renderCategoryChips(form, type, undefined);
    resetTxForm(form);
  });
  commit();
  enqueueReplaceAll();
  showToast(`Импорт завершён: ${normalized.transactions.length} ${plural(normalized.transactions.length, ['операция', 'операции', 'операций'])}`);
}

/* ---------- 11b. Облачная синхронизация (Supabase) ----------
   Как это работает:
   • Все данные сначала сохраняются локально (LocalStorage) — интерфейс работает мгновенно и без сети.
   • Каждое изменение попадает в очередь (myFinance.queue.v1) и отправляется в Supabase.
   • Если сети нет, очередь ждёт и отправляется при появлении связи.
   • Когда очередь пуста, приложение загружает свежие данные из облака
     (при запуске, при возврате на вкладку и каждые 30 секунд). */

const cloud = {
  client: null,
  user: null,
  status: 'idle',
  lastSync: 0,
  lastError: '',
  ready: false,
  running: null,
  again: false,
  timer: null,
  authMode: 'signin',
  recovery: false
};

let queueSeq = 0;

function loadQueue() {
  try {
    const raw = JSON.parse(localStorage.getItem(QUEUE_KEY) || 'null');
    if (raw && typeof raw === 'object' && raw.items && typeof raw.items === 'object') {
      return { replace: raw.replace === true, items: raw.items };
    }
  } catch (err) {
    /* повреждённая очередь — начинаем с пустой */
  }
  return { replace: false, items: {} };
}

function saveQueue() {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(state.queue));
  } catch (err) {
    state.storageOk = false;
  }
}

function queueSize() {
  return (state.queue.replace ? 1 : 0) + Object.keys(state.queue.items).length;
}

function enqueueChange(key, op) {
  queueSeq += 1;
  state.queue.items[key] = { op, seq: `${Date.now()}-${queueSeq}` };
  saveQueue();
  scheduleSync();
}

function enqueueReplaceAll() {
  state.queue = { replace: true, items: {} };
  saveQueue();
  scheduleSync();
}

function clearQueue() {
  state.queue = { replace: false, items: {} };
  saveQueue();
}

function scheduleSync(delay = 400) {
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(() => runSync(), delay);
}

/* --- Преобразование данных: приложение ⇄ таблицы Supabase --- */

function txToRow(tx, userId) {
  return {
    user_id: userId,
    id: tx.id,
    type: tx.type,
    amount: tx.amount,
    currency: tx.currency,
    category_id: tx.categoryId,
    date: tx.date,
    comment: tx.comment,
    created_at: Math.round(tx.createdAt),
    updated_at: Math.round(tx.updatedAt)
  };
}

function rowToTx(row) {
  return {
    id: row.id,
    type: row.type,
    amount: Number(row.amount),
    currency: row.currency,
    categoryId: row.category_id || null,
    date: row.date,
    comment: row.comment || '',
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at)
  };
}

function categoryRows(userId) {
  const rows = [];
  ['income', 'expense'].forEach((type) => {
    getCategories(type).forEach((cat, index) => {
      rows.push({ user_id: userId, id: cat.id, type, name: cat.name, sort_order: index });
    });
  });
  return rows;
}

function settingsRow(userId) {
  const s = state.data.settings;
  return {
    user_id: userId,
    currency: s.currency,
    rate_usd: s.rates.USD,
    rate_cny: s.rates.CNY,
    updated_at: new Date().toISOString()
  };
}

function chunk(list, size) {
  const parts = [];
  for (let i = 0; i < list.length; i += size) parts.push(list.slice(i, i + size));
  return parts;
}

async function checked(request) {
  const { data, error } = await request;
  if (error) throw error;
  return data;
}

function isNetworkError(err) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  const msg = String((err && err.message) || err || '');
  return /Failed to fetch|NetworkError|Load failed|network|fetch/i.test(msg);
}

function describeError(err) {
  const msg = String((err && err.message) || err || 'Неизвестная ошибка');
  if (/Invalid login credentials/i.test(msg)) return 'Неверный email или пароль';
  if (/Email not confirmed/i.test(msg)) return 'Email не подтверждён — откройте письмо и перейдите по ссылке';
  if (/already registered|already been registered/i.test(msg)) return 'Этот email уже зарегистрирован — войдите';
  if (/Password should be at least/i.test(msg)) return 'Пароль должен быть не короче 6 символов';
  if (/rate limit|too many/i.test(msg)) return 'Слишком много попыток. Подождите несколько минут';
  if (/Signups not allowed|signup.*disabled/i.test(msg)) return 'Регистрация новых пользователей отключена';
  if (/invalid.*email|Unable to validate email/i.test(msg)) return 'Проверьте правильность email';
  if (/JWT|token/i.test(msg)) return 'Сессия устарела — войдите снова';
  if (isNetworkError(err)) return 'Нет подключения к интернету';
  return msg;
}

/* --- Загрузка из облака --- */

async function fetchTable(table, orderColumn) {
  const sb = cloud.client;
  let from = 0;
  let all = [];
  for (;;) {
    const rows = await checked(
      sb.from(table).select('*').order(orderColumn, { ascending: true }).order('id', { ascending: true }).range(from, from + FETCH_PAGE_SIZE - 1)
    );
    all = all.concat(rows || []);
    if (!rows || rows.length < FETCH_PAGE_SIZE) break;
    from += FETCH_PAGE_SIZE;
  }
  return all;
}

async function fetchRemote() {
  const [catRows, txRows, settingsData] = await Promise.all([
    fetchTable('categories', 'sort_order'),
    fetchTable('transactions', 'created_at'),
    checked(cloud.client.from('settings').select('*').maybeSingle())
  ]);
  const categories = { income: [], expense: [] };
  catRows.forEach((row) => {
    if (categories[row.type]) categories[row.type].push({ id: row.id, name: row.name });
  });
  return {
    categories,
    transactions: txRows.map(rowToTx),
    settings: settingsData ? {
      currency: settingsData.currency,
      rates: {
        USD: settingsData.rate_usd === null ? null : Number(settingsData.rate_usd),
        CNY: settingsData.rate_cny === null ? null : Number(settingsData.rate_cny)
      }
    } : null,
    empty: !catRows.length && !txRows.length && !settingsData
  };
}

/** Заменяет локальные данные облачными. Тема и скрытие сумм — личные для устройства. */
function buildFromRemote(remote) {
  const local = state.data.settings;
  const result = normalizeData({
    transactions: remote.transactions,
    categories: remote.categories,
    settings: {
      theme: local.theme,
      hideAmounts: local.hideAmounts,
      currency: remote.settings ? remote.settings.currency : local.currency,
      rates: remote.settings ? remote.settings.rates : local.rates
    }
  });
  result.ownerId = cloud.user.id;
  return result;
}

function replaceLocalData(next) {
  const before = JSON.stringify(state.data);
  state.data = next;
  saveData();
  if (JSON.stringify(next) === before) return;
  ['income', 'expense'].forEach((type) => {
    const form = $(`#${type}Form`);
    if (form) renderCategoryChips(form, type, getSelectedCategory(form));
  });
  renderAll();
}

/* --- Отправка в облако --- */

async function upsertTransactions(rows) {
  const sb = cloud.client;
  for (const part of chunk(rows, UPLOAD_CHUNK)) {
    try {
      await checked(sb.from('transactions').upsert(part, { onConflict: 'user_id,id' }));
    } catch (err) {
      if (!err || err.code !== '23503') throw err;
      /* категория удалена на другом устройстве — восстанавливаем используемые категории и повторяем */
      await checked(sb.from('categories').upsert(categoryRows(cloud.user.id), { onConflict: 'user_id,id' }));
      const known = new Set(categoryRows(cloud.user.id).map((c) => c.id));
      const fixed = part.map((row) => (row.category_id && !known.has(row.category_id) ? { ...row, category_id: null } : row));
      await checked(sb.from('transactions').upsert(fixed, { onConflict: 'user_id,id' }));
    }
  }
}

async function uploadEverything() {
  const sb = cloud.client;
  const userId = cloud.user.id;
  const cats = categoryRows(userId);
  if (cats.length) await checked(sb.from('categories').upsert(cats, { onConflict: 'user_id,id' }));
  await upsertTransactions(getTransactions().map((t) => txToRow(t, userId)));
  await checked(sb.from('settings').upsert(settingsRow(userId), { onConflict: 'user_id' }));
}

async function flushQueue() {
  const sb = cloud.client;
  const userId = cloud.user.id;

  if (state.queue.replace) {
    const snapshotItems = { ...state.queue.items };
    await checked(sb.from('transactions').delete().eq('user_id', userId));
    await checked(sb.from('categories').delete().eq('user_id', userId));
    await uploadEverything();
    state.queue.replace = false;
    Object.entries(snapshotItems).forEach(([key, entry]) => {
      if (state.queue.items[key] && state.queue.items[key].seq === entry.seq) delete state.queue.items[key];
    });
    saveQueue();
  }

  const entries = Object.entries(state.queue.items);
  if (!entries.length) return;

  const catUpsert = new Set();
  const catDelete = [];
  const txUpsert = [];
  const txDelete = [];
  let settingsChanged = false;

  entries.forEach(([key, entry]) => {
    const sep = key.indexOf(':');
    const kind = sep < 0 ? key : key.slice(0, sep);
    const id = sep < 0 ? '' : key.slice(sep + 1);
    if (kind === 'settings') settingsChanged = true;
    else if (kind === 'cat') (entry.op === 'delete' ? catDelete.push(id) : catUpsert.add(id));
    else if (kind === 'tx') (entry.op === 'delete' ? txDelete.push(id) : txUpsert.push(id));
  });

  if (catUpsert.size) {
    const rows = categoryRows(userId).filter((row) => catUpsert.has(row.id));
    if (rows.length) await checked(sb.from('categories').upsert(rows, { onConflict: 'user_id,id' }));
  }
  if (txUpsert.length) {
    const rows = txUpsert.map((id) => findTransaction(id)).filter(Boolean).map((t) => txToRow(t, userId));
    if (rows.length) await upsertTransactions(rows);
  }
  for (const ids of chunk(txDelete, 200)) {
    await checked(sb.from('transactions').delete().eq('user_id', userId).in('id', ids));
  }
  for (const ids of chunk(catDelete, 200)) {
    await checked(sb.from('categories').delete().eq('user_id', userId).in('id', ids));
  }
  if (settingsChanged) {
    await checked(sb.from('settings').upsert(settingsRow(userId), { onConflict: 'user_id' }));
  }

  entries.forEach(([key, entry]) => {
    if (state.queue.items[key] && state.queue.items[key].seq === entry.seq) delete state.queue.items[key];
  });
  saveQueue();
}

/* --- Первое подключение устройства к аккаунту --- */

function mergeLocalIntoRemote(local, remote) {
  const result = buildFromRemote(remote);
  const remoteIds = new Set(result.transactions.map((t) => t.id));
  const idMap = new Map();

  ['income', 'expense'].forEach((type) => {
    local.categories[type].forEach((cat) => {
      const used = local.transactions.some((t) => t.type === type && t.categoryId === cat.id);
      if (!used) return;
      const lower = cat.name.toLocaleLowerCase('ru');
      const match = result.categories[type].find((c) => c.name.toLocaleLowerCase('ru') === lower);
      if (match) {
        idMap.set(`${type}:${cat.id}`, match.id);
      } else {
        result.categories[type].push({ id: cat.id, name: cat.name });
        idMap.set(`${type}:${cat.id}`, cat.id);
      }
    });
  });

  const added = [];
  local.transactions.forEach((t) => {
    if (remoteIds.has(t.id)) return;
    const categoryId = t.categoryId ? (idMap.get(`${t.type}:${t.categoryId}`) || null) : null;
    const tx = { ...t, categoryId };
    result.transactions.push(tx);
    added.push(tx);
  });
  return { result, added };
}

async function linkDeviceToAccount() {
  const userId = cloud.user.id;
  const local = state.data;
  if (local.ownerId === userId) {
    cloud.ready = true;
    return;
  }

  const remote = await fetchRemote();

  if (local.ownerId && local.ownerId !== userId) {
    /* на устройстве лежат данные другого аккаунта — не смешиваем их */
    clearQueue();
    if (remote.empty) {
      const fresh = createDefaultData();
      fresh.settings.theme = local.settings.theme;
      fresh.settings.hideAmounts = local.settings.hideAmounts;
      fresh.ownerId = userId;
      replaceLocalData(fresh);
      state.queue = { replace: true, items: {} };
      saveQueue();
    } else {
      replaceLocalData(buildFromRemote(remote));
    }
  } else if (remote.empty) {
    /* облако пустое — загружаем туда всё, что есть на устройстве */
    local.ownerId = userId;
    saveData();
    state.queue = { replace: true, items: {} };
    saveQueue();
  } else if (local.transactions.length) {
    /* в облаке уже есть данные, на устройстве тоже — объединяем */
    const { result, added } = mergeLocalIntoRemote(local, remote);
    clearQueue();
    replaceLocalData(result);
    const usedCategoryIds = new Set(added.map((t) => t.categoryId).filter(Boolean));
    usedCategoryIds.forEach((id) => enqueueChange(`cat:${id}`, 'upsert'));
    added.forEach((t) => enqueueChange(`tx:${t.id}`, 'upsert'));
    if (added.length) showToast(`Операции с этого устройства добавлены в облако: ${added.length}`, 'info');
  } else {
    clearQueue();
    replaceLocalData(buildFromRemote(remote));
  }
  cloud.ready = true;
}

/* --- Основной цикл синхронизации --- */

async function runSync() {
  if (!cloud.client || !cloud.user) {
    renderSyncIndicator();
    return;
  }
  if (cloud.running) {
    cloud.again = true;
    return;
  }
  clearTimeout(cloud.timer);
  setSyncStatus('syncing');
  cloud.running = (async () => {
    try {
      if (!cloud.ready) await linkDeviceToAccount();
      await flushQueue();
      if (!queueSize()) {
        const remote = await fetchRemote();
        if (!queueSize() && cloud.user) replaceLocalData(buildFromRemote(remote));
      }
      cloud.lastSync = Date.now();
      cloud.lastError = '';
      setSyncStatus(queueSize() ? 'syncing' : 'synced');
    } catch (err) {
      cloud.lastError = describeError(err);
      setSyncStatus(isNetworkError(err) ? 'offline' : 'error');
    }
  })();
  try {
    await cloud.running;
  } finally {
    cloud.running = null;
    if (cloud.again) {
      cloud.again = false;
      scheduleSync(50);
    }
  }
}

function setSyncStatus(status) {
  cloud.status = status;
  renderSyncIndicator();
  if (state.ui.page === 'settings') renderAccount();
}

function syncStatusText() {
  const pending = queueSize();
  switch (cloud.status) {
    case 'syncing': return 'Синхронизация…';
    case 'synced': {
      const time = new Date(cloud.lastSync).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      return `Всё синхронизировано · ${time}`;
    }
    case 'offline': return pending ? `Нет сети · ждут отправки: ${pending}` : 'Нет сети · работаем с копией на устройстве';
    case 'error': return `Ошибка синхронизации: ${cloud.lastError}`;
    default: return cloud.user ? 'Ожидание синхронизации' : 'Вход не выполнен';
  }
}

function renderSyncIndicator() {
  const btn = $('#syncBtn');
  if (!btn) return;
  const map = { syncing: 'refresh', synced: 'cloudCheck', offline: 'cloudOff', error: 'cloudAlert', idle: 'cloud' };
  const status = cloud.user ? cloud.status : (state.data && state.data.ownerId ? 'offline' : 'idle');
  btn.innerHTML = icon(map[status] || 'cloud');
  btn.classList.remove('is-syncing', 'is-synced', 'is-offline', 'is-error');
  if (status !== 'idle') btn.classList.add(`is-${status}`);
  const text = syncStatusText();
  btn.title = text;
  btn.setAttribute('aria-label', text);
}

function renderAccount() {
  const emailEl = $('#accountEmail');
  if (!emailEl) return;
  const email = cloud.user && cloud.user.email ? cloud.user.email : '';
  emailEl.textContent = email || 'Вход не выполнен';
  $('#accountAvatar').textContent = email ? email.charAt(0) : '?';
  $('#syncStatusText').textContent = syncStatusText();
}

async function handleSyncNow() {
  if (!cloud.client) {
    showToast('Нет подключения к облаку — проверьте интернет и обновите страницу', 'error');
    return;
  }
  if (!cloud.user) {
    showAuthScreen();
    return;
  }
  await runSync();
  if (cloud.status === 'synced') showToast('Данные синхронизированы');
  else if (cloud.status === 'offline') showToast('Нет сети — изменения отправятся позже', 'info');
  else if (cloud.status === 'error') showToast(cloud.lastError, 'error');
}

/* --- Вход, регистрация, выход --- */

function appUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

function setAuthMessage(text, tone) {
  const el = $('#authMessage');
  el.hidden = !text;
  el.textContent = text || '';
  el.className = `auth-message${tone ? ` ${tone}` : ''}`;
}

function setAuthMode(mode) {
  cloud.authMode = mode;
  const signup = mode === 'signup';
  $('#authTitle').textContent = signup ? 'Регистрация' : 'Вход';
  $('#authSub').textContent = signup
    ? 'Создайте аккаунт — данные будут храниться в облаке и будут доступны на всех ваших устройствах.'
    : 'Войдите, чтобы данные синхронизировались между телефоном и компьютером.';
  $('#authSubmit').textContent = signup ? 'Зарегистрироваться' : 'Войти';
  $('#authToggle').textContent = signup ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться';
  $('#authResetBtn').hidden = signup;
  $('#authPassword').autocomplete = signup ? 'new-password' : 'current-password';
  clearFormErrors($('#authForm'));
}

function showAuthScreen(message, tone) {
  const screen = $('#authScreen');
  if (!screen) return;
  screen.hidden = false;
  document.body.classList.add('modal-open');
  setAuthMessage(message || '', tone);
}

function hideAuthScreen() {
  const screen = $('#authScreen');
  if (!screen || screen.hidden) return;
  screen.hidden = true;
  if (!openModals.length) document.body.classList.remove('modal-open');
  $('#authPassword').value = '';
}

function readAuthForm() {
  const email = $('#authEmail').value.trim();
  const password = $('#authPassword').value;
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Введите корректный email';
  if (password.length < 6) errors.password = 'Пароль — минимум 6 символов';
  return { email, password, errors };
}

async function handleAuthSubmit(form) {
  if (!cloud.client) {
    setAuthMessage('Нет подключения к интернету. Подключитесь и обновите страницу.', 'error');
    return;
  }
  const { email, password, errors } = readAuthForm();
  showFormErrors(form, errors);
  if (Object.keys(errors).length) return;

  const button = $('#authSubmit');
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Подождите…';
  setAuthMessage('');
  try {
    if (cloud.authMode === 'signup') {
      const { data, error } = await cloud.client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: appUrl() }
      });
      if (error) throw error;
      if (!data.session) {
        setAuthMode('signin');
        setAuthMessage(`Мы отправили письмо на ${email}. Откройте его и нажмите ссылку подтверждения, затем войдите.`, 'success');
      }
    } else {
      const { error } = await cloud.client.auth.signInWithPassword({ email, password });
      if (error) throw error;
    }
  } catch (err) {
    setAuthMessage(describeError(err), 'error');
  } finally {
    button.disabled = false;
    if (button.textContent === 'Подождите…') button.textContent = label;
  }
}

async function handlePasswordReset() {
  if (!cloud.client) {
    setAuthMessage('Нет подключения к интернету.', 'error');
    return;
  }
  const email = $('#authEmail').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showFormErrors($('#authForm'), { email: 'Введите email, на который зарегистрирован аккаунт' });
    $('#authEmail').focus();
    return;
  }
  const { error } = await cloud.client.auth.resetPasswordForEmail(email, { redirectTo: appUrl() });
  if (error) setAuthMessage(describeError(error), 'error');
  else setAuthMessage(`Письмо для сброса пароля отправлено на ${email}.`, 'success');
}

async function askNewPassword() {
  const password = await promptDialog({
    title: 'Новый пароль',
    label: 'Придумайте новый пароль (минимум 6 символов)',
    confirmText: 'Сохранить пароль',
    inputType: 'password',
    maxLength: 72,
    validate: (v) => (v.length >= 6 ? { value: v } : { error: 'Минимум 6 символов' })
  });
  cloud.recovery = false;
  if (password === null) return;
  const { error } = await cloud.client.auth.updateUser({ password });
  if (error) showToast(describeError(error), 'error');
  else showToast('Пароль изменён');
}

function onUserSignedIn(user) {
  const changed = !cloud.user || cloud.user.id !== user.id;
  cloud.user = user;
  hideAuthScreen();
  renderAccount();
  if (changed) {
    cloud.ready = false;
    if (state.data.ownerId && state.data.ownerId !== user.id) clearQueue();
    runSync();
  }
}

function handleAuthEvent(event, session) {
  if (event === 'PASSWORD_RECOVERY') {
    cloud.recovery = true;
    if (session && session.user) onUserSignedIn(session.user);
    askNewPassword();
    return;
  }
  if (session && session.user) {
    onUserSignedIn(session.user);
    return;
  }
  if (event === 'INITIAL_SESSION' || event === 'SIGNED_OUT') {
    cloud.user = null;
    cloud.ready = false;
    setSyncStatus('idle');
    if ($('#authScreen').hidden) showAuthScreen();
  }
}

async function handleSignOut() {
  const pending = queueSize();
  const ok = await confirmDialog({
    title: 'Выйти из аккаунта?',
    message: pending
      ? `Есть неотправленные изменения (${pending}). Если выйти сейчас, они будут потеряны. Сначала подключитесь к интернету и дождитесь синхронизации.`
      : 'Данные останутся в облаке. Копия на этом устройстве будет удалена — после входа она загрузится снова.',
    confirmText: 'Выйти',
    danger: true
  });
  if (!ok) return;
  const { theme, hideAmounts } = state.data.settings;
  const fresh = createDefaultData();
  fresh.settings.theme = theme;
  fresh.settings.hideAmounts = hideAmounts;
  state.data = fresh;
  saveData();
  clearQueue();
  cloud.user = null;
  cloud.ready = false;
  state.ui.history = defaultHistoryFilters();
  ['income', 'expense'].forEach((type) => {
    const form = $(`#${type}Form`);
    renderCategoryChips(form, type, undefined);
    resetTxForm(form);
  });
  renderAll();
  if (cloud.client) {
    try {
      await cloud.client.auth.signOut({ scope: 'local' });
    } catch (err) {
      /* сессия уже недействительна — достаточно локального выхода */
    }
  }
  showAuthScreen('Вы вышли из аккаунта.', 'success');
}

function initCloud() {
  const lib = window.supabase;
  if (!lib || typeof lib.createClient !== 'function') {
    if (state.data.ownerId) {
      cloud.lastError = 'Библиотека Supabase не загрузилась';
      setSyncStatus('offline');
    } else {
      showAuthScreen('Нет подключения к интернету. Подключитесь и обновите страницу, чтобы войти.', 'error');
    }
    return;
  }
  cloud.client = lib.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: AUTH_STORAGE_KEY
    }
  });
  cloud.client.auth.onAuthStateChange((event, session) => {
    /* вызовы Supabase внутри этого обработчика делаем асинхронно, чтобы не было взаимной блокировки */
    setTimeout(() => handleAuthEvent(event, session), 0);
  });
}

/* ---------- 12. Навигация ---------- */

function getPageFromHash() {
  const page = window.location.hash.replace('#', '');
  return Object.prototype.hasOwnProperty.call(PAGES, page) ? page : 'dashboard';
}

function showPage(page) {
  state.ui.page = page;
  $$('.page').forEach((section) => section.classList.toggle('active', section.id === `page-${page}`));
  $$('[data-nav]').forEach((link) => {
    const on = link.dataset.nav === page;
    link.classList.toggle('active', on);
    if (on) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = page === 'dashboard' ? 'MY FINANCE' : `${PAGES[page]} — MY FINANCE`;
  window.scrollTo(0, 0);
  renderHeader();
  renderPage(page);
}

function navigate(page) {
  if (window.location.hash === `#${page}`) showPage(page);
  else window.location.hash = page;
}

function openHistoryFiltered(type) {
  state.ui.history = defaultHistoryFilters();
  state.ui.history.type = type === 'income' || type === 'expense' ? type : 'all';
  navigate('history');
}

function setHistoryType(type) {
  if (!['all', 'income', 'expense'].includes(type)) return;
  state.ui.history.type = type;
  state.ui.history.limit = HISTORY_PAGE_SIZE;
  renderHistory();
}

function resetHistoryFilters() {
  state.ui.history = defaultHistoryFilters();
  $('#historySearch').value = '';
  renderHistory();
}

function setAnalyticsPeriod(period) {
  if (!ANALYTICS_PERIODS.some((p) => p.id === period)) return;
  const a = state.ui.analytics;
  a.period = period;
  if (period === 'custom' && !a.from && !a.to) {
    const month = getPeriodRange('month');
    a.from = month.from;
    a.to = todayKey();
  }
  renderAnalytics();
}

/* ---------- 13. События и запуск ---------- */

function onDocumentClick(event) {
  const closer = event.target.closest('[data-close]');
  if (closer) {
    closeModal(closer.closest('.modal'));
    return;
  }
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const { action } = el.dataset;
  switch (action) {
    case 'quick-add': openTxModal(el.dataset.type, null); break;
    case 'edit-tx': openTxModal(null, el.dataset.id); break;
    case 'delete-tx': handleTxDelete(el.dataset.id); break;
    case 'rename-cat': handleCategoryRename(el.dataset.type, el.dataset.id); break;
    case 'delete-cat': handleCategoryDelete(el.dataset.type, el.dataset.id); break;
    case 'toggle-privacy': togglePrivacy(); break;
    case 'toggle-theme': setTheme(state.data.settings.theme === 'dark' ? 'light' : 'dark'); break;
    case 'set-theme': setTheme(el.dataset.value); break;
    case 'set-currency': setCurrency(el.dataset.value); break;
    case 'dash-range':
      state.ui.dashRange = el.dataset.value;
      renderDashboardChart();
      break;
    case 'history-type': setHistoryType(el.dataset.value); break;
    case 'history-reset': resetHistoryFilters(); break;
    case 'history-more':
      state.ui.history.limit += HISTORY_PAGE_SIZE;
      renderHistory();
      break;
    case 'open-history':
      event.preventDefault();
      openHistoryFiltered(el.dataset.type);
      break;
    case 'analytics-period': setAnalyticsPeriod(el.dataset.value); break;
    case 'modal-type': switchModalType(el.dataset.type); break;
    case 'export-json': exportJSON(); break;
    case 'export-csv': exportCSV(); break;
    case 'import-json': $('#importFile').click(); break;
    case 'clear-data': handleClearData(); break;
    case 'sync-now': handleSyncNow(); break;
    case 'sign-out': handleSignOut(); break;
    case 'auth-toggle': setAuthMode(cloud.authMode === 'signup' ? 'signin' : 'signup'); setAuthMessage(''); break;
    case 'auth-reset': handlePasswordReset(); break;
    default: break;
  }
}

function onDocumentSubmit(event) {
  const form = event.target;
  if (form.classList.contains('tx-form')) {
    event.preventDefault();
    handleTxFormSubmit(form);
  } else if (form.classList.contains('cat-add-form')) {
    event.preventDefault();
    handleCategoryAdd(form);
  } else if (form.id === 'ratesForm') {
    event.preventDefault();
    handleRatesSave(form);
  } else if (form.id === 'authForm') {
    event.preventDefault();
    handleAuthSubmit(form);
  }
}

const debouncedHistorySearch = debounce((value) => {
  state.ui.history.search = value;
  state.ui.history.limit = HISTORY_PAGE_SIZE;
  renderHistory();
}, 180);

function onDocumentInput(event) {
  const target = event.target;
  if (target.classList.contains('input-amount') || target.dataset.numeric === 'true') {
    const cleaned = target.value.replace(/[^\d.,\s]/g, '');
    if (cleaned !== target.value) target.value = cleaned;
  }
  const form = target.form;
  if (form) {
    const field = target.closest('[data-field]');
    if (field) clearFieldError(form, field.dataset.field);
  }
  if (target.id === 'historySearch') debouncedHistorySearch(target.value);
  if (target.id === 'promptInput') {
    $('#promptError').textContent = '';
    target.closest('.field').classList.remove('has-error');
  }
}

function onDocumentChange(event) {
  const target = event.target;
  const h = state.ui.history;
  switch (target.id) {
    case 'historyCategory':
      h.category = target.value;
      h.limit = HISTORY_PAGE_SIZE;
      renderHistory();
      return;
    case 'historyFrom':
      h.from = isValidDateKey(target.value) ? target.value : '';
      h.limit = HISTORY_PAGE_SIZE;
      renderHistory();
      return;
    case 'historyTo':
      h.to = isValidDateKey(target.value) ? target.value : '';
      h.limit = HISTORY_PAGE_SIZE;
      renderHistory();
      return;
    case 'customFrom':
      state.ui.analytics.from = target.value;
      renderAnalytics();
      return;
    case 'customTo':
      state.ui.analytics.to = target.value;
      renderAnalytics();
      return;
    case 'privacySwitch':
      if (target.checked !== isAmountsHidden()) togglePrivacy();
      return;
    case 'importFile': {
      const file = target.files && target.files[0];
      target.value = '';
      importJSONFile(file);
      return;
    }
    default:
      break;
  }
  if (target.name === 'category' && target.form) clearFieldError(target.form, 'category');
}

function onKeydown(event) {
  if (event.key === 'Escape' && openModals.length) {
    event.preventDefault();
    closeModal(openModals[openModals.length - 1]);
  }
}

function checkDayChange() {
  const today = todayKey();
  if (today === state.currentDay) return;
  const previous = state.currentDay;
  state.currentDay = today;
  ['incomeForm', 'expenseForm'].forEach((id) => {
    const form = $(`#${id}`);
    if (form && form.elements.date.value === previous) form.elements.date.value = today;
  });
  renderAll();
}

function onStorageChange(event) {
  if (event.key === QUEUE_KEY) {
    state.queue = loadQueue();
    return;
  }
  if (event.key !== STORAGE_KEY) return;
  state.data = loadData();
  ['income', 'expense'].forEach((type) => {
    const form = $(`#${type}Form`);
    renderCategoryChips(form, type, getSelectedCategory(form));
  });
  renderAll();
}

function bindEvents() {
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('submit', onDocumentSubmit);
  document.addEventListener('input', onDocumentInput);
  document.addEventListener('change', onDocumentChange);
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('hashchange', () => showPage(getPageFromHash()));
  window.addEventListener('storage', onStorageChange);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    checkDayChange();
    if (cloud.user) scheduleSync(100);
  });
  window.addEventListener('online', () => scheduleSync(100));
  window.addEventListener('offline', () => {
    if (cloud.user) setSyncStatus('offline');
  });
  setInterval(checkDayChange, 60000);
  setInterval(() => {
    if (cloud.user && !document.hidden) runSync();
  }, SYNC_INTERVAL);
}

function hasStoredSession() {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) !== null;
  } catch (err) {
    return false;
  }
}

function buildStaticUI() {
  hydrateIcons(document);
  ['income', 'expense'].forEach((type) => {
    const form = $(`#${type}Form`);
    buildTxForm(form, type, type);
    resetTxForm(form);
  });
  $('#analyticsPeriods').innerHTML = ANALYTICS_PERIODS
    .map((p) => `<button type="button" class="chip-btn" data-action="analytics-period" data-value="${p.id}">${p.label}</button>`)
    .join('');
}

function init() {
  const firstRun = !hasStoredData();
  state.data = loadData();
  state.queue = loadQueue();
  state.currentDay = todayKey();
  if (isChartLibReady()) {
    window.Chart.defaults.font.family = FONT_FAMILY;
  }
  applyTheme();
  buildStaticUI();
  if (firstRun) saveData();
  bindEvents();
  setAuthMode('signin');
  if (!hasStoredSession() && !/access_token|type=recovery|code=/.test(window.location.href)) showAuthScreen();
  showPage(getPageFromHash());
  initCloud();
  if (state.loadError) {
    showToast('Сохранённые данные повреждены: их копия сохранена, загружены настройки по умолчанию', 'error');
  } else if (!state.storageOk) {
    showToast('Хранилище браузера недоступно — данные не будут сохраняться', 'error');
  }
}

document.addEventListener('DOMContentLoaded', init);
