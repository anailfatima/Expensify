import React from 'react';

const Sidebar = ({ activeTab, setActiveTab, isMobileOpen, closeMobileSidebar, user, isCollapsed, onLogout }) => {
  const [showProfile, setShowProfile] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'expenses', label: 'Expenses', icon: '💰' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`mobile-overlay ${isMobileOpen ? 'open' : ''}`}
        onClick={closeMobileSidebar}
      ></div>

      <aside className={`sidebar ${isMobileOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="app-logo">
            <span className="logo-icon-sm">💸</span>
            {!isCollapsed && <span className="app-name">Expenseify</span>}
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                if (window.innerWidth < 768) closeMobileSidebar();
              }}
              title={isCollapsed ? item.label : ''}
            >
              <span className="nav-icon">{item.icon}</span>
              {!isCollapsed && <span className="nav-label">{item.label}</span>}
              {activeTab === item.id && <div className="active-indicator" />}
            </button>
          ))}
        </nav>

        <div
          className="user-profile"
          onClick={() => !isCollapsed && setShowProfile(!showProfile)}
          title={isCollapsed ? (user?.name || 'User') : ''}
        >
          <div className="avatar">{user?.name?.charAt(0) || 'U'}</div>
          {!isCollapsed && (
            <div className="user-info">
              <div className="user-name">{user?.name || 'User'}</div>
              <div className="user-email">{user?.email || 'user@example.com'}</div>
            </div>
          )}
        </div>

        {showProfile && !isCollapsed && (
          <>
            <div className="profile-backdrop" onClick={() => setShowProfile(false)} />
            <div className="profile-popover">
              <div className="popover-header">
                <span className="popover-avatar">{user?.name?.charAt(0) || 'U'}</span>
                <div className="popover-user-details">
                  <p className="popover-name">{user?.name || 'User'}</p>
                  <p className="popover-email">{user?.email || 'user@example.com'}</p>
                </div>
              </div>
              <div className="popover-content">
                <p>Role: Admin</p>
                <p>Joined: Jan 2026</p>
              </div>
              <button
                className="logout-btn"
                onClick={onLogout}
              >
                <span style={{ fontSize: '1.1rem' }}></span> Logout
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Vertical Divider */}
      <div className={`vertical-divider ${isMobileOpen ? 'hide-mobile' : ''} ${isCollapsed ? 'collapsed' : ''}`}></div>

      <style>{`
        .sidebar {
          width: 260px;
          background-color: var(--sidebar-bg);
          color: var(--sidebar-text);
          height: 100vh;
          display: flex;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 50;
          transition: width 0.3s ease, transform 0.3s ease;
        }

        .sidebar.collapsed {
            width: 80px;
        }
        
        .sidebar-header {
          height: 64px;
          padding: 0 1.5rem;
          display: flex;
          align-items: center;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          justify-content: center; /* Center content */
        }

        .sidebar.collapsed .sidebar-header {
            padding: 0;
        }

        .vertical-divider {
            position: fixed;
            left: 260px;
            top: 0;
            bottom: 0;
            width: 1px;
            background-color: rgba(255,255,255,0.1); 
            z-index: 45; /* Below sidebar (50) but above content */
            transition: left 0.3s ease;
        }
        
        .vertical-divider.collapsed {
            left: 80px;
        }

        .app-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-weight: 700;
          font-size: 1.25rem;
          color: white;
          width: 100%;
        }
        
        .sidebar.collapsed .app-logo {
            justify-content: center;
            gap: 0;
        }

        .logo-icon-sm {
          font-size: 1.5rem;
        }

        .sidebar-nav {
          flex: 1;
          padding: 1.5rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          color: #9CA3AF;
          background: transparent;
          border: none;
          width: 100%;
          text-align: left;
          transition: all 0.2s;
          position: relative;
          white-space: nowrap;
        }
        
        .sidebar.collapsed .nav-item {
            justify-content: center;
            padding: 0.75rem 0;
        }

        .nav-item:hover {
          background-color: rgba(255,255,255,0.05);
          color: white;
        }

        .nav-item.active {
          background-color: rgba(79, 70, 229, 0.1);
          color: #818CF8;
        }

        .nav-icon {
          margin-right: 0.75rem;
          font-size: 1.25rem;
        }
        
        .sidebar.collapsed .nav-icon {
            margin-right: 0;
        }

        .nav-label {
          font-weight: 500;
        }

        .active-indicator {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 20px;
          background-color: #818CF8;
          border-top-left-radius: 3px;
          border-bottom-left-radius: 3px;
        }

        .user-profile {
          padding: 1.5rem;
          border-top: 1px solid rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        
        .sidebar.collapsed .user-profile {
            justify-content: center;
            padding: 1.5rem 0;
        }
        
        .user-profile:hover {
            background-color: rgba(255,255,255,0.05);
        }

        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-color: var(--primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.875rem;
          min-width: 40px;
        }

        .user-info {
          overflow: hidden;
        }

        .user-name {
          color: white;
          font-size: 0.875rem;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-email {
          color: #9CA3AF;
          font-size: 0.75rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Profile Popover */
        .profile-popover {
            position: fixed;
            bottom: 80px;
            left: 20px;
            width: 240px;
            background: var(--card-bg);
            color: var(--text-primary);
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            padding: 1rem;
            z-index: 100;
            border: 1px solid var(--border-color);
            animation: fadeIn 0.1s ease-out;
        }

        .popover-header {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1rem;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 0.5rem;
        }

        .popover-avatar {
             width: 36px;
             height: 36px;
             border-radius: 50%;
             background-color: var(--primary);
             color: white;
             display: flex;
             align-items: center;
             justify-content: center;
             font-weight: bold;
        }

        .popover-name { font-weight: bold; font-size: 0.9rem; }
        .popover-email { font-size: 0.75rem; color: var(--text-secondary); }
        .popover-content { font-size: 0.85rem; color: var(--text-primary); }
        
        .profile-backdrop {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            z-index: 90;
        }

        /* Mobile styling */
        .mobile-overlay {
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 40;
          opacity: 0;
          transition: opacity 0.3s;
        }
        
        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
            width: 260px; /* Always full width on mobile when open */
          }
          .sidebar.open {
            transform: translateX(0);
          }
          .mobile-overlay.open {
            display: block;
            opacity: 1;
          }
          .vertical-divider {
              display: none; 
          }
          /* Reset collapse state variables on mobile if they persist */
          .sidebar.collapsed { width: 260px; }
          .sidebar.collapsed .sidebar-header { padding: 0 1.5rem; }
          .sidebar.collapsed .app-logo { justify-content: flex-start; gap: 0.75rem; }
          .sidebar.collapsed .nav-item { justify-content: flex-start; padding: 0.75rem 1rem; }
          .sidebar.collapsed .nav-icon { margin-right: 0.75rem; }
          .sidebar.collapsed .user-profile { justify-content: flex-start; padding: 1.5rem; }
        }

        .logout-btn {
            width: 100%;
            margin-top: 0.75rem;
            background-color: #FEE2E2;
            color: #EF4444;
            border: 1px solid #FCA5A5;
            padding: 0.625rem;
            font-size: 0.875rem;
            font-weight: 600;
            border-radius: var(--radius-md);
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            cursor: pointer;
        }

        .logout-btn:hover {
            background-color: #EF4444;
            color: white;
            border-color: #EF4444;
            transform: translateY(-1px);
            box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.2);
        }

        body.dark-mode .logout-btn {
            background-color: rgba(239, 68, 68, 0.1);
            border-color: rgba(239, 68, 68, 0.2);
        }
        
        body.dark-mode .logout-btn:hover {
            background-color: #EF4444;
        }
      `}</style>
    </>
  );
};

export default Sidebar;
