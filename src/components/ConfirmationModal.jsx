import React from 'react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content confirmation-modal">
        <div className="modal-header">
          <h3>{title || 'Confirm Action'}</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="modal-body">
          <p>{message || 'Are you sure you want to proceed?'}</p>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>

      <style>{`
               .confirmation-modal {
                   max-width: 400px;
               }

               .modal-body {
                   margin-bottom: 1.5rem;
                   color: var(--text-muted, #6B7280);
               }

               .btn-danger {
                   background-color: var(--danger, #EF4444);
                   color: white;
               }
               .btn-danger:hover {
                   background-color: #DC2626;
               }
               
               /* Overlay and base modal styles are assumed to be present globally or in parent, 
                  but for safety in this isolated component, we rely on the parent (Expenses) 
                  having the .modal-overlay styles if they are not global. 
                  However, AddExpenseModal has them scoped. 
                  Let's replicate necessary styles to be safe since css might be scoped. */
               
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
                  border-radius: var(--radius-lg, 0.5rem);
                  padding: 1.5rem;
                  width: 100%;
                  box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0,0,0,0.1));
                  animation: scaleUp 0.2s ease-out;
                }
                
                .modal-header {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 1rem;
                }

                .modal-header h3 {
                  font-size: 1.25rem;
                  font-weight: 600;
                  color: var(--text-main, #111827);
                }

                .close-btn {
                  background: none;
                  border: none;
                  font-size: 1.5rem;
                  line-height: 1;
                  color: var(--text-muted, #6B7280);
                  cursor: pointer;
                }
                
                .modal-actions {
                  display: flex;
                  justify-content: flex-end;
                  gap: 1rem;
                }
                
                .btn {
                    padding: 0.5rem 1rem;
                    border-radius: 0.375rem;
                    font-weight: 500;
                    cursor: pointer;
                    border: none;
                }

                .btn-secondary {
                  background-color: white;
                  border: 1px solid var(--border-light, #E5E7EB);
                  color: var(--text-main, #374151);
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

export default ConfirmationModal;
