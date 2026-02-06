import React, { useState } from 'react';
import Login from './components/Login';
import Signup from './components/Signup';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Expenses from './components/Expenses';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import ToastContainer from './components/ToastContainer';
import { supabase } from './supabase';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSession] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');

  // Ref to track authMode for the session listener to avoid stale closure
  const authModeRef = React.useRef(authMode);
  React.useEffect(() => {
    authModeRef.current = authMode;
  }, [authMode]);

  // Check for session on mount
  React.useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        setIsLoggedIn(true);
        fetchUserProfile(session.user);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);

      // If we are in signup mode, ignore automatic session creation to prevent dashboard flash.
      // The Signup component will handle signing out and redirecting to login.
      if (authModeRef.current === 'signup' && event === 'SIGNED_IN') {
        return;
      }

      if (session) {
        setIsLoggedIn(true);
        fetchUserProfile(session.user);
        if (event === 'SIGNED_IN') {
          addNotification('Logged in successfully!', 'success');
        }
      } else {
        setIsLoggedIn(false);
        setFullName('');
        setEmail('');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (user) => {
    const { data, error } = await supabase
      .from('users')
      .select('username, full_name, email, theme')
      .eq('id', user.id)
      .single();

    if (data) {
      // Apply theme from profile
      if (data.theme) {
        updateSetting('darkMode', data.theme === 'dark');
      }
      // Use full_name from database for all UI displays
      setFullName(data.full_name || 'User');
      setEmail(data.email);
      // Fetch user data after profile is loaded
      fetchUserData(user.id);
    } else {
      // If no profile data, we might be right after signup.
      // We'll let the manual state update from Signup.jsx handle it.
      if (!fullName) {
        setEmail(user.email);
        fetchUserData(user.id);
      }
    }
  };

  // Settings State
  const [settings, setSettings] = useState({
    budgetAlerts: true,
    overspendingNotifs: true,
    currency: 'USD',
    notifAdded: true,
    notifDeleted: true,
    notifReminder: true,
    darkMode: false,
    sidebarCollapsedByDefault: false
  });

  const updateSetting = async (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));

    // Persist Dark Mode to Supabase
    if (key === 'darkMode' && session?.user) {
      const themeValue = value ? 'dark' : 'light';
      const { error } = await supabase
        .from('users')
        .update({ theme: themeValue })
        .eq('id', session.user.id);

      if (error) {
        console.error('Error updating theme:', error.message);
      }
    }
  };

  // Apply themes/dark mode
  React.useEffect(() => {
    if (settings.darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [settings.darkMode]);

  // Notification State
  const [notifications, setNotifications] = useState([]); // For Toasts
  const [inboxNotifications, setInboxNotifications] = useState([]); // For Bell Panel
  const [sentAlerts, setSentAlerts] = useState({}); // Tracking which budget alerts were sent

  const addNotification = (message, type = 'info') => {
    // Only show toast if enabled in settings (for specific types)
    if (message.includes('added') && !settings.notifAdded) return;
    if (message.includes('deleted') && !settings.notifDeleted) return;

    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
  };

  const addInboxNotification = (title, message, type = 'info') => {
    const id = Date.now();
    setInboxNotifications(prev => [
      { id, title, message, time: 'Just now', isRead: false, type },
      ...prev
    ]);
  };

  const markInboxAsRead = (id) => {
    setInboxNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const clearInbox = () => {
    setInboxNotifications([]);
  };

  const dismissInboxItem = (id) => {
    setInboxNotifications(prev => prev.filter(n => n.id !== id));
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Centralized Data State
  const [expenses, setExpenses] = useState([]);

  // Centralized Budget State (Now an array for better filtering)
  const [budgets, setBudgets] = useState([]);
  const [userSetMonths, setUserSetMonths] = useState([]);

  const fetchUserData = async (userId) => {
    // 1. Fetch Expenses
    const { data: expensesData, error: expensesError } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (!expensesError) {
      const mappedExpenses = (expensesData || []).map(e => ({
        ...e,
        name: e.title || e.name
      }));
      setExpenses(mappedExpenses);

      // If new user (0 expenses), initialize with dummy data
      if (mappedExpenses.length === 0) {
        // Only initialize if we haven't checked for budgets yet or if budgets are also empty
        const { count } = await supabase.from('budgets').select('*', { count: 'exact', head: true }).eq('user_id', userId);
        if (count === 0) {
          initializeUserDummyData(userId);
          return; // initialize will refresh data
        }
      }
    }

    // 2. Fetch Budgets
    const { data: budgetsData, error: budgetsError } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId);

    if (!budgetsError && budgetsData) {
      setBudgets(budgetsData || []);

      const setMonths = [];
      budgetsData.forEach(b => {
        const monthLabel = new Date(b.year, b.month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        if (!setMonths.includes(monthLabel)) setMonths.push(monthLabel);
      });
      setUserSetMonths(setMonths);
    }

    // 3. Fetch Notifications
    const { data: notifsData, error: notifsError } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!notifsError) setInboxNotifications(notifsData || []);
  };

  const initializeUserDummyData = async (userId) => {
    const dummyExpenses = [
      { user_id: userId, title: 'Weekly Groceries', category: 'Food', amount: 82.50, date: new Date().toISOString().split('T')[0] },
      { user_id: userId, title: 'Netflix', category: 'Entertainment', amount: 15.99, date: new Date().toISOString().split('T')[0] },
      { user_id: userId, title: 'Gym Membership', category: 'Health', amount: 50.00, date: new Date().toISOString().split('T')[0] },
    ];

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    await supabase.from('expenses').insert(dummyExpenses);
    await supabase.from('budgets').upsert({
      user_id: userId,
      month: currentMonth,
      year: currentYear,
      total_budget: 2000
    });

    // Refresh data for the user
    fetchUserData(userId);
  };

  const handleSaveBudget = async (month, year, amount, category = null) => {
    if (!session?.user) {
      addNotification('Please log in to save budgets', 'error');
      return;
    }

    // Use a clean onConflict string (no spaces) for better PostgREST compatibility
    const { data: upsertedRows, error } = await supabase
      .from('budgets')
      .upsert({
        user_id: session.user.id,
        month,
        year,
        category: category,
        total_budget: amount
      }, { onConflict: 'user_id,month,year,category' })
      .select();

    if (error) {
      addNotification('Failed to save budget in database', 'error');
      console.error('Supabase Budget Error:', error);
      return;
    }

    const upsertedData = upsertedRows?.[0];
    if (!upsertedData) {
      addNotification('Failed to retrieve updated budget data', 'error');
      return;
    }

    // Update local state immediately
    setBudgets(prev => {
      // Filter out ANY previous budget for the same slot (including NULL categories)
      const otherBudgets = prev.filter(b =>
        !(b.month === month && b.year === year && b.category === category)
      );
      return [...otherBudgets, upsertedData];
    });

    const monthLabel = new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!userSetMonths.includes(monthLabel)) {
      setUserSetMonths(prev => [...prev, monthLabel]);
    }

    addNotification(`${category ? category + ' ' : ''}Budget for ${monthLabel} updated`, 'success');
  };

  // Dynamic Budget Alerts Logic
  React.useEffect(() => {
    const now = new Date();
    const currentMonthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const budget = budgets.find(b => {
      const m = now.getMonth() + 1;
      const y = now.getFullYear();
      return b.month === m && b.year === y && b.category === null;
    })?.total_budget;

    if (!budget || budget <= 0) return;

    const spent = expenses
      .filter(e => e.date.startsWith(currentMonthPrefix))
      .reduce((sum, e) => sum + e.amount, 0);

    const usagePercent = (spent / budget) * 100;
    const alertKey = `${currentMonthLabel}_${budget}_${Math.floor(usagePercent / 5)}`; // Unique key for alert combination

    if (usagePercent >= 100 && !sentAlerts[`${currentMonthLabel}_100`]) {
      addInboxNotification('Budget Exceeded!', `You have spent ${usagePercent.toFixed(0)}% of your ${currentMonthLabel} budget.`, 'alert');
      setSentAlerts(prev => ({ ...prev, [`${currentMonthLabel}_100`]: true, [`${currentMonthLabel}_80`]: true }));
    } else if (usagePercent >= 80 && !sentAlerts[`${currentMonthLabel}_80`]) {
      addInboxNotification('Budget Warning', `You've used ${usagePercent.toFixed(0)}% of your ${currentMonthLabel} budget.`, 'reminder');
      setSentAlerts(prev => ({ ...prev, [`${currentMonthLabel}_80`]: true }));
    }

    // New Month Notification
    const lastNotifiedMonth = localStorage.getItem('last_month_notified');
    if (lastNotifiedMonth !== currentMonthPrefix) {
      addInboxNotification('New Month Started', `Welcome to ${currentMonthLabel}. Don't forget to review your goals!`, 'info');
      localStorage.setItem('last_month_notified', currentMonthPrefix);
    }

    // No Budget Set Warning (for current month)
    if (!budget && expenses.some(e => e.date.startsWith(currentMonthPrefix))) {
      if (!sentAlerts[`${currentMonthLabel}_no_budget`]) {
        addInboxNotification('Missing Budget', `You're tracking expenses for ${currentMonthLabel} but haven't set a budget yet.`, 'warning');
        setSentAlerts(prev => ({ ...prev, [`${currentMonthLabel}_no_budget`]: true }));
      }
    }
  }, [expenses, budgets, sentAlerts]);



  const handleUpdateProfile = (name, userEmail) => {
    setFullName(name);
    setEmail(userEmail);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    updateSetting('darkMode', false); // Revert to light mode on logout
    setActiveTab('dashboard');
    setInboxNotifications([]); // Clear on logout
    setSentAlerts({}); // Clear on logout
    addNotification('Logged out successfully', 'info');
  };

  const addExpense = async (newExpense) => {
    try {
      // Always get user from getUser() to ensure RLS session is fresh
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        addNotification('Session expired. Please log in again.', 'error');
        return;
      }

      // Explicitly construct insert object to match DB schema exactly
      // 'type' and 'notes' are excluded as they don't exist in the DB table
      const insertData = {
        user_id: user.id,
        title: newExpense.name || newExpense.title,
        category: newExpense.category,
        amount: parseFloat(newExpense.amount),
        date: newExpense.date
      };

      const { data, error } = await supabase
        .from('expenses')
        .insert([insertData])
        .select()
        .single();

      if (error) {
        console.error('Supabase Error:', error.message, error.details);
        addNotification(`Error adding expense: ${error.message}`, 'error');
        return;
      }

      setExpenses(prev => [{ ...data, name: data.title }, ...prev]);
      addNotification('Expense added successfully', 'success');
      addInboxNotification('Expense Added', `Added: ${newExpense.category} – $${newExpense.amount}`, 'success');

      // Persistence for notifications table
      await supabase.from('notifications').insert([{
        user_id: user.id,
        type: 'success',
        message: `Added: ${newExpense.category} – $${newExpense.amount}`
      }]);
    } catch (err) {
      console.error('Unexpected error:', err);
      addNotification('An unexpected error occurred', 'error');
    }
  };

  const updateExpense = async (id, updatedData) => {
    if (!session?.user) return;

    const { data, error } = await supabase
      .from('expenses')
      .update({
        title: updatedData.name || updatedData.title,
        category: updatedData.category,
        amount: parseFloat(updatedData.amount),
        date: updatedData.date
      })
      .eq('id', id)
      .eq('user_id', session.user.id)
      .select()
      .single();

    if (error) {
      addNotification('Error updating expense', 'error');
      console.error(error);
      return;
    }

    setExpenses(prev => prev.map(e => (e.id === id ? { ...data, name: data.title } : e)));
    addNotification('Expense updated successfully', 'success');
  };

  const deleteExpense = async (id) => {
    if (!session?.user) return;

    const expenseToDelete = expenses.find(e => e.id === id);
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)
      .eq('user_id', session.user.id);

    if (error) {
      addNotification('Error deleting expense', 'error');
      console.error(error);
      return;
    }

    setExpenses(prev => prev.filter(expense => expense.id !== id));
    addNotification('Expense deleted successfully', 'success');
    if (expenseToDelete) {
      addInboxNotification('Expense Deleted', `Removed: ${expenseToDelete.category} – $${expenseToDelete.amount}`, 'info');

      await supabase.from('notifications').insert([{
        user_id: session.user.id,
        type: 'info',
        message: `Removed: ${expenseToDelete.category} – $${expenseToDelete.amount}`
      }]);
    }
  };

  const deleteMonthlyExpenses = async (monthPrefix) => {
    if (!session?.user) return;

    const [year, month] = monthPrefix.split('-').map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    const startDate = `${monthPrefix}-01`;
    const endDate = `${monthPrefix}-${String(lastDay).padStart(2, '0')}`;

    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('user_id', session.user.id)
      .gte('date', startDate)
      .lte('date', endDate);

    if (error) {
      addNotification('Error clearing month expenses', 'error');
      console.error(error);
      return;
    }

    setExpenses(prev => prev.filter(e => !e.date.startsWith(monthPrefix)));
    const monthLabel = new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    addNotification(`All expenses for ${monthLabel} have been deleted`, 'success');
  };

  if (!isLoggedIn) {
    return (
      <>
        {authMode === 'login' ? (
          <Login
            onToggleSignup={() => setAuthMode('signup')}
            addNotification={addNotification}
          />
        ) : (
          <Signup
            onToggleLogin={() => setAuthMode('login')}
            addNotification={addNotification}
          />
        )}
        <ToastContainer toasts={notifications} removeToast={removeNotification} />
      </>
    );
  }

  return (
    <>
      <Layout
        fullName={fullName}
        email={email}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarCollapsedByDefault={settings.sidebarCollapsedByDefault}
        onLogout={handleLogout}
        inboxNotifications={inboxNotifications}
        markInboxAsRead={markInboxAsRead}
        clearInbox={clearInbox}
        dismissInboxItem={dismissInboxItem}
      >
        {activeTab === 'dashboard' && (
          <Dashboard
            expenses={expenses}
            onAddExpense={addExpense}
            onDeleteExpense={deleteExpense}
            onDeleteMonthlyExpenses={deleteMonthlyExpenses}
            addNotification={addNotification}
            currency={settings.currency}
            budgets={budgets}
            userSetMonths={userSetMonths}
            onSaveBudget={handleSaveBudget}
          />
        )}
        {activeTab === 'expenses' && (
          <Expenses
            expenses={expenses}
            onAddExpense={addExpense}
            onUpdateExpense={updateExpense}
            onDeleteExpense={deleteExpense}
            addNotification={addNotification}
          />
        )}
        {activeTab === 'analytics' && (
          <Analytics
            expenses={expenses}
          />
        )}
        {activeTab === 'settings' && (
          <Settings
            fullName={fullName}
            email={email}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
            addNotification={addNotification}
            settings={settings}
            updateSetting={updateSetting}
          />
        )}
      </Layout>
      <ToastContainer toasts={notifications} removeToast={removeNotification} />
    </>
  );
}

export default App;
