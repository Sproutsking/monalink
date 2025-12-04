// ============================================================================
// PAGES/ACCOUNT/TABS/SETTINGSTAB.JSX
// User Settings & Preferences
// ============================================================================

import React, { useState } from 'react';

const SettingsTab = ({ userData, onUpdateSettings }) => {
  const [settings, setSettings] = useState(userData.settings);
  const [saving, setSaving] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleSettingChange = async (category, setting, value) => {
    // Update local state immediately for responsive UI
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));

    // Save to backend
    setSaving(prev => ({ ...prev, [`${category}-${setting}`]: true }));
    
    const result = await onUpdateSettings(category, { [setting]: value });
    
    setSaving(prev => ({ ...prev, [`${category}-${setting}`]: false }));

    if (result.success) {
      setMessage({ type: 'success', text: 'Setting updated successfully' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } else {
      // Revert on error
      setSettings(userData.settings);
      setMessage({ type: 'error', text: result.message });
    }
  };

  const handleEnable2FA = async () => {
    // TODO: Implement 2FA setup flow
    // This would typically:
    // 1. Generate QR code for authenticator app
    // 2. Ask user to scan and verify
    // 3. Enable 2FA on backend
    setMessage({ 
      type: 'info', 
      text: 'Two-factor authentication setup coming soon!' 
    });
  };

  const handleChangePassword = async () => {
    // TODO: Implement password change flow
    // This would typically open a modal with:
    // - Current password field
    // - New password field
    // - Confirm password field
    setMessage({ 
      type: 'info', 
      text: 'Password change modal coming soon!' 
    });
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      setMessage({ type: 'error', text: 'Please type DELETE to confirm' });
      return;
    }

    // TODO: Implement account deletion
    // const response = await fetch('/api/user/delete', {
    //   method: 'DELETE',
    //   headers: {
    //     'Authorization': `Bearer ${localStorage.getItem('token')}`,
    //   }
    // });
    
    setMessage({ 
      type: 'info', 
      text: 'Account deletion is temporarily disabled. Contact support.' 
    });
    setShowDeleteModal(false);
    setDeleteConfirmText('');
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="settings-tab">
      {/* Status Message */}
      {message.text && (
        <div className={`settings-message ${message.type}`}>
          <i className={`fas fa-${
            message.type === 'success' ? 'check-circle' : 
            message.type === 'error' ? 'exclamation-circle' : 
            'info-circle'
          }`}></i>
          {message.text}
        </div>
      )}

      {/* Privacy Settings */}
      <div className="settings-section">
        <div className="settings-header">
          <div className="settings-title">
            <i className="fas fa-shield-alt"></i>
            <div>
              <h3>Privacy</h3>
              <p>Control who can see your content and interact with you</p>
            </div>
          </div>
        </div>

        <div className="settings-list">
          <div className="setting-item">
            <div className="setting-info">
              <label>Profile Visibility</label>
              <p>Who can view your profile</p>
            </div>
            <select 
              value={settings.privacy.profileVisibility}
              onChange={(e) => handleSettingChange('privacy', 'profileVisibility', e.target.value)}
              className="setting-select"
            >
              <option value="public">Public - Anyone</option>
              <option value="followers">Followers Only</option>
              <option value="private">Private - Only Me</option>
            </select>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Show Email Address</label>
              <p>Display your email on your profile</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.privacy.showEmail}
                onChange={(e) => handleSettingChange('privacy', 'showEmail', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Show Wallet Address</label>
              <p>Display your wallet address publicly</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.privacy.showWallet}
                onChange={(e) => handleSettingChange('privacy', 'showWallet', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Allow Messages From</label>
              <p>Who can send you direct messages</p>
            </div>
            <select 
              value={settings.privacy.allowMessages}
              onChange={(e) => handleSettingChange('privacy', 'allowMessages', e.target.value)}
              className="setting-select"
            >
              <option value="everyone">Everyone</option>
              <option value="followers">Followers Only</option>
              <option value="none">No One</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="settings-section">
        <div className="settings-header">
          <div className="settings-title">
            <i className="fas fa-bell"></i>
            <div>
              <h3>Notifications</h3>
              <p>Manage how you receive notifications</p>
            </div>
          </div>
        </div>

        <div className="settings-list">
          <div className="setting-item">
            <div className="setting-info">
              <label>Email Notifications</label>
              <p>Receive notifications via email</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.notifications.email}
                onChange={(e) => handleSettingChange('notifications', 'email', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Push Notifications</label>
              <p>Receive push notifications in browser</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.notifications.push}
                onChange={(e) => handleSettingChange('notifications', 'push', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-divider"></div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Likes & Reactions</label>
              <p>When someone likes your post</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.notifications.likes}
                onChange={(e) => handleSettingChange('notifications', 'likes', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Comments</label>
              <p>When someone comments on your post</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.notifications.comments}
                onChange={(e) => handleSettingChange('notifications', 'comments', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>New Followers</label>
              <p>When someone follows you</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.notifications.follows}
                onChange={(e) => handleSettingChange('notifications', 'follows', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Direct Messages</label>
              <p>When you receive a new message</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.notifications.messages}
                onChange={(e) => handleSettingChange('notifications', 'messages', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-divider"></div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Marketing & Updates</label>
              <p>Product updates and promotional content</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.notifications.marketing}
                onChange={(e) => handleSettingChange('notifications', 'marketing', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="settings-section">
        <div className="settings-header">
          <div className="settings-title">
            <i className="fas fa-lock"></i>
            <div>
              <h3>Security</h3>
              <p>Keep your account safe and secure</p>
            </div>
          </div>
        </div>

        <div className="settings-list">
          <div className="setting-item">
            <div className="setting-info">
              <label>Two-Factor Authentication</label>
              <p>Add an extra layer of security to your account</p>
              {settings.security.twoFactorEnabled && (
                <span className="security-badge enabled">
                  <i className="fas fa-check-circle"></i>
                  Enabled
                </span>
              )}
            </div>
            <button 
              className={`btn-security ${settings.security.twoFactorEnabled ? 'enabled' : ''}`}
              onClick={handleEnable2FA}
            >
              {settings.security.twoFactorEnabled ? 'Manage' : 'Enable'}
            </button>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Password</label>
              <p>Change your account password</p>
            </div>
            <button 
              className="btn-security"
              onClick={handleChangePassword}
            >
              Change Password
            </button>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Login Alerts</label>
              <p>Get notified of new login attempts</p>
            </div>
            <label className="toggle-switch">
              <input 
                type="checkbox"
                checked={settings.security.loginAlerts}
                onChange={(e) => handleSettingChange('security', 'loginAlerts', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label>Session Timeout</label>
              <p>Auto logout after inactivity (minutes)</p>
            </div>
            <select 
              value={settings.security.sessionTimeout}
              onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
              className="setting-select"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
              <option value="0">Never</option>
            </select>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="settings-section danger-zone">
        <div className="settings-header">
          <div className="settings-title">
            <i className="fas fa-exclamation-triangle"></i>
            <div>
              <h3>Danger Zone</h3>
              <p>Irreversible and destructive actions</p>
            </div>
          </div>
        </div>

        <div className="settings-list">
          <div className="setting-item danger">
            <div className="setting-info">
              <label>Delete Account</label>
              <p>Permanently delete your account and all data</p>
            </div>
            <button 
              className="btn-danger"
              onClick={() => setShowDeleteModal(true)}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content danger" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <i className="fas fa-exclamation-triangle"></i>
                Delete Account
              </h3>
              <button 
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="modal-body">
              <div className="warning-box">
                <p><strong>Warning:</strong> This action cannot be undone!</p>
                <ul>
                  <li>All your posts and content will be permanently deleted</li>
                  <li>Your profile and username will be removed</li>
                  <li>You will lose access to all your messages</li>
                  <li>Your wallet connections will be removed</li>
                </ul>
              </div>

              <div className="form-group">
                <label>Type <strong>DELETE</strong> to confirm:</label>
                <input 
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  className="confirm-input"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-cancel"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText('');
                }}
              >
                Cancel
              </button>
              <button 
                className="btn-danger"
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE'}
              >
                Delete My Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsTab;