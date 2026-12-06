import React, { useEffect, useMemo, useState } from 'react';
import {
  Wallet, Plus, Search, LayoutDashboard, ReceiptText, ChartNoAxesColumn,
  Pencil, Trash2, X, CalendarDays, ArrowDownRight, TrendingUp, Tag,
  ChevronDown, CircleAlert, Check
} from 'lucide-react';
import { CATEGORIES, formatMoney, readExpenses, saveExpenses, validateExpense } from './utils';

const today = () => new Date().toISOString().slice(0, 10);
const initialForm = () => ({ title: '', amount: '', category: 'Еда', date: today() });
const categoryColors = {
  'Еда': '#f5a45d', 'Транспорт': '#71a7f7', 'Покупки': '#c49af5',
  'Развлечения': '#ef83a7', 'Здоровье': '#62c9a5', 'Учёба': '#e7cb68',
  'Дом': '#79c7d8', 'Другое': '#a5aab8'
};

export default function App() {
  const [expenses, setExpenses] = useState(() => readExpenses());
  const [activeTab, setActiveTab] = useState('overview');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Все категории');
  const [periodFilter, setPeriodFilter] = useState('Все время');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [storageWarning, setStorageWarning] = useState(false);

  useEffect(() => {
    setStorageWarning(!saveExpenses(expenses));
  }, [expenses]);

  const sorted = useMemo(() => [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)), [expenses]);
  const filtered = useMemo(() => sorted.filter(item => {
    const matchesQuery = `${item.title} ${item.category}`.toLowerCase().includes(query.toLowerCase().trim());
    const matchesCategory = categoryFilter === 'Все категории' || item.category === categoryFilter;
    const d = new Date(`${item.date}T00:00:00`);
    const now = new Date();
    const matchesPeriod = periodFilter === 'Все время' ||
      (periodFilter === 'Этот месяц' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) ||
      (periodFilter === 'Этот год' && d.getFullYear() === now.getFullYear());
    return matchesQuery && matchesCategory && matchesPeriod;
  }), [sorted, query, categoryFilter, periodFilter]);

  const total = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const monthTotal = expenses.filter(item => {
    const d = new Date(`${item.date}T00:00:00`), n = new Date();
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
  }).reduce((sum, item) => sum + Number(item.amount), 0);
  const categoryStats = CATEGORIES.map(category => ({
    category, amount: expenses.filter(item => item.category === category).reduce((s, item) => s + Number(item.amount), 0)
  })).filter(item => item.amount > 0).sort((a, b) => b.amount - a.amount);
  const maxCategory = Math.max(1, ...categoryStats.map(item => item.amount));

  function openAdd() {
    setEditingId(null); setForm(initialForm()); setError(''); setModalOpen(true);
  }
  function openEdit(item) {
    setEditingId(item.id);
    setForm({ title: item.title, amount: String(item.amount), category: item.category, date: item.date });
    setError(''); setModalOpen(true);
  }
  function closeModal() { setModalOpen(false); setEditingId(null); setError(''); }
  function submitExpense(e) {
    e.preventDefault();
    const validation = validateExpense(form);
    if (validation) { setError(validation); return; }
    const amount = Number(String(form.amount).replace(',', '.'));
    if (editingId) {
      setExpenses(items => items.map(item => item.id === editingId ? { ...item, ...form, title: form.title.trim(), amount } : item));
    } else {
      setExpenses(items => [{ id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`, ...form, title: form.title.trim(), amount }, ...items]);
    }
    closeModal();
  }
  function deleteExpense(item) {
    if (window.confirm(`Удалить расход «${item.title}»? Это действие нельзя отменить.`)) {
      setExpenses(items => items.filter(entry => entry.id !== item.id));
    }
  }
  const nav = [
    { id: 'overview', label: 'Обзор', icon: LayoutDashboard },
    { id: 'history', label: 'История', icon: ReceiptText },
    { id: 'stats', label: 'Статистика', icon: ChartNoAxesColumn }
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Wallet size={21}/></div><span>expense<span className="brand-light">.tracker</span></span></div>
      <div className="side-label">МЕНЮ</div>
      <nav>{nav.map(({id,label,icon:Icon}) => <button key={id} className={`nav-item ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}><Icon size={18}/>{label}</button>)}</nav>
      <div className="sidebar-bottom"><div className="privacy-icon"><Check size={15}/></div><div><b>Твои данные у тебя</b><span>Хранятся на этом устройстве</span></div></div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="mobile-brand"><div className="brand-mark"><Wallet size={19}/></div><b>expense<span className="brand-light">.tracker</span></b></div>
        <div className="breadcrumb">Личные финансы <span>/</span> {nav.find(n => n.id === activeTab)?.label}</div>
        <button className="top-add" onClick={openAdd}><Plus size={17}/> Добавить расход</button>
      </header>

      <section className="page-heading">
        <div><p className="eyebrow">ТВОИ ФИНАНСЫ</p><h1>{activeTab === 'overview' ? 'Обзор расходов' : activeTab === 'history' ? 'История расходов' : 'Статистика'}</h1><p className="subheading">Следи за расходами и держи всё под контролем.</p></div>
        <button className="primary-btn heading-add" onClick={openAdd}><Plus size={18}/> Новый расход</button>
      </section>

      {storageWarning && <div className="warning"><CircleAlert size={17}/> Не удалось сохранить данные в браузере. Проверь доступное место и настройки хранилища.</div>}

      {activeTab !== 'history' && <section className="summary-grid">
        <div className="summary-card featured"><div className="card-top"><span>Всего расходов</span><div className="stat-icon"><Wallet size={18}/></div></div><div className="big-number">{formatMoney(total)}</div><div className="stat-foot"><span className="dot mint"></span> За всё время</div></div>
        <div className="summary-card"><div className="card-top"><span>В этом месяце</span><div className="stat-icon orange"><CalendarDays size={18}/></div></div><div className="big-number">{formatMoney(monthTotal)}</div><div className="stat-foot muted"><ArrowDownRight size={14}/> Текущий месяц</div></div>
        <div className="summary-card"><div className="card-top"><span>Количество записей</span><div className="stat-icon purple"><ReceiptText size={18}/></div></div><div className="big-number">{expenses.length}</div><div className="stat-foot muted"><Tag size={14}/> Всего операций</div></div>
      </section>}

      {activeTab === 'stats' ? <section className="panel stats-panel">
        <div className="panel-heading"><div><h2>Расходы по категориям</h2><p>Распределение всех сохранённых расходов</p></div></div>
        {categoryStats.length ? <div className="category-chart">{categoryStats.map(item => <div className="chart-row" key={item.category}><div className="chart-label"><span className="legend-dot" style={{background: categoryColors[item.category]}}></span><span>{item.category}</span><b>{formatMoney(item.amount)}</b></div><div className="bar-track"><div className="bar-fill" style={{width: `${item.amount / maxCategory * 100}%`, background: categoryColors[item.category]}}/></div></div>)}</div> : <EmptyState title="Пока нет статистики" text="Добавь первый расход, чтобы увидеть распределение по категориям." onAdd={openAdd}/>}
      </section> : <section className="panel">
        <div className="panel-heading">
          <div><h2>{activeTab === 'overview' ? 'Последние расходы' : 'Все расходы'}</h2><p>{activeTab === 'overview' ? 'Недавно добавленные операции' : `${filtered.length} записей найдено`}</p></div>
          {activeTab === 'overview' && <button className="text-btn" onClick={() => setActiveTab('history')}>Вся история <span>→</span></button>}
        </div>
        {activeTab === 'history' && <div className="filters">
          <div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Поиск по названию или категории..."/></div>
          <div className="select-wrap"><select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option>Все категории</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select><ChevronDown size={15}/></div>
          <div className="select-wrap"><select value={periodFilter} onChange={e => setPeriodFilter(e.target.value)}><option>Все время</option><option>Этот месяц</option><option>Этот год</option></select><ChevronDown size={15}/></div>
        </div>}
        <ExpenseList items={activeTab === 'overview' ? sorted.slice(0, 5) : filtered} onEdit={openEdit} onDelete={deleteExpense} onAdd={openAdd}/>
      </section>}

      {activeTab === 'overview' && <section className="panel bottom-panel"><div className="panel-heading"><div><h2>По категориям</h2><p>На что уходят деньги</p></div><button className="text-btn" onClick={() => setActiveTab('stats')}>Подробнее <span>→</span></button></div>
        {categoryStats.length ? <div className="mini-categories">{categoryStats.slice(0, 4).map(item => <div className="mini-category" key={item.category}><span className="legend-dot" style={{background: categoryColors[item.category]}}></span><span>{item.category}</span><b>{formatMoney(item.amount)}</b></div>)}</div> : <p className="empty-inline">Категории появятся после добавления расходов.</p>}
      </section>}
    </main>

    {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal(); }}>
      <form className="modal" onSubmit={submitExpense}>
        <div className="modal-head"><div><p className="eyebrow">{editingId ? 'ИЗМЕНЕНИЕ ЗАПИСИ' : 'НОВАЯ ЗАПИСЬ'}</p><h2>{editingId ? 'Редактировать расход' : 'Добавить расход'}</h2></div><button type="button" className="icon-btn" onClick={closeModal} aria-label="Закрыть"><X size={19}/></button></div>
        <label>Название расхода<input autoFocus maxLength="70" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Например, продукты"/></label>
        <label>Сумма<input inputMode="decimal" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="0,00"/></label>
        <div className="form-row"><label>Категория<select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label><label>Дата<input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})}/></label></div>
        {error && <div className="form-error"><CircleAlert size={15}/>{error}</div>}
        <div className="modal-actions"><button type="button" className="secondary-btn" onClick={closeModal}>Отмена</button><button className="primary-btn" type="submit"><Check size={17}/>{editingId ? 'Сохранить' : 'Добавить расход'}</button></div>
      </form>
    </div>}
  </div>;
}

function ExpenseList({ items, onEdit, onDelete, onAdd }) {
  if (!items.length) return <EmptyState title="Расходов пока нет" text="Добавь первую запись — она появится здесь." onAdd={onAdd}/>;
  return <div className="expense-list">{items.map(item => <div className="expense-row" key={item.id}>
    <div className="expense-category-icon" style={{background: `${categoryColors[item.category] || '#a5aab8'}20`, color: categoryColors[item.category] || '#a5aab8'}}><Tag size={18}/></div>
    <div className="expense-info"><b>{item.title}</b><span>{item.category} <i>·</i> {new Date(`${item.date}T00:00:00`).toLocaleDateString('ru-RU')}</span></div>
    <div className="expense-amount">−{formatMoney(Number(item.amount))}</div>
    <div className="row-actions"><button className="icon-btn" aria-label={`Изменить ${item.title}`} onClick={() => onEdit(item)}><Pencil size={16}/></button><button className="icon-btn danger-hover" aria-label={`Удалить ${item.title}`} onClick={() => onDelete(item)}><Trash2 size={16}/></button></div>
  </div>)}</div>;
}

function EmptyState({ title, text, onAdd }) {
  return <div className="empty-state"><div className="empty-icon"><ReceiptText size={24}/></div><h3>{title}</h3><p>{text}</p><button className="secondary-btn" onClick={onAdd}><Plus size={16}/> Добавить расход</button></div>;
}
