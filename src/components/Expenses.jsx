import React, { useState, useMemo } from 'react';
import AddExpenseModal from './AddExpenseModal';
import ConfirmationModal from './ConfirmationModal';

const Expenses = ({ expenses, onAddExpense, onUpdateExpense, onDeleteExpense, addNotification }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editExpense, setEditExpense] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });

    // Initialize filters
    const [selectedMonth, setSelectedMonth] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Generate options for the month selector (current month and past 24 months)
    // ... (monthOptions logic remains same)
    const monthOptions = useMemo(() => {
        const options = [{ value: 'all', label: 'All Months' }];
        const now = new Date();

        for (let i = 0; i < 24; i++) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            options.push({ value, label });
        }
        return options;
    }, []);

    const categories = ['Food', 'Transport', 'Bills', 'Entertainment', 'Health', 'Shopping', 'Other'];

    // Filter expenses dynamically
    const filteredExpenses = useMemo(() => {
        let list = [...expenses];

        // 1. Month Filter
        if (selectedMonth !== 'all') {
            list = list.filter(expense => expense.date.startsWith(selectedMonth));
        }

        // 2. Search Term (Title)
        if (searchTerm.trim() !== '') {
            const query = searchTerm.toLowerCase();
            list = list.filter(expense =>
                expense.name.toLowerCase().includes(query) ||
                (expense.description && expense.description.toLowerCase().includes(query))
            );
        }

        // 3. Category Filter
        if (selectedCategory !== 'all') {
            list = list.filter(expense => expense.category === selectedCategory);
        }

        // 4. Date Range Filter
        if (startDate) {
            list = list.filter(expense => expense.date >= startDate);
        }
        if (endDate) {
            list = list.filter(expense => expense.date <= endDate);
        }

        return list.sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [expenses, selectedMonth, searchTerm, selectedCategory, startDate, endDate]);

    const resetFilters = () => {
        setSelectedMonth('all');
        setSearchTerm('');
        setSelectedCategory('all');
        setStartDate('');
        setEndDate('');
    };

    const handleEditClick = (expense) => {
        setEditExpense(expense);
    };

    const handleDeleteClick = (id) => {
        setConfirmModal({ isOpen: true, id });
    };

    const handleConfirmDelete = () => {
        if (confirmModal.id) {
            onDeleteExpense(confirmModal.id);
            setConfirmModal({ isOpen: false, id: null });
        }
    };

    return (
        <div className="expenses-content">
            <AddExpenseModal
                isOpen={isModalOpen || !!editExpense}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditExpense(null);
                }}
                onAddExpense={onAddExpense}
                onUpdateExpense={onUpdateExpense}
                addNotification={addNotification}
                initialData={editExpense}
            />

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={handleConfirmDelete}
                title="Delete Expense"
                message="Are you sure you want to delete this specific expense? This action cannot be undone."
            />

            {/* Page Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">All Expenses</h2>
                    <p className="text-gray-500">View and manage your expenses</p>
                </div>
                <button
                    className="btn btn-primary add-expense-btn"
                    onClick={() => setIsModalOpen(true)}
                >
                    Add Expense
                </button>
            </div>

            {/* Filter Section */}
            <div className="filter-card card mb-6">
                <div className="search-row mb-4">
                    <div className="search-input-container">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search expenses..."
                            className="search-input"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="reset-btn" onClick={resetFilters}>Reset Filters</button>
                </div>

                <div className="filter-controls">
                    <div className="filter-group">
                        <label>Month</label>
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="form-select"
                        >
                            {monthOptions.map(option => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Category</label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="form-select"
                        >
                            <option value="all">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Start Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>End Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Expenses List */}
            <div className="expenses-list card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="expenses-header">
                    <div className="col-name">Expense Name</div>
                    <div className="col-category">Category</div>
                    <div className="col-type">Type</div>
                    <div className="col-date">Date</div>
                    <div className="col-amount text-right">Amount</div>
                    <div className="col-action" style={{ textAlign: 'right', paddingRight: '1rem' }}>Actions</div>
                </div>

                <div className="expenses-body">
                    {filteredExpenses.map(expense => (
                        <div key={expense.id} className="expense-row">
                            <div className="col-name font-bold">{expense.name}</div>
                            <div className="col-category">
                                <span className={`badge badge-${expense.category.toLowerCase()}`}>{expense.category}</span>
                            </div>
                            <div className="col-type text-gray-500 text-sm">{expense.type || 'Expense'}</div>
                            <div className="col-date text-gray-500 text-sm">{expense.date}</div>
                            <div className="col-amount font-bold text-right">${expense.amount.toFixed(2)}</div>
                            <div className="col-action" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                                <button
                                    className="edit-btn"
                                    onClick={() => handleEditClick(expense)}
                                    title="Edit Expense"
                                >
                                    ✏️
                                </button>
                                <button
                                    className="delete-btn"
                                    onClick={() => handleDeleteClick(expense.id)}
                                    title="Delete Expense"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}

                    {filteredExpenses.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-icon">📅</div>
                            <h3 className="text-lg font-bold text-gray-800 mb-1">
                                {selectedMonth === 'all' ? 'No expenses found' : 'No expenses found for this month'}
                            </h3>
                            <p className="text-gray-500">
                                {selectedMonth === 'all'
                                    ? 'Get started by adding your first expense!'
                                    : `Try selecting another month or add a new expense for ${monthOptions.find(o => o.value === selectedMonth)?.label}.`}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .filter-card {
                    padding: 1.5rem;
                    background-color: var(--card-bg);
                    border: 1px solid var(--border-color);
                }

                .search-row {
                    display: flex;
                    gap: 1.5rem;
                    align-items: center;
                    margin-bottom: 2rem;
                }

                .search-input-container {
                    position: relative;
                    flex: 1;
                }

                .search-icon {
                    position: absolute;
                    left: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--text-secondary);
                    font-size: 0.9rem;
                }

                .search-input {
                    width: 100%;
                    padding: 0.75rem 1rem 0.75rem 2.5rem;
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    background-color: var(--bg-color);
                    color: var(--text-primary);
                    font-size: 0.875rem;
                    outline: none;
                }

                .search-input:focus {
                    border-color: var(--primary);
                }

                .reset-btn {
                    padding: 0.75rem 1.25rem;
                    background: none;
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                    font-weight: 600;
                    cursor: pointer;
                    white-space: nowrap;
                }

                .reset-btn:hover {
                    background-color: var(--bg-color);
                    color: var(--text-primary);
                }

                .filter-controls {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 1.5rem;
                }

                .filter-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .filter-group label {
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: var(--text-secondary);
                    text-transform: uppercase;
                    letter-spacing: 0.025em;
                }

                .form-select, .form-input {
                    padding: 0.625rem;
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    background-color: var(--bg-color);
                    color: var(--text-primary);
                    font-size: 0.875rem;
                    font-weight: 500;
                    outline: none;
                }

                .form-select:focus, .form-input:focus {
                    border-color: var(--primary);
                }

                .expenses-header {
                    display: grid;
                    grid-template-columns: 2fr 1.2fr 1fr 1fr 1fr 100px;
                    padding: 1.25rem 1.5rem;
                    background-color: var(--bg-color);
                    border-bottom: 2px solid var(--border-color);
                    font-weight: 700;
                    color: var(--text-secondary);
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .expense-row {
                    display: grid;
                    grid-template-columns: 2fr 1.2fr 1fr 1fr 1fr 100px;
                    padding: 1.25rem 1.5rem;
                    border-bottom: 1px solid var(--border-color);
                    align-items: center;
                    transition: background-color 0.2s;
                    animation: fadeIn 0.3s ease-out;
                }

                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(5px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .expense-row:last-child {
                    border-bottom: none;
                }

                .expense-row:hover {
                    background-color: rgba(79, 70, 229, 0.05);
                }

                .text-right { text-align: right; }

                .delete-btn, .edit-btn {
                    background-color: var(--card-bg);
                    border: 1px solid var(--border-color);
                    cursor: pointer;
                    opacity: 0.8;
                    transition: all 0.2s;
                    font-size: 1rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    border-radius: var(--radius-md);
                    box-shadow: var(--shadow-sm);
                }

                .delete-btn:hover {
                    opacity: 1;
                    transform: translateY(-2px);
                    color: var(--danger);
                    border-color: var(--danger);
                    background-color: rgba(239, 68, 68, 0.05);
                }

                .edit-btn:hover {
                    opacity: 1;
                    transform: translateY(-2px);
                    color: var(--primary);
                    border-color: var(--primary);
                    background-color: rgba(79, 70, 229, 0.05);
                }

                .badge {
                    display: inline-block;
                    padding: 0.25rem 0.75rem;
                    border-radius: 9999px;
                    font-size: 0.75rem;
                    font-weight: 500;
                }

                .badge-food { background-color: #DBEAFE; color: #1E40AF; }
                .badge-transport { background-color: #FEE2E2; color: #991B1B; }
                .badge-bills { background-color: #FEF3C7; color: #92400E; }
                .badge-entertainment { background-color: #F3E8FF; color: #6B21A8; }
                .badge-health { background-color: #D1FAE5; color: #065F46; }
                .badge-shopping { background-color: #FCE7F3; color: #BE185D; }
                .badge-other { background-color: #F3F4F6; color: #374151; }
                
                .empty-state {
                    padding: 4rem 2rem;
                    text-align: center;
                }

                .empty-icon {
                    font-size: 3.5rem;
                    margin-bottom: 1rem;
                    opacity: 0.5;
                }
                
                @media (max-width: 1024px) {
                    .expenses-header, .expense-row {
                        grid-template-columns: 2fr 1.5fr 1fr;
                    }
                    .col-type, .col-date, .col-action {
                        display: none;
                    }
                }

                @media (max-width: 640px) {
                    .search-row {
                        flex-direction: column;
                        align-items: stretch;
                    }
                    .filter-controls {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
};

export default Expenses;
