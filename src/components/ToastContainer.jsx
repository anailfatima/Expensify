import React, { useEffect } from 'react';

const Toast = ({ id, message, type, onClose }) => {

    // Auto remove after 3 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id);
        }, 3000);
        return () => clearTimeout(timer);
    }, [id, onClose]);

    const getIcon = () => {
        switch (type) {
            case 'success': return '✅';
            case 'error': return '❌';
            default: return 'ℹ️';
        }
    };

    return (
        <div className={`toast toast-${type}`}>
            <span className="toast-icon">{getIcon()}</span>
            <span className="toast-message">{message}</span>
            <button className="toast-close" onClick={() => onClose(id)}>×</button>

            <style>{`
                .toast {
                    display: flex;
                    align-items: center;
                    padding: 1rem;
                    border-radius: var(--radius-md);
                    background-color: var(--card-bg);
                    color: var(--text-primary);
                    box-shadow: var(--shadow-lg);
                    min-width: 300px;
                    max-width: 400px;
                    margin-bottom: 0.5rem;
                    animation: slideInRight 0.3s ease-out forwards;
                    border-left: 4px solid var(--border-color);
                    position: relative;
                    overflow: hidden;
                    border: 1px solid var(--border-color);
                }

                .toast-success { border-left: 4px solid var(--success) !important; }
                .toast-error { border-left: 4px solid var(--danger) !important; }
                .toast-info { border-left: 4px solid var(--primary) !important; }

                .toast-icon { margin-right: 0.75rem; font-size: 1.25rem; }
                .toast-message { flex: 1; font-size: 0.875rem; font-weight: 600; }
                
                .toast-close {
                    background: none;
                    border: none;
                    color: var(--text-secondary);
                    font-size: 1.25rem;
                    cursor: pointer;
                    padding: 0 0.5rem;
                }
                .toast-close:hover { color: var(--text-primary); }

                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

const ToastContainer = ({ toasts, removeToast }) => {
    if (!toasts.length) return null;

    return (
        <div className="toast-container-fixed">
            {toasts.map(toast => (
                <Toast
                    key={toast.id}
                    {...toast}
                    onClose={removeToast}
                />
            ))}
            <style>{`
                .toast-container-fixed {
                    position: fixed;
                    top: 1rem;
                    right: 1rem;
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                
                @media (max-width: 768px) {
                    .toast-container-fixed {
                        top: auto;
                        bottom: 1rem;
                        right: 1rem;
                        left: 1rem;
                    }
                    .toast { width: 100%; min-width: auto; }
                }
            `}</style>
        </div>
    );
};

export default ToastContainer;
