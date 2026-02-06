import React from 'react';

const SetBudgetModal = ({ isOpen, onClose, onSaveBudget, currencySymbol = '$', budgets = [], defaultMonth }) => {
  const getLocalMonthString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const [amount, setAmount] = React.useState('');
  const [month, setMonth] = React.useState(defaultMonth || getLocalMonthString(new Date()));
  const [category, setCategory] = React.useState('all'); // 'all' means global budget (NULL in DB)

  const categories = ['Food', 'Transport', 'Bills', 'Entertainment', 'Health', 'Shopping', 'Other'];

  // Sync month with defaultMonth when modal opens
  React.useEffect(() => {
    if (isOpen && defaultMonth) {
      setMonth(defaultMonth);
    }
  }, [isOpen, defaultMonth]);

  // Update amount when month or category changes
  React.useEffect(() => {
    if (isOpen) {
      const [year, m] = month.split('-');
      const targetMonth = parseInt(m);
      const targetYear = parseInt(year);
      const targetCategory = category === 'all' ? null : category;

      const existingBudget = budgets.find(b =>
        b.month === targetMonth &&
        b.year === targetYear &&
        b.category === targetCategory
      );

      setAmount(existingBudget ? existingBudget.total_budget : '');
    }
  }, [month, category, isOpen, budgets]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (amount && month) {
      const [year, m] = month.split('-');
      onSaveBudget(parseInt(m), parseInt(year), parseFloat(amount), category === 'all' ? null : category);
      onClose();
    }
  };

  return (
    <div className="budget-modal-overlay">
      <div className="budget-modal-content">
        <div className="budget-modal-header">
          <h3>Set Budget</h3>
          <button className="budget-close-btn" onClick={onClose}>&times;</button>
        </div>

        <p className="budget-subtitle">Plan your spending and stay on track.</p>

        <form onSubmit={handleSubmit}>
          <div className="budget-input-group">
            <label className="budget-label">Budget Type</label>
            <select
              className="budget-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">Global (Monthly Total)</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat} Budget</option>
              ))}
            </select>
          </div>

          <div className="budget-input-group">
            <label className="budget-label">Budget Amount</label>
            <div className="budget-input-wrapper">
              <span className="budget-currency">{currencySymbol}</span>
              <input
                type="number"
                className="budget-input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="budget-input-group">
            <label className="budget-label">Select Month</label>
            <input
              type="month"
              className="budget-input"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              required
            />
          </div>

          <div className="budget-modal-actions">
            <button type="button" className="budget-btn budget-btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="budget-btn budget-btn-primary">Save Budget</button>
          </div>
        </form>
      </div>

      <style>{`
        .budget-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          animation: budgetFadeIn 0.2s ease-out;
        }

        .budget-modal-content {
          background-color: white;
          border-radius: var(--radius-lg);
          padding: 2rem;
          width: 100%;
          max-width: 400px;
          box-shadow: var(--shadow-lg);
          animation: budgetScaleUp 0.2s ease-out;
        }

        .budget-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .budget-modal-header h3 {
          font-size: 1.25rem;
          color: var(--text-main);
          font-weight: 700;
          margin: 0;
        }

        .budget-subtitle {
            color: var(--text-muted);
            font-size: 0.875rem;
            margin-bottom: 1.5rem;
        }

        .budget-close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          line-height: 1;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0;
        }

        .budget-input-group {
          margin-bottom: 1.25rem;
        }

        .budget-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-main);
          margin-bottom: 0.5rem;
        }

        .budget-input-wrapper {
            position: relative;
            display: flex;
            align-items: center;
        }

        .budget-currency {
            position: absolute;
            left: 1rem;
            color: var(--text-muted);
            font-weight: 500;
        }

        .budget-input-wrapper .budget-input {
            padding-left: 2rem;
        }

        .budget-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-light);
          background-color: #F9FAFB;
          font-size: 0.875rem;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .budget-input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
          background-color: white;
        }

        .budget-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          margin-top: 2rem;
        }

        .budget-btn {
          padding: 0.625rem 1.25rem;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: transform 0.1s, opacity 0.2s;
          border: none;
        }

        .budget-btn:active {
            transform: scale(0.98);
        }

        .budget-btn-primary {
          background-color: var(--primary);
          color: white;
        }

        .budget-btn-secondary {
          background-color: white;
          border: 1px solid var(--border-light);
          color: var(--text-main);
        }

        @keyframes budgetFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes budgetScaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }

        /* Dark Mode */
        body.dark-mode .budget-modal-content {
            background-color: #1F2937;
            color: white;
        }
        body.dark-mode .budget-modal-header h3,
        body.dark-mode .budget-label {
            color: white;
        }
        body.dark-mode .budget-input {
            background-color: #374151;
            border-color: #4B5563;
            color: white;
        }
        body.dark-mode .budget-btn-secondary {
            background-color: #374151;
            border-color: #4B5563;
            color: white;
        }
      `}</style>
    </div>
  );
};

export default SetBudgetModal;
