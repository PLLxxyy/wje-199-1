import React, { useState, useCallback } from 'react';
import { useExpenses } from './hooks/useExpenses';
import { TabBar } from './components/TabBar';
import { AddExpenseModal } from './components/AddExpenseModal';
import { HomePage } from './pages/HomePage';
import { StatsPage } from './pages/StatsPage';
import { YearlyPage } from './pages/YearlyPage';
import { SettingsPage } from './pages/SettingsPage';
import { Expense } from './types/Expense';

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;

const App: React.FC = () => {
  const {
    data, add, remove, update, setRoommates, clearAll,
    getMonthExpenses, getMonthTotal, getCategoryTotal,
    getYearTotal, getMonthlyTotals,
  } = useExpenses();

  const [tab, setTab] = useState('home');
  const [viewYear, setViewYear] = useState(CURRENT_YEAR);
  const [viewMonth, setViewMonth] = useState(CURRENT_MONTH);
  const [yearlyYear, setYearlyYear] = useState(CURRENT_YEAR);
  const [showAdd, setShowAdd] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handlePrevMonth = useCallback(() => {
    setViewMonth(prev => {
      if (prev <= 1) {
        setViewYear(y => y - 1);
        return 12;
      }
      return prev - 1;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setViewMonth(prev => {
      if (prev >= 12) {
        setViewYear(y => y + 1);
        return 1;
      }
      return prev + 1;
    });
  }, []);

  const handlePrevYear = useCallback(() => setYearlyYear(y => y - 1), []);
  const handleNextYear = useCallback(() => setYearlyYear(y => y + 1), []);

  const handleEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setShowAdd(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowAdd(false);
    setEditingExpense(null);
  }, []);

  const handleSubmit = useCallback((category: string, amount: number, note: string, date: string) => {
    if (editingExpense) {
      update(editingExpense.id, category, amount, note, date);
    } else {
      add(category, amount, note, date);
    }
  }, [editingExpense, update, add]);

  const monthTotal = getMonthTotal(viewYear, viewMonth);
  const categoryTotals = getCategoryTotal(viewYear, viewMonth);
  const monthExpenses = getMonthExpenses(viewYear, viewMonth);
  const yearTotal = getYearTotal(yearlyYear);
  const monthlyTotals = getMonthlyTotals(yearlyYear);

  const headerTitle = () => {
    switch (tab) {
      case 'home': return '租房记账本';
      case 'stats': return '月度统计';
      case 'yearly': return '年度总览';
      case 'settings': return '设置';
      default: return '租房记账本';
    }
  };

  return (
    <div className="app">
      <div className="header">
        <span>{headerTitle()}</span>
        {tab === 'home' && (
          <button className="header-action" onClick={() => { setEditingExpense(null); setShowAdd(true); }}>+</button>
        )}
      </div>

      {tab === 'home' && (
          <HomePage
            year={viewYear}
            month={viewMonth}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            monthTotal={monthTotal}
            categoryTotals={categoryTotals}
            expenses={monthExpenses}
            roommates={data.roommates}
            onAddClick={() => { setEditingExpense(null); setShowAdd(true); }}
            onDelete={remove}
            onEdit={handleEdit}
          />
        )}

      {tab === 'stats' && (
        <StatsPage
          year={viewYear}
          month={viewMonth}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          monthTotal={monthTotal}
          categoryTotals={categoryTotals}
          roommates={data.roommates}
        />
      )}

      {tab === 'yearly' && (
        <YearlyPage
          year={yearlyYear}
          onPrevYear={handlePrevYear}
          onNextYear={handleNextYear}
          yearTotal={yearTotal}
          monthlyTotals={monthlyTotals}
        />
      )}

      {tab === 'settings' && (
        <SettingsPage
          roommates={data.roommates}
          onSetRoommates={setRoommates}
          onClearAll={clearAll}
        />
      )}

      <TabBar active={tab} onChange={setTab} />

      {showAdd && (
        <AddExpenseModal
          onSubmit={handleSubmit}
          onClose={handleCloseModal}
          editingExpense={editingExpense}
        />
      )}
    </div>
  );
};

export default App;
