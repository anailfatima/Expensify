import React, { useState } from 'react';

const AddExpenseModal = ({ isOpen, onClose, onAddExpense, onUpdateExpense, addNotification, initialData }) => {
    if (!isOpen) return null;

    const [formData, setFormData] = React.useState({
        title: initialData?.name || initialData?.title || '',
        amount: initialData?.amount || '',
        category: initialData?.category || 'Food',
        date: initialData?.date || new Date().toLocaleDateString('en-CA'),
        notes: initialData?.notes || ''
    });

    React.useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.name || initialData.title || '',
                amount: initialData.amount || '',
                category: initialData.category || 'Food',
                date: initialData.date || new Date().toLocaleDateString('en-CA'),
                notes: initialData.notes || ''
            });
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validation
        if (!formData.title || !formData.amount || parseFloat(formData.amount) <= 0) {
            if (addNotification) {
                addNotification('Please fill all required fields correctly', 'error');
            } else {
                alert('Please fill all required fields');
            }
            return;
        }

        const newExpense = {
            name: formData.title,
            amount: parseFloat(formData.amount) || 0,
            category: formData.category,
            date: formData.date,
            type: 'One-time', // Defaulting for now
            notes: formData.notes
        };

        if (initialData && onUpdateExpense) {
            onUpdateExpense(initialData.id, newExpense);
        } else if (onAddExpense) {
            onAddExpense(newExpense);
        }

        // Reset and close
        if (!initialData) {
            setFormData({
                title: '',
                amount: '',
                category: 'Food',
                date: new Date().toLocaleDateString('en-CA'),
                notes: ''
            });
        }
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h3>{initialData ? 'Edit Expense' : 'Add New Expense'}</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Title</label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="e.g. Weekly Groceries"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="input-group w-full">
                            <label className="input-label">Amount</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group w-full">
                            <label className="input-label">Category</label>
                            <select
                                className="input-field"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            >
                                <option>Food</option>
                                <option>Transport</option>
                                <option>Shopping</option>
                                <option>Bills</option>
                                <option>Entertainment</option>
                                <option>Health</option>
                                <option>Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Date</label>
                        <input
                            type="date"
                            className="input-field"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Notes (Optional)</label>
                        <textarea
                            className="input-field"
                            rows="3"
                            placeholder="Additional details..."
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">
                            {initialData ? 'Update Expense' : 'Add Expense'}
                        </button>
                    </div>
                </form>
            </div>

            <style>{`
        .modal-overlay {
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
          z-index: 100;
          animation: fadeIn 0.2s ease-out;
        }

        .modal-content {
          background-color: var(--card-bg);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          width: 100%;
          max-width: 500px;
          box-shadow: var(--shadow-lg);
          animation: scaleUp 0.2s ease-out;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .modal-header h3 {
          font-size: 1.25rem;
          color: var(--text-main);
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          line-height: 1;
          color: var(--text-muted);
          cursor: pointer;
        }

        .close-btn:hover {
          color: var(--text-main);
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .btn-secondary {
          background-color: white;
          border: 1px solid var(--border-light);
          color: var(--text-main);
        }

        .btn-secondary:hover {
          background-color: #F9FAFB;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
        </div>
    );
};

export default AddExpenseModal;
