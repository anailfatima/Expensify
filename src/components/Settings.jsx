import React, { useState } from 'react';

const Settings = ({
    fullName,
    email,
    onUpdateProfile,
    onLogout,
    addNotification,
    settings,
    updateSetting
}) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editFormData, setEditFormData] = useState({ name: fullName, email: email });

    const handleToggle = (key) => {
        updateSetting(key, !settings[key]);
    };

    const handleProfileUpdate = (e) => {
        e.preventDefault();
        onUpdateProfile(editFormData.name, editFormData.email);
        setIsEditModalOpen(false);
        addNotification('Profile updated successfully', 'success');
    };

    return (
        <div className="settings-content">
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
                <p className="text-gray-500">Manage your preferences and account</p>
            </div>

            <div className="settings-grid">
                {/* Column 1 */}
                <div className="settings-column">
                    {/* Profile Settings */}
                    <div className="card settings-card">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold">Profile Settings</h3>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => setIsEditModalOpen(true)}
                            >
                                Edit Profile
                            </button>
                        </div>
                        <div className="profile-info">
                            <div className="info-group">
                                <label>Name</label>
                                <div className="info-value">{fullName}</div>
                            </div>
                            <div className="info-group">
                                <label>Email</label>
                                <div className="info-value text-muted">{email}</div>
                            </div>
                        </div>
                    </div>

                    {/* Expense Preferences */}
                    <div className="card settings-card">
                        <h3 className="text-lg font-bold mb-6">Expense Preferences</h3>
                        <div className="settings-list">
                            <div className="settings-item">
                                <div className="settings-info">
                                    <div className="settings-label">Monthly budget alerts</div>
                                    <div className="settings-desc">Receive alerts when reaching 80% of budget</div>
                                </div>
                                <label className="toggle">
                                    <input
                                        type="checkbox"
                                        checked={settings.budgetAlerts}
                                        onChange={() => handleToggle('budgetAlerts')}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                            <div className="settings-item">
                                <div className="settings-info">
                                    <div className="settings-label">Overspending notifications</div>
                                    <div className="settings-desc">Alerts for high-value individual transactions</div>
                                </div>
                                <label className="toggle">
                                    <input
                                        type="checkbox"
                                        checked={settings.overspendingNotifs}
                                        onChange={() => handleToggle('overspendingNotifs')}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                            <div className="settings-item" style={{ paddingTop: '1.5rem' }}>
                                <div className="settings-info">
                                    <div className="settings-label">Default currency</div>
                                </div>
                                <select
                                    className="input-field"
                                    style={{ width: 'auto', margin: 0 }}
                                    value={settings.currency}
                                    onChange={(e) => updateSetting('currency', e.target.value)}
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="PKR">PKR (Rs.)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Column 2 */}
                <div className="settings-column">
                    {/* Notification Toggles */}
                    <div className="card settings-card">
                        <h3 className="text-lg font-bold mb-6">Notification Settings</h3>
                        <div className="settings-list">
                            <div className="settings-item">
                                <div className="settings-info">
                                    <div className="settings-label">Expense added</div>
                                    <div className="settings-desc">Show toast when an expense is added</div>
                                </div>
                                <label className="toggle">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifAdded}
                                        onChange={() => handleToggle('notifAdded')}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                            <div className="settings-item">
                                <div className="settings-info">
                                    <div className="settings-label">Expense deleted</div>
                                    <div className="settings-desc">Show toast when an expense is deleted</div>
                                </div>
                                <label className="toggle">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifDeleted}
                                        onChange={() => handleToggle('notifDeleted')}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                            <div className="settings-item">
                                <div className="settings-info">
                                    <div className="settings-label">Budget reminders</div>
                                    <div className="settings-desc">Weekly log reminders</div>
                                </div>
                                <label className="toggle">
                                    <input
                                        type="checkbox"
                                        checked={settings.notifReminder}
                                        onChange={() => handleToggle('notifReminder')}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Appearance */}
                    <div className="card settings-card">
                        <h3 className="text-lg font-bold mb-6">Appearance</h3>
                        <div className="settings-list">
                            <div className="settings-item">
                                <div className="settings-info">
                                    <div className="settings-label">Dark Mode</div>
                                    <div className="settings-desc">Switch to a darker theme</div>
                                </div>
                                <label className="toggle">
                                    <input
                                        type="checkbox"
                                        checked={settings.darkMode}
                                        onChange={() => handleToggle('darkMode')}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                            <div className="settings-item">
                                <div className="settings-info">
                                    <div className="settings-label">Collapse sidebar by default</div>
                                    <div className="settings-desc">More workspace by default</div>
                                </div>
                                <label className="toggle">
                                    <input
                                        type="checkbox"
                                        checked={settings.sidebarCollapsedByDefault}
                                        onChange={() => handleToggle('sidebarCollapsedByDefault')}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Account Actions */}
                    <div className="card settings-card">
                        <h3 className="text-lg font-bold mb-6">Account</h3>
                        <div className="flex flex-col gap-4">
                            <button className="btn btn-secondary w-full" onClick={onLogout}>
                                Log out
                            </button>
                            <button
                                className="btn w-full"
                                style={{ backgroundColor: '#FEE2E2', color: '#B91C1C' }}
                                onClick={() => addNotification('Delete account feature is currently disabled', 'info')}
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {isEditModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Edit Profile</h3>
                            <button className="close-btn" onClick={() => setIsEditModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleProfileUpdate}>
                            <div className="input-group">
                                <label className="input-label">FullName</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={editFormData.name}
                                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Email Address</label>
                                <input
                                    type="email"
                                    className="input-field"
                                    value={editFormData.email}
                                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .settings-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 2rem;
                    margin-top: 1rem;
                }

                .settings-column {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }

                .settings-card {
                    padding: 2rem; /* More breathable padding */
                }

                @media (max-width: 1024px) {
                    .settings-grid {
                        grid-template-columns: 1fr;
                        gap: 1.5rem;
                    }
                    .settings-column {
                        gap: 1.5rem;
                    }
                }

                .profile-info {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .info-group label {
                    display: block;
                    font-size: 0.75rem;
                    color: var(--text-secondary);
                    font-weight: 600;
                    text-transform: uppercase;
                    margin-bottom: 0.5rem;
                }

                .info-value {
                    font-size: 1.125rem;
                    font-weight: 500;
                    color: var(--text-primary);
                }

                .settings-list {
                    display: flex;
                    flex-direction: column;
                }

                .settings-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1rem 0; /* Increased padding from 0.75rem */
                    border-bottom: 1px solid var(--border-color);
                }

                .settings-item:last-child {
                    border-bottom: none;
                }

                .settings-label {
                    font-weight: 600;
                    font-size: 1rem;
                    color: var(--text-primary);
                }

                .settings-desc {
                    font-size: 0.875rem;
                    color: var(--text-secondary);
                    margin-top: 0.25rem;
                }

                .btn-sm {
                    padding: 0.5rem 1rem;
                    font-size: 0.875rem;
                }

                /* Toggle Switch Styling */
                .toggle {
                    position: relative;
                    display: inline-block;
                    width: 44px;
                    height: 24px;
                }

                .toggle input {
                    opacity: 0;
                    width: 0;
                    height: 0;
                }

                .slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: #E5E7EB;
                    transition: .3s;
                    border-radius: 24px;
                }

                .slider:before {
                    position: absolute;
                    content: "";
                    height: 18px;
                    width: 18px;
                    left: 3px;
                    bottom: 3px;
                    background-color: white;
                    transition: .3s;
                    border-radius: 50%;
                    box-shadow: 0 1px 2px rgba(0,0,0,0.1);
                }

                input:checked + .slider {
                    background-color: var(--primary);
                }

                input:checked + .slider:before {
                    transform: translateX(20px);
                }

                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.5);
                    backdrop-filter: blur(4px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    animation: fadeIn 0.2s ease;
                }

                .modal-content {
                    background: var(--card-bg);
                    padding: 2rem;
                    border-radius: var(--radius-lg);
                    width: 100%;
                    max-width: 450px;
                    box-shadow: var(--shadow-lg);
                    animation: scaleUp 0.2s ease;
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }

                .modal-header h3 {
                    margin: 0;
                    font-size: 1.25rem;
                }

                .close-btn {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: var(--text-secondary);
                }

                .modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 1rem;
                    margin-top: 2rem;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes scaleUp {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default Settings;
