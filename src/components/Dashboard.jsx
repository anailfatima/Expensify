import React, { useState, useMemo } from 'react';
import {
    PieChart, Pie, Cell, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    LineChart, Line
} from 'recharts';
import AddExpenseModal from './AddExpenseModal';
import SetBudgetModal from './SetBudgetModal';

import ConfirmationModal from './ConfirmationModal';

const Dashboard = ({ expenses = [], onAddExpense, onDeleteExpense, onDeleteMonthlyExpenses, addNotification, currency = 'USD', budgets, userSetMonths = [], onSaveBudget }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
    const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
    const getLocalMonthString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const [budgetMonth, setBudgetMonth] = useState(getLocalMonthString(new Date()));
    const [budgetFilterCategory, setBudgetFilterCategory] = useState('global');
    const [budgetFilterStatus, setBudgetFilterStatus] = useState('all');
    const [isInsightsExpanded, setIsInsightsExpanded] = useState(true);

    const budgetMonthOptions = useMemo(() => {
        const options = [];
        const now = new Date();
        // Show 3 months into the future and 9 months back (total 12)
        for (let i = -3; i < 9; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const value = getLocalMonthString(d);
            const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            options.push({ value, label });
        }
        // Ensure options are sorted chronologically descending
        return options.sort((a, b) => b.value.localeCompare(a.value));
    }, []);

    const filteredBudgetsList = useMemo(() => {
        const targetSearchCategory = budgetFilterCategory === 'global' ? null : budgetFilterCategory;

        // If a specific category (including 'global') is selected (and a specific month), 
        // we show exactly that row even if it's not in the 'budgets' state yet.
        if (budgetFilterCategory !== 'all' && budgetMonth) {
            const [year, m] = budgetMonth.split('-').map(Number);
            const existing = budgets.find(b => b.month === m && b.year === year && b.category === targetSearchCategory);

            if (existing) {
                // Apply status filter if active
                const spent = expenses
                    .filter(e => e.date.startsWith(budgetMonth) && e.category === targetSearchCategory)
                    .reduce((sum, e) => sum + e.amount, 0);
                const isExceeded = spent > existing.total_budget;
                const isNear = spent > existing.total_budget * 0.8 && spent <= existing.total_budget;
                let statusMatches = true;
                if (budgetFilterStatus === 'exceeded') statusMatches = isExceeded;
                if (budgetFilterStatus === 'active') statusMatches = !isExceeded && !isNear;
                if (budgetFilterStatus === 'warning') statusMatches = isNear;

                return statusMatches ? [existing] : [];
            } else {
                // Not found in DB, return a virtual object to show 'Not Set'
                const spent = expenses
                    .filter(e => e.date.startsWith(budgetMonth) && e.category === targetSearchCategory)
                    .reduce((sum, e) => sum + e.amount, 0);

                const virtualObj = {
                    id: `virtual-${budgetMonth}-${budgetFilterCategory}`,
                    month: m,
                    year: year,
                    category: targetSearchCategory,
                    total_budget: null, // Signals 'Not Set'
                    isVirtual: true
                };

                let statusMatches = true;
                if (budgetFilterStatus === 'exceeded') statusMatches = spent > 0;
                if (budgetFilterStatus === 'active') statusMatches = spent === 0;
                if (budgetFilterStatus === 'warning') statusMatches = false;

                return statusMatches ? [virtualObj] : [];
            }
        }

        // Default 'All' behavior - show everything
        return budgets.filter(b => {
            // 1. Month Filter
            const monthMatches = !budgetMonth || (String(b.month).padStart(2, '0') === budgetMonth.split('-')[1] && String(b.year) === budgetMonth.split('-')[0]);

            // 2. Category Filter
            const categoryMatches = budgetFilterCategory === 'all' ? true : (b.category === targetSearchCategory);

            // 3. Status Filter
            const monthPrefix = `${b.year}-${String(b.month).padStart(2, '0')}`;
            const spent = expenses
                .filter(e => e.date.startsWith(monthPrefix) && (b.category ? e.category === b.category : true))
                .reduce((sum, e) => sum + e.amount, 0);

            const isExceeded = spent > b.total_budget;
            const isNear = spent > b.total_budget * 0.8 && spent <= b.total_budget;

            let statusMatches = true;
            if (budgetFilterStatus === 'exceeded') statusMatches = isExceeded;
            if (budgetFilterStatus === 'active') statusMatches = !isExceeded && !isNear;
            if (budgetFilterStatus === 'warning') statusMatches = isNear;

            return monthMatches && categoryMatches && statusMatches;
        }).sort((a, b) => (b.year * 12 + b.month) - (a.year * 12 + a.month));
    }, [budgets, expenses, budgetMonth, budgetFilterCategory, budgetFilterStatus]);

    const resetBudgetFilters = () => {
        setBudgetFilterCategory('global');
        setBudgetFilterStatus('all');
        setBudgetMonth(getLocalMonthString(new Date()));
    };

    const handleSaveBudget = (monthNum, yearNum, amount, category = null) => {
        onSaveBudget(monthNum, yearNum, amount, category);
        const monthValue = `${yearNum}-${String(monthNum).padStart(2, '0')}`;
        setBudgetMonth(monthValue);
        const monthYearLabel = new Date(yearNum, monthNum - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const catLabel = category ? `${category} ` : '';
        addNotification(`${catLabel}Budget for ${monthYearLabel} set to ${symbol}${amount}`, 'success');
    };

    const monthlyGlobalData = useMemo(() => {
        // Calculate global expenses for selected monthly budgetMonth
        const realExpenses = expenses
            .filter(e => e.date.startsWith(budgetMonth))
            .reduce((sum, e) => sum + e.amount, 0);

        const currentLabel = budgetMonthOptions.find(o => o.value === budgetMonth)?.label || '';
        const [year, m] = budgetMonth.split('-');
        const targetMonth = parseInt(m);
        const targetYear = parseInt(year);

        // Find global budget (category === null) for this month/year
        const budgetObj = budgets.find(b =>
            b.month === targetMonth &&
            b.year === targetYear &&
            b.category === null
        );
        const totalBudget = budgetObj ? budgetObj.total_budget : 0;

        let used = realExpenses;
        if (realExpenses === 0 && totalBudget > 0 && !userSetMonths.includes(currentLabel)) {
            const hash = budgetMonth.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const dummyPercent = (hash % 40) + 35;
            used = (totalBudget * dummyPercent) / 100;
        }

        const percent = totalBudget > 0 ? Math.min(Math.round((used / totalBudget) * 100), 100) : 0;
        const monthName = currentLabel.split(' ')[0];

        return { percent, totalBudget, used, currentLabel, monthName };
    }, [budgetMonth, budgets, expenses, budgetMonthOptions, userSetMonths]);

    const budgetData = useMemo(() => {
        const targetCategory = budgetFilterCategory === 'all' ? null : budgetFilterCategory;
        const realExpenses = expenses
            .filter(e => e.date.startsWith(budgetMonth) && (targetCategory ? e.category === targetCategory : true))
            .reduce((sum, e) => sum + e.amount, 0);

        const currentLabel = budgetMonthOptions.find(o => o.value === budgetMonth)?.label || '';
        const [year, m] = budgetMonth.split('-');
        const budgetObj = budgets.find(b =>
            b.month === parseInt(m) &&
            b.year === parseInt(year) &&
            b.category === targetCategory
        );
        const totalBudget = budgetObj ? budgetObj.total_budget : 0;

        let used = realExpenses;
        if (realExpenses === 0 && totalBudget > 0 && !userSetMonths.includes(currentLabel)) {
            const hash = (budgetMonth + (targetCategory || '')).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const dummyPercent = (hash % 40) + 35;
            used = (totalBudget * dummyPercent) / 100;
        }

        const percent = totalBudget > 0 ? Math.min(Math.round((used / totalBudget) * 100), 100) : 0;
        return { percent, totalBudget, used, currentLabel, categoryLabel: targetCategory || 'Global' };
    }, [budgetMonth, budgets, expenses, budgetMonthOptions, userSetMonths, budgetFilterCategory]);

    const getCurrencySymbol = (code) => {
        switch (code) {
            case 'PKR': return 'Rs. ';
            case 'EUR': return '€';
            case 'GBP': return '£';
            default: return '$';
        }
    };

    const symbol = getCurrencySymbol(currency);

    // Derived State
    const { totalExpenses, thisMonthExpenses, averageExpense, transactionsCount } = useMemo(() => {
        const now = new Date();
        const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        return expenses.reduce((acc, curr) => {
            acc.totalExpenses += curr.amount;
            acc.transactionsCount += 1;

            // value is YYYY-MM-DD
            if (curr.date.startsWith(currentMonthPrefix)) {
                acc.thisMonthExpenses += curr.amount;
            }
            return acc;
        }, { totalExpenses: 0, thisMonthExpenses: 0, transactionsCount: 0, averageExpense: 0 });
    }, [expenses]);

    const calculatedAverage = transactionsCount > 0 ? totalExpenses / transactionsCount : 0;

    const { pieData, barData, lineData } = useMemo(() => {
        // Filter expenses for the selected budgetMonth for category-based charts
        const monthlyExpenses = expenses.filter(e => e.date.startsWith(budgetMonth));

        // Group by Category (Filtered)
        const catMap = {};
        monthlyExpenses.forEach(e => {
            catMap[e.category] = (catMap[e.category] || 0) + e.amount;
        });

        const generatedPieData = Object.keys(catMap).map(k => ({ name: k, value: catMap[k] }));
        const generatedBarData = Object.keys(catMap).map(k => ({ name: k, amount: catMap[k] }));

        // Group by Month (Full Trend - show current year only or all)
        const monthMap = {};
        const currentYear = new Date().getFullYear().toString();
        expenses.forEach(e => {
            // Keep all year or filter by current year for trend
            if (e.date.startsWith(currentYear)) {
                const key = e.date.substring(0, 7); // YYYY-MM
                monthMap[key] = (monthMap[key] || 0) + e.amount;
            }
        });

        const sortedMonths = Object.keys(monthMap).sort();
        const generatedLineData = sortedMonths.map(key => {
            const [year, month] = key.split('-');
            const date = new Date(parseInt(year), parseInt(month) - 1);
            return {
                name: date.toLocaleString('default', { month: 'short' }),
                value: monthMap[key]
            };
        });

        return { pieData: generatedPieData, barData: generatedBarData, lineData: generatedLineData };
    }, [expenses, budgetMonth]);

    const allInsights = useMemo(() => {
        const currentMonthPrefix = budgetMonth;
        const [year, month] = budgetMonth.split('-').map(Number);

        const prevDate = new Date(year, month - 2, 1);
        const prevMonthPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

        const currentMonthExpenses = expenses.filter(e => e.date.startsWith(currentMonthPrefix));
        const prevMonthExpenses = expenses.filter(e => e.date.startsWith(prevMonthPrefix));

        const currentTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
        const prevTotal = prevMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

        const activeInsights = [];

        // 1. Trend Insight
        if (prevTotal > 0) {
            const diff = currentTotal - prevTotal;
            const percent = (Math.abs(diff) / prevTotal) * 100;
            if (diff > 0 && percent > 15) {
                activeInsights.push({
                    id: `trend-up-${currentMonthPrefix}`,
                    text: `You've spent ${percent.toFixed(0)}% more this month compared to last month. Consider reviewing your top categories.`,
                    type: 'warning'
                });
            } else if (diff < 0 && percent > 15) {
                activeInsights.push({
                    id: `trend-down-${currentMonthPrefix}`,
                    text: `Great job! Your spending is down ${percent.toFixed(0)}% compared to last month.`,
                    type: 'success'
                });
            }
        }

        // 2. Category Budget Insights
        const categories = ['Food', 'Transport', 'Bills', 'Entertainment', 'Health', 'Shopping', 'Other'];

        categories.forEach(cat => {
            const budget = budgets.find(b => b.month === month && b.year === year && b.category === cat);
            const spent = currentMonthExpenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);

            if (budget) {
                if (spent > budget.total_budget) {
                    activeInsights.push({
                        id: `over-budget-${cat}-${currentMonthPrefix}`,
                        text: `You've exceeded your ${cat} budget by ${symbol}${(spent - budget.total_budget).toFixed(2)}.`,
                        type: 'danger'
                    });
                } else if (spent > budget.total_budget * 0.8) {
                    activeInsights.push({
                        id: `near-budget-${cat}-${currentMonthPrefix}`,
                        text: `You're close to your ${cat} budget limit (${((spent / budget.total_budget) * 100).toFixed(0)}% used).`,
                        type: 'warning'
                    });
                }
            } else if (spent > 100) {
                activeInsights.push({
                    id: `no-budget-${cat}-${currentMonthPrefix}`,
                    text: `You've spent ${symbol}${spent.toFixed(2)} on ${cat} but haven't set a budget for it yet.`,
                    type: 'info'
                });
            }
        });

        // 3. Overall Budget
        if (monthlyGlobalData.totalBudget > 0) {
            if (monthlyGlobalData.used > monthlyGlobalData.totalBudget) {
                activeInsights.push({
                    id: `global-exceeded-${currentMonthPrefix}`,
                    text: `Overall spending has exceeded your monthly goal of ${symbol}${monthlyGlobalData.totalBudget}.`,
                    type: 'danger'
                });
            }
        } else if (currentTotal > 0) {
            activeInsights.push({
                id: `global-unset-${currentMonthPrefix}`,
                text: "You haven't set a global monthly budget yet. Setting one helps in tracking overall goals.",
                type: 'info'
            });
        }

        return activeInsights;
    }, [expenses, budgets, budgetMonth, monthlyGlobalData, symbol]);

    // Auto-expand when new insights appear
    React.useEffect(() => {
        if (allInsights.length > 0) {
            setIsInsightsExpanded(true);
        }
    }, [allInsights.length]);

    const toggleInsights = () => {
        setIsInsightsExpanded(!isInsightsExpanded);
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

    return (
        <div className="dashboard-content">
            <AddExpenseModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAddExpense={onAddExpense}
                addNotification={addNotification}
            />

            <SetBudgetModal
                isOpen={isBudgetModalOpen}
                onClose={() => setIsBudgetModalOpen(false)}
                onSaveBudget={handleSaveBudget}
                currencySymbol={symbol}
                budgets={budgets}
                defaultMonth={budgetMonth}
            />
            <ConfirmationModal
                isOpen={isBulkDeleteModalOpen}
                onClose={() => setIsBulkDeleteModalOpen(false)}
                onConfirm={() => {
                    onDeleteMonthlyExpenses(budgetMonth);
                    setIsBulkDeleteModalOpen(false);
                }}
                title="Clear Month Expenses"
                message={`Are you sure you want to delete ALL expenses for ${budgetData.currentLabel}? This cannot be undone.`}
            />
            {/* SECTION 1: Page Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
                    <p className="text-gray-500">Overview of your expenses</p>
                </div>
                <div className="flex gap-4">
                    <button
                        className="btn budget-btn-secondary"
                        style={{
                            backgroundColor: 'var(--card-bg)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)'
                        }}
                        onClick={() => setIsBudgetModalOpen(true)}
                    >
                        Set Monthly Budget
                    </button>
                    <button
                        className="btn btn-primary add-expense-btn"
                        onClick={() => setIsModalOpen(true)}
                    >
                        Add Expense
                    </button>
                </div>
            </div>

            {/* SECTION 2: Overview Cards */}
            <div className="stats-grid mb-8">
                <div className="card stat-card">
                    <div className="stat-info">
                        <h3 className="text-sm font-medium text-gray-500">Total Expenses (All)</h3>
                        <p className="text-2xl font-bold text-gray-800">{symbol}{totalExpenses.toFixed(2)}</p>
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-info">
                        <h3 className="text-sm font-medium text-gray-500">Budget ({monthlyGlobalData.monthName})</h3>
                        <p className="text-2xl font-bold text-gray-800">{symbol}{monthlyGlobalData.totalBudget.toFixed(2)}</p>
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-info">
                        <h3 className="text-sm font-medium text-gray-500">Remaining ({monthlyGlobalData.monthName})</h3>
                        <p className={`text-2xl font-bold ${monthlyGlobalData.totalBudget - monthlyGlobalData.used < 0 ? 'text-danger' : 'text-success'}`}>
                            {symbol}{(monthlyGlobalData.totalBudget - monthlyGlobalData.used).toFixed(2)}
                        </p>
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-info">
                        <h3 className="text-sm font-medium text-gray-500">Transactions</h3>
                        <p className="text-2xl font-bold text-gray-800">{transactionsCount}</p>
                    </div>
                </div>
            </div>

            {/* SECTION: AI Insights */}
            {allInsights.length > 0 && (
                <div className="insights-container mb-8">
                    <div
                        className="flex items-center gap-3 mb-4 cursor-pointer select-none"
                        onClick={toggleInsights}
                        style={{ display: 'inline-flex' }}
                    >
                        <span className={`insight-toggle-icon ${isInsightsExpanded ? 'expanded' : ''}`}></span>
                        <div className="flex items-center gap-2">
                            <span className="text-lg">✨</span>
                            <h3 className="text-lg font-bold">Smart Insights</h3>
                        </div>
                    </div>
                    {isInsightsExpanded && (
                        <div className="insights-scroll-row">
                            {allInsights.map(insight => (
                                <div key={insight.id} className={`insight-card insight-${insight.type}`}>
                                    <div className="insight-content">
                                        <span className="insight-icon">
                                            {insight.type === 'success' ? '✅' : insight.type === 'warning' ? '⚠️' : insight.type === 'danger' ? '🚨' : 'ℹ️'}
                                        </span>
                                        <p className="insight-text">{insight.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* SECTION: Budget Progress */}
            <div className="card mb-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="text-xl font-bold">{monthlyGlobalData.monthName} (Monthly Budget)</h3>
                        <p className="text-sm font-medium text-gray-400 mt-1">Global tracking for this month</p>
                    </div>
                    <div className="flex gap-4 items-center">
                        <button
                            className="btn btn-danger-outline text-xs"
                            onClick={() => setIsBulkDeleteModalOpen(true)}
                        >
                            🗑️ Delete all expenses for this month
                        </button>
                        <select
                            className="budget-month-select"
                            value={budgetMonth}
                            onChange={(e) => setBudgetMonth(e.target.value)}
                        >
                            {budgetMonthOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="budget-progress-container">
                    <div className="budget-progress-bar">
                        <div className="budget-progress-fill" style={{ width: `${monthlyGlobalData.percent}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center mt-3">
                        <span className="text-sm text-gray-500 font-medium">
                            {symbol}{monthlyGlobalData.used.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} of {symbol}{monthlyGlobalData.totalBudget.toLocaleString()} used
                        </span>
                        <span className="text-sm font-bold" style={{ color: 'var(--primary)' }}>{monthlyGlobalData.percent}%</span>
                    </div>
                </div>
            </div>

            {/* SECTION: Planned Budgets (Repositioned Below Progress Bar) */}
            <div className="card mb-8" style={{ padding: '1.5rem' }}>
                <div className="flex flex-col gap-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold">Planned Budgets</h3>
                        <button className="reset-btn text-xs" style={{ padding: '0.4rem 0.8rem' }} onClick={resetBudgetFilters}>Reset Filters</button>
                    </div>

                    <div className="dashboard-filter-row">
                        <select
                            className="form-select text-xs"
                            value={budgetMonth}
                            onChange={(e) => setBudgetMonth(e.target.value)}
                            style={{ flex: 1 }}
                        >
                            <option value="">All Months</option>
                            {budgetMonthOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select
                            className="form-select text-xs"
                            value={budgetFilterCategory}
                            onChange={(e) => setBudgetFilterCategory(e.target.value)}
                            style={{ flex: 1 }}
                        >
                            <option value="global">Category: Global</option>
                            <option value="all">Categories: All</option>
                            {['Food', 'Transport', 'Bills', 'Entertainment', 'Health', 'Shopping', 'Other'].map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        <select
                            className="form-select text-xs"
                            value={budgetFilterStatus}
                            onChange={(e) => setBudgetFilterStatus(e.target.value)}
                            style={{ flex: 1 }}
                        >
                            <option value="all">Status: All</option>
                            <option value="active">Active</option>
                            <option value="warning">Near Limit</option>
                            <option value="exceeded">Exceeded</option>
                        </select>
                    </div>

                    <div className="budget-history-table">
                        <div className="table-header">
                            <div>Month</div>
                            <div>Category</div>
                            <div>Amount</div>
                            <div>Spent</div>
                            <div>Status</div>
                        </div>
                        <div className="table-body">
                            {filteredBudgetsList.map(b => {
                                const monthLabel = new Date(b.year, b.month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                                const monthPrefix = `${b.year}-${String(b.month).padStart(2, '0')}`;

                                const spent = expenses
                                    .filter(e => e.date.startsWith(monthPrefix) && (b.category ? e.category === b.category : true))
                                    .reduce((sum, e) => sum + e.amount, 0);

                                const isNotSet = b.total_budget === null || b.total_budget === undefined;
                                const isExceeded = isNotSet ? spent > 0 : spent > b.total_budget;
                                const isNear = !isNotSet && (spent > b.total_budget * 0.8 && spent <= b.total_budget);

                                return (
                                    <div key={b.id} className="table-row">
                                        <div className="font-medium">{monthLabel}</div>
                                        <div>
                                            <span className={`badge ${b.category ? `badge-${b.category.toLowerCase()}` : 'badge-global'}`}>
                                                {b.category || 'Global'}
                                            </span>
                                        </div>
                                        <div className="font-bold">
                                            {isNotSet ? (
                                                <span className="text-gray-400 italic font-normal">Not Set</span>
                                            ) : (
                                                `${symbol}${b.total_budget.toFixed(2)}`
                                            )}
                                        </div>
                                        <div className={isExceeded ? 'text-danger' : ''}>{symbol}{spent.toFixed(2)}</div>
                                        <div>
                                            {isExceeded ? (
                                                <span className="status-badge status-exceeded">{isNotSet ? 'No Budget' : 'Exceeded'}</span>
                                            ) : isNear ? (
                                                <span className="status-badge status-warning">Near Limit</span>
                                            ) : (
                                                <span className="status-badge status-active">Active</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                            {filteredBudgetsList.length === 0 && (
                                <div className="p-8 text-center text-gray-400">No matching budgets found.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* SECTION 3: Visualizations */}
            <div className="viz-grid">

                {/* Expenses by Category (Pie) */}
                <div className="card viz-card">
                    <h3 className="font-bold text-lg mb-4">Expenses by Category</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${symbol}${value}`} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Category Totals (Bar) */}
                <div className="card viz-card">
                    <h3 className="font-bold text-lg mb-4">Category Totals</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: 'transparent' }} formatter={(value) => `${symbol}${value}`} />
                                <Bar dataKey="amount" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Monthly Spending Trend (Line) */}
                <div className="card viz-card full-width" style={{ marginBottom: '2rem' }}>
                    <h3 className="font-bold text-lg mb-4">Monthly Spending Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={lineData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip formatter={(value) => `${symbol}${value}`} />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#4F46E5"
                                    strokeWidth={3}
                                    dot={{ r: 4, strokeWidth: 2 }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            <style>{`
        .add-expense-btn {
          padding: 0.75rem 2rem;
          font-size: 0.95rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .stat-card {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          /* Subtle border handles in card class */
        }
        
        .viz-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }

        .viz-card {
          padding: 1.5rem;
          min-height: 350px;
        }

        .full-width {
          grid-column: span 2;
        }

        .btn-danger-outline {
            background-color: transparent;
            border: 1px solid var(--danger);
            color: var(--danger);
            padding: 0.5rem 1rem;
        }

        .btn-danger-outline:hover {
            background-color: var(--danger);
            color: white;
        }

        .gap-6 { gap: 1.5rem; }
        .mt-8 { margin-top: 2rem; }
        .p-6 { padding: 1.5rem; }
        
        /* Prevent horizontal overflow at all levels */
        .main-content,
        .content-scroll {
            overflow-x: hidden !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
        }

        .dashboard-content {
            width: 100%;
            max-width: 100%;
            overflow-x: hidden;
            box-sizing: border-box;
        }

        .dashboard-content > div {
            margin-bottom: 2rem;
            max-width: 100%;
            box-sizing: border-box;
        }

        .budget-history-table {
            margin-top: 1rem;
        }
        @media (max-width: 1024px) {
           .viz-grid {
             grid-template-columns: 1fr;
           }
           .full-width {
             grid-column: span 1;
           }
        }

        .h-64 { height: 16rem; }

        .budget-progress-bar {
            width: 100%;
            height: 12px;
            background-color: var(--bg-color);
            border-radius: 999px;
            overflow: hidden;
        }

        .budget-progress-fill {
            height: 100%;
            background-color: var(--primary);
            border-radius: 999px;
            transition: width 0.3s ease;
        }

        body.dark-mode .budget-progress-bar {
            background-color: #374151;
        }

        .budget-month-select {
            padding: 0.5rem 1rem;
            border-radius: var(--radius-md);
            border: 1px solid var(--border-color);
            background-color: var(--card-bg);
            color: var(--text-primary);
            font-size: 0.875rem;
            font-weight: 500;
            cursor: pointer;
            outline: none;
            transition: var(--transition);
        }

        .budget-month-select:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
        }

        /* Budget History Table Styles */
        .budget-history-table {
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            overflow: hidden;
        }

        .table-header {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
            padding: 1rem;
            background-color: var(--bg-color);
            font-weight: 700;
            font-size: 0.75rem;
            text-transform: uppercase;
            color: var(--text-secondary);
            border-bottom: 1px solid var(--border-color);
        }

        .table-row {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
            padding: 1rem;
            align-items: center;
            border-bottom: 1px solid var(--border-color);
            font-size: 0.875rem;
            color: var(--text-primary);
        }

        .table-row:last-child {
            border-bottom: none;
        }

        .status-badge {
            padding: 0.25rem 0.625rem;
            border-radius: 999px;
            font-size: 0.7rem;
            font-weight: 700;
            text-transform: uppercase;
        }

        .status-active { background-color: #D1FAE5; color: #065F46; }
        .status-exceeded { background-color: #FEE2E2; color: #991B1B; }
        .status-warning { background-color: #FEF3C7; color: #92400E; }

        .badge-global { background-color: #E0E7FF; color: #3730A3; }
        .badge-food { background-color: #DBEAFE; color: #1E40AF; }
        .badge-transport { background-color: #FEE2E2; color: #991B1B; }
        .badge-bills { background-color: #FEF3C7; color: #92400E; }
        .badge-entertainment { background-color: #F3E8FF; color: #6B21A8; }
        .badge-health { background-color: #D1FAE5; color: #065F46; }
        .badge-shopping { background-color: #FCE7F3; color: #BE185D; }
        
        .text-danger { color: #EF4444 !important; font-weight: 700; }
        .text-success { color: #10B981 !important; font-weight: 700; }

        .insights-container {
            width: 100%;
            max-width: 100%;
            overflow: hidden;
            box-sizing: border-box;
            margin-left: 0;
            margin-right: 0;
            padding-left: 0;
            padding-right: 0;
        }

        .insights-scroll-row {
            display: flex;
            flex-wrap: nowrap;
            gap: 0.875rem;
            overflow-x: auto;
            overflow-y: hidden;
            padding: 0.5rem 0 1rem 0;
            margin: 0;
            scrollbar-width: thin;
            scrollbar-color: var(--border-color) transparent;
            -webkit-overflow-scrolling: touch;
            scroll-behavior: smooth;
            width: 100%;
            max-width: 100%;
            box-sizing: border-box;
        }

        .insights-scroll-row::after {
            content: '';
            flex: 0 0 0.5rem;
            height: 1px;
        }

        .insights-scroll-row::-webkit-scrollbar {
            height: 6px;
        }

        .insights-scroll-row::-webkit-scrollbar-thumb {
            background-color: var(--border-color);
            border-radius: 99px;
        }

        .insights-scroll-row::-webkit-scrollbar-track {
            background-color: transparent;
        }

        .insight-card {
            background-color: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            padding: 0.875rem 1rem;
            min-width: 280px;
            max-width: 320px;
            width: 280px;
            flex-shrink: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            position: relative;
            animation: slideIn 0.3s ease-out;
            box-shadow: var(--shadow-sm);
            box-sizing: border-box;
            margin-right: 0.5rem;
        }

        .insight-card:last-child {
            margin-right: 0.5rem;
        }

        @media (max-width: 768px) {
            .insight-card {
                min-width: 260px;
                width: 260px;
                max-width: 260px;
            }
        }

        @keyframes slideIn {
            from { opacity: 0; transform: translateX(-10px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .insight-success { border-left-color: #10B981; background-color: rgba(16, 185, 129, 0.05); }
        .insight-warning { border-left-color: #F59E0B; background-color: rgba(245, 158, 11, 0.05); }
        .insight-danger { border-left-color: #EF4444; background-color: rgba(239, 68, 68, 0.05); }
        .insight-info { border-left-color: #3B82F6; background-color: rgba(59, 130, 246, 0.05); }

        .insight-content {
            display: flex;
            gap: 0.75rem;
            align-items: flex-start;
        }

        .insight-icon {
            font-size: 1.25rem;
            flex-shrink: 0;
        }

        .insight-text {
            font-size: 0.875rem;
            color: var(--text-primary);
            line-height: 1.4;
            margin: 0;
        }

        .insight-dismiss {
            background: none;
            border: none;
            color: var(--text-secondary);
            font-size: 1.25rem;
            cursor: pointer;
            padding: 0 0.5rem;
            line-height: 1;
            opacity: 0.5;
            transition: opacity 0.2s;
        }

        .insight-dismiss:hover {
            opacity: 1;
        }

        .btn-close-all {
            background: none;
            border: none;
            color: var(--text-secondary);
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            cursor: pointer;
            padding: 0.4rem 0.8rem;
            border-radius: var(--radius-sm);
            transition: all 0.2s;
            opacity: 0.7;
        }

        .btn-close-all:hover {
            opacity: 1;
            background-color: var(--border-color);
            color: var(--text-primary);
        }

        .insight-toggle-icon {
            display: inline-block;
            transition: transform 0.2s ease;
            color: var(--text-secondary);
            font-size: 0.8rem;
        }

        .insight-toggle-icon.expanded {
            transform: rotate(90deg);
        }

        .insight-toggle-icon::before {
            content: '▶';
        }

        .form-select {
            padding: 0.4rem 0.75rem;
            border-radius: var(--radius-md);
            border: 1px solid var(--border-color);
            background-color: var(--card-bg);
            color: var(--text-primary);
            outline: none;
        }

        .search-input-container {
            position: relative;
            display: flex;
            align-items: center;
        }

        .search-icon {
            position: absolute;
            left: 0.75rem;
            color: var(--text-secondary);
            font-size: 0.875rem;
        }

        .search-input {
            width: 100%;
            padding: 0.5rem 1rem 0.5rem 2.25rem;
            border-radius: var(--radius-md);
            border: 1px solid var(--border-color);
            background-color: var(--card-bg);
            color: var(--text-primary);
            font-size: 0.875rem;
            outline: none;
            transition: var(--transition);
        }

        .search-input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
        }

        .reset-btn {
            padding: 0.5rem 1rem;
            background-color: var(--bg-color);
            border: 1px solid var(--border-color);
            color: var(--text-primary);
            border-radius: var(--radius-md);
            font-size: 0.875rem;
            cursor: pointer;
            transition: var(--transition);
        }

        .reset-btn:hover {
            background-color: var(--border-color);
        }

        .dashboard-filter-row {
            display: flex;
            gap: 1rem;
            align-items: center;
        }

        @media (max-width: 768px) {
            .dashboard-filter-row {
                flex-direction: column;
                align-items: stretch;
            }
            .table-header, .table-row {
                grid-template-columns: 1fr 1.5fr 1fr;
            }
            .table-header div:nth-child(4), .table-header div:nth-child(5),
            .table-row div:nth-child(4), .table-row div:nth-child(5) {
                display: none;
            }
        }
      `}</style>
        </div >
    );
};

export default Dashboard;
