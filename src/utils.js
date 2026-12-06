export const CATEGORIES = ['Еда', 'Транспорт', 'Покупки', 'Развлечения', 'Здоровье', 'Учёба', 'Дом', 'Другое'];

export function readExpenses(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem('expense-tracker-items');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(item =>
      item && typeof item.id === 'string' && typeof item.title === 'string' &&
      Number.isFinite(Number(item.amount)) && Number(item.amount) > 0 &&
      typeof item.category === 'string' && typeof item.date === 'string'
    ) : [];
  } catch {
    return [];
  }
}

export function saveExpenses(items, storage = globalThis.localStorage) {
  try {
    storage.setItem('expense-tracker-items', JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function validateExpense({ title, amount, category, date }) {
  if (!String(title || '').trim()) return 'Укажи название расхода.';
  const numericAmount = Number(String(amount).replace(',', '.'));
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) return 'Сумма должна быть больше нуля.';
  if (!category) return 'Выбери категорию.';
  if (!date || Number.isNaN(Date.parse(date))) return 'Укажи корректную дату.';
  return '';
}

export function formatMoney(value) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', maximumFractionDigits: 2
  }).format(value);
}
