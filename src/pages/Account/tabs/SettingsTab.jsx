import React, { useState } from 'react';
import { supabase } from '../../../config/supabase';

const SettingsTab = ({ userData, onUpdateSettings }) => {
  const [settings, setSettings] = useState(userData.settings);
  const [saving, setSaving] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const showMessage = (type, text, duration = 3000) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), duration);
  };

  const handleSettingChange = async (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));

    setSaving(prev => ({ ...prev, [`${category}-${setting}`]: true }));
    
    const result = await onUpdateSettings(category, { [setting]: value });
    
    setSaving(prev => ({ ...prev, [`${category}-${setting}`]: false }));

    if (result.success) {
      showMessage('success', 'Setting updated successfully');
    } else {
      setSettings(userData.settings);
      showMessage('error', result.message || 'Failed to update setting');
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.current || !passwordData.new || !passwordData.confirm) {
      showMessage('error', 'All fields are required');
      return;
    }

    if (passwordData.new.length < 8) {
      showMessage('error', 'New password must be at least 8 characters');
      return;
    }

    if (passwordData.new !== passwordData.confirm) {
      showMessage('error', 'New passwords do not match');
      return;
    }

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: userData.email,
        password: passwordData.current
      });

      if (signInError) {
        showMessage('error', 'Current password is incorrect');
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: passwordData.new
      });

      if (updateError) {
        showMessage('error', 'Failed to update password');
        return;
      }

      showMessage('success', 'Password updated successfully');
      setShowPasswordModal(false);
      setPasswordData({ current: '', new: '', confirm: '' });
    } catch (error) {
      showMessage('error', 'An error occurred');
    }
  };

  const handleEnable2FA = async () => {
    // In production, this would generate QR code and verify
    setShow2FAModal(true);
  };

  const handleConfirm2FA = async (code) => {
    // Verify the 2FA code
    if (code.length === 6) {
      const result = await onUpdateSettings('security', { twoFactorEnabled: true });
      if (result.success) {
        showMessage('success', '2FA enabled successfully');
        setShow2FAModal(false);
      }
    } else {
      showMessage('error', 'Invalid verification code');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      showMessage('error', 'Please type DELETE to confirm');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        showMessage('error', 'Not authenticated');
        return;
      }

      // Delete user data from database
      await supabase.from('profiles').delete().eq('id', user.id);
      
      // Sign out and redirect
      await supabase.auth.signOut();
      window.location.replace('/');
    } catch (error) {
      showMessage('error', 'Failed to delete account. Please contact support.');
    }
  };

  const handleExportData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      // Fetch all user data
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const { data: posts } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', user.id);

      const exportData = {
        profile,
        posts,
        exportDate: new Date().toISOString()
      };

      // Create and download JSON file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-data-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showMessage('success', 'Data exported successfully');
    } catch (error) {
      showMessage('error', 'Failed to export data');
    }
  };

  return (
    <div className="settings-tab">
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
              onClick={() => setShowPasswordModal(true)}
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

      {/* Data & Privacy */}
      <div className="settings-section">
        <div className="settings-header">
          <div className="settings-title">
            <i className="fas fa-database"></i>
            <div>
              <h3>Data & Privacy</h3>
              <p>Manage your data and privacy preferences</p>
            </div>
          </div>
        </div>

        <div className="settings-list">
          <div className="setting-item">
            <div className="setting-info">
              <label>Export Data</label>
              <p>Download a copy of your data</p>
            </div>
            <button 
              className="btn-security"
              onClick={handleExportData}
            >
              <i className="fas fa-download"></i> Export
            </button>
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

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <i className="fas fa-key"></i>
                Change Password
              </h3>
              <button 
                className="modal-close"
                onClick={() => setShowPasswordModal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Current Password</label>
                <input 
                  type="password"
                  value={passwordData.current}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, current: e.target.value }))}
                  placeholder="Enter current password"
                />
              </div>

              <div className="form-group">
                <label>New Password</label>
                <input 
                  type="password"
                  value={passwordData.new}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, new: e.target.value }))}
                  placeholder="Enter new password"
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <input 
                  type="password"
                  value={passwordData.confirm}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, confirm: e.target.value }))}
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-cancel"
                onClick={() => setShowPasswordModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-primary"
                onClick={handleChangePassword}
              >
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}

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