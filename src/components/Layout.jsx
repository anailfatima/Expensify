import React, { useState } from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children, fullName, email, activeTab, setActiveTab, sidebarCollapsedByDefault, onLogout, inboxNotifications = [], markInboxAsRead, clearInbox, dismissInboxItem }) => {
    // activeTab and setActiveTab now passed dynamically
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(sidebarCollapsedByDefault);

    // Sync sidebar state with settings prop
    React.useEffect(() => {
        setIsSidebarCollapsed(sidebarCollapsedByDefault);
    }, [sidebarCollapsedByDefault]);

    // Inbox notifications are now controlled via props from App.jsx
    const unreadCount = inboxNotifications.filter(n => !n.isRead).length;

    // Monthly Reminder Logic
    React.useEffect(() => {
        const lastLoginMonth = localStorage.getItem('last_notif_month');
        const currentMonth = new Date().toISOString().substring(0, 7);

        if (lastLoginMonth !== currentMonth) {
            localStorage.setItem('last_notif_month', currentMonth);
            const date = new Date();
            const monthLabel = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            // Note: We can't call addInboxNotification directly here unless we pass it, 
            // but we can check if it's the first render of the month for this session.
            // Actually, better to just rely on App.jsx for this, but the requirement specifically 
            // mentioned a "New month started" notification. 
            // Since we're doing "Logic-only", I'll stick to props for adding.
        }
    }, []);

    const handleMarkAsRead = (id) => {
        markInboxAsRead(id);
    };

    const handleClearAll = () => {
        clearInbox();
    };

    const handleDismiss = (e, id) => {
        e.stopPropagation();
        dismissInboxItem(id);
    };

    return (
        <div className="layout">
            <Sidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isMobileOpen={isMobileSidebarOpen}
                closeMobileSidebar={() => setIsMobileSidebarOpen(false)}
                user={{ name: fullName, email: email }}
                isCollapsed={isSidebarCollapsed}
                onLogout={onLogout}
            />

            <main className={`main-content ${isSidebarCollapsed ? 'collapsed' : ''}`}>
                <header className="top-header">
                    <div className="flex items-center">
                        <button
                            className="hamburger-btn mobile-only"
                            onClick={() => setIsMobileSidebarOpen(true)}
                        >
                            ☰
                        </button>
                        <button
                            className="hamburger-btn desktop-only"
                            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                            title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                        >
                            ☰
                        </button>
                        <h1 className="header-title ml-4">
                            Welcome back, {fullName || 'User'}
                        </h1>
                    </div>

                    <div className="header-actions">
                        <div style={{ position: 'relative' }}>
                            <button
                                className="icon-btn"
                                onClick={() => setShowNotifications(!showNotifications)}
                            >
                                🔔
                                {unreadCount > 0 && (
                                    <span className="notification-badge">{unreadCount}</span>
                                )}
                            </button>
                            {showNotifications && (
                                <>
                                    <div
                                        className="notification-backdrop"
                                        onClick={() => setShowNotifications(false)}
                                    />
                                    <div className="notification-popover">
                                        <div className="notif-header">
                                            <h4>Notifications</h4>
                                            {inboxNotifications.length > 0 && (
                                                <button className="clear-all-btn" onClick={handleClearAll}>
                                                    Clear all
                                                </button>
                                            )}
                                        </div>
                                        <div className="notif-list custom-scrollbar">
                                            {inboxNotifications.length > 0 ? (
                                                inboxNotifications.map(notification => (
                                                    <div
                                                        key={notification.id}
                                                        className={`notif-item ${!notification.isRead ? 'unread' : ''}`}
                                                        onClick={() => handleMarkAsRead(notification.id)}
                                                        style={{ position: 'relative' }}
                                                    >
                                                        <div className="notif-title-row">
                                                            <div className="flex items-center">
                                                                <span className={`notif-dot ${notification.type}`}></span>
                                                                <span className="notif-title">{notification.title}</span>
                                                            </div>
                                                            <button
                                                                className="notif-dismiss"
                                                                onClick={(e) => handleDismiss(e, notification.id)}
                                                                title="Dismiss"
                                                            >
                                                                &times;
                                                            </button>
                                                        </div>
                                                        <div className="notif-message">{notification.message}</div>
                                                        <div className="notif-time">{notification.time}</div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="p-4 text-center text-gray-400 text-sm" style={{ color: 'var(--text-secondary)' }}>No notifications</div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <div className="content-scroll">
                    {children}
                </div>
            </main>

            <style>{`
        .layout {
          display: flex;
          height: 100vh;
          overflow: hidden;
        }

        .main-content {
          flex: 1;
          margin-left: 260px; /* Sidebar width */
          display: flex;
          flex-direction: column;
          background-color: var(--bg-body);
          transition: margin-left 0.3s ease;
        }

        .main-content.collapsed {
            margin-left: 80px;
        }

        .top-header {
          height: 64px;
          background-color: var(--sidebar-bg); /* Unify with sidebar */
          color: white; /* Text color for dark bg */
          border-bottom: 1px solid rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.5rem;
          position: sticky;
          top: 0;
          z-index: 20;
        }

        .hamburger-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: white;
          padding: 0;
          margin-right: 1rem;
          line-height: 1;
        }
        
        .desktop-only { display: block; }
        .mobile-only { display: none; }

        .header-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: white;
        }

        .header-actions {
            display: flex;
            gap: 1rem;
        }

        .icon-btn {
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: var(--radius-md);
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: var(--transition);
            color: white;
            cursor: pointer;
            position: relative;
        }
        
        .icon-btn:hover {
            background-color: rgba(255, 255, 255, 0.2);
        }

        .notification-badge {
            position: absolute;
            top: -5px;
            right: -5px;
            background-color: var(--danger, #EF4444);
            color: white;
            font-size: 0.7rem;
            font-weight: bold;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid var(--sidebar-bg); /* Match header bg */
        }

        /* Notification styles */
        .notification-popover {
            position: absolute;
            top: 120%;
            right: 0;
            width: 320px;
            background: var(--card-bg);
            color: var(--text-primary);
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 50;
            border: 1px solid var(--border-color);
            display: flex;
            flex-direction: column;
            max-height: 400px;
        }

        .notif-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.75rem 1rem;
            border-bottom: 1px solid var(--border-color);
        }

        .notif-header h4 {
            font-size: 0.9rem;
            font-weight: 600;
            margin: 0;
        }

        .clear-all-btn {
            background: none;
            border: none;
            color: var(--danger, #EF4444);
            font-size: 0.75rem;
            font-weight: 600;
            cursor: pointer;
            transition: color 0.2s;
            padding: 0;
        }

        .clear-all-btn:hover {
            color: #DC2626;
            text-decoration: underline;
        }

        .notif-list {
            overflow-y: auto;
            flex: 1;
        }

        .notif-item {
            padding: 0.75rem 1rem;
            border-bottom: 1px solid var(--border-color);
            cursor: pointer;
            transition: background-color 0.2s;
        }

        .notif-item:hover {
            background-color: rgba(79, 70, 229, 0.05);
        }
        
        .notif-item.unread {
            background-color: rgba(79, 70, 229, 0.1);
        }

        .notif-item:last-child {
            border-bottom: none;
        }

        .notif-title-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 0.25rem;
        }

        .notif-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-right: 0.5rem;
            display: inline-block;
        }
        .notif-dot.alert { background-color: var(--danger, #EF4444); }
        .notif-dot.info { background-color: var(--primary, #4F46E5); }
        .notif-dot.success { background-color: var(--success, #10B981); }
        .notif-dot.reminder { background-color: #F59E0B; }

        .notif-title {
            font-weight: 600;
            font-size: 0.85rem;
            flex: 1;
        }

        .notif-time {
            font-size: 0.7rem;
            color: var(--text-secondary);
        }

        .notif-message {
            font-size: 0.8rem;
            color: var(--text-primary);
            padding-left: 1rem; /* Indent to align with text */
            line-height: 1.3;
            margin-bottom: 0.25rem;
            opacity: 0.9;
        }

        .notif-dismiss {
            background: none;
            border: none;
            color: var(--text-muted);
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0 0.25rem;
            line-height: 1;
            transition: color 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .notif-dismiss:hover {
            color: var(--danger, #EF4444);
        }
        
        .notification-backdrop {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            z-index: 40;
            cursor: default;
        }

        .content-scroll {
          flex: 1;
          overflow-y: auto;
          padding: 2rem;
        }
        
        .ml-4 { margin-left: 1rem; }
        .flex { display: flex; }
        .items-center { align-items: center; }

        @media (max-width: 768px) {
          .main-content {
            margin-left: 0;
          }
          .main-content.collapsed {
             margin-left: 0; /* No collapse on mobile */
          }
          .mobile-only {
            display: block;
          }
          .desktop-only {
            display: none;
          }
          .content-scroll {
            padding: 1rem;
          }
        }
      `}</style>
        </div>
    );
};

export default Layout;
