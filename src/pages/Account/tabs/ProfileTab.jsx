// ============================================================================
// PAGES/ACCOUNT/TABS/PROFILETAB.JSX
// User Profile Management
// ============================================================================

import React, { useState, useRef } from 'react';
import { logout } from '../../../services/authService';

const ProfileTab = ({ userData, onUpdateProfile, onUploadAvatar, onUploadBanner }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState({ ...userData });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleEdit = () => {
    setIsEditing(true);
    setEditedData({ ...userData });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedData({ ...userData });
    setMessage({ type: '', text: '' });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    // Validation
    if (!editedData.username || editedData.username.length < 3) {
      setMessage({ type: 'error', text: 'Username must be at least 3 characters' });
      setSaving(false);
      return;
    }

    if (!editedData.email || !editedData.email.includes('@')) {
      setMessage({ type: 'error', text: 'Please enter a valid email' });
      setSaving(false);
      return;
    }

    const result = await onUpdateProfile({
      username: editedData.username,
      displayName: editedData.displayName,
      bio: editedData.bio,
      location: editedData.location,
      website: editedData.website
    });

    setSaving(false);

    if (result.success) {
      setIsEditing(false);
      setMessage({ type: 'success', text: result.message });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  const handleInputChange = (field, value) => {
    setEditedData(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please upload an image file' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setMessage({ type: 'error', text: 'Image must be smaller than 5MB' });
      return;
    }

    setSaving(true);
    const result = await onUploadAvatar(file);
    setSaving(false);

    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please upload an image file' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setMessage({ type: 'error', text: 'Image must be smaller than 10MB' });
      return;
    }

    setSaving(true);
    const result = await onUploadBanner(file);
    setSaving(false);

    if (result.success) {
      setMessage({ type: 'success', text: result.message });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  const copyWalletAddress = () => {
    navigator.clipboard.writeText(userData.walletAddress);
    setMessage({ type: 'success', text: 'Wallet address copied!' });
    setTimeout(() => setMessage({ type: '', text: '' }), 2000);
  };

  const handleLogout = async () => {
    try {
      // Clear storage immediately
      localStorage.clear();
      sessionStorage.clear();
      
      // Call logout to clear Supabase session
      await logout();
      
      // Force page reload to auth page
      window.location.replace('/');
      
    } catch (error) {
      console.error('Logout error:', error);
      // Force clear and redirect even on error
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace('/');
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="profile-tab">
      {/* Status Message */}
      {message.text && (
        <div className={`profile-message ${message.type}`}>
          <i className={`fas fa-${message.type === 'success' ? 'check-circle' : 'exclamation-circle'}`}></i>
          {message.text}
        </div>
      )}

      {/* Profile Header with Banner */}
      <div className="profile-header">
        <div
          className="profile-banner"
          style={{
            backgroundImage: userData.banner
              ? `url(${userData.banner})`
              : 'var(--primary-gradient)'
          }}
        >
          <button
            className="banner-upload-btn"
            onClick={() => bannerInputRef.current.click()}
            disabled={saving}
          >
            <i className="fas fa-camera"></i>
            <span>Change Banner</span>
          </button>
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/*"
            onChange={handleBannerUpload}
            style={{ display: 'none' }}
          />
        </div>

        <div className="profile-header-content">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {userData.avatar ? (
                <img src={userData.avatar} alt={userData.displayName} />
              ) : (
                <div className="avatar-placeholder">
                  <i className="fas fa-user"></i>
                </div>
              )}
              <button
                className="avatar-upload-btn"
                onClick={() => avatarInputRef.current.click()}
                disabled={saving}
              >
                <i className="fas fa-camera"></i>
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          <div className="profile-header-info">
            <div className="profile-name-section">
              <h2>
                {userData.displayName}
                {userData.verified && (
                  <span className="verified-badge">
                    <i className="fas fa-check-circle"></i>
                  </span>
                )}
              </h2>
              <p className="username">@{userData.username}</p>
            </div>

            <div className="profile-actions">
              {!isEditing ? (
                <button className="btn-edit-profile" onClick={handleEdit}>
                  <i className="fas fa-edit"></i>
                  Edit Profile
                </button>
              ) : (
                <>
                  <button
                    className="btn-cancel"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn-save"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-check"></i>
                        Save Changes
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-value">{userData.posts}</span>
            <span className="stat-label">Posts</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userData.followers}</span>
            <span className="stat-label">Followers</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userData.following}</span>
            <span className="stat-label">Following</span>
          </div>
        </div>
      </div>

      {/* Profile Details */}
      <div className="profile-details">
        <div className="profile-section">
          <h3 className="section-title">
            <i className="fas fa-info-circle"></i>
            Profile Information
          </h3>

          <div className="profile-form">
            <div className="form-group">
              <label>Display Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.displayName || ''}
                  onChange={(e) => handleInputChange('displayName', e.target.value)}
                  placeholder="Your display name"
                  maxLength="50"
                />
              ) : (
                <p className="form-value">{userData.displayName || 'Not set'}</p>
              )}
            </div>

            <div className="form-group">
              <label>Username</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.username || ''}
                  onChange={(e) =>
                    handleInputChange('username', e.target.value.toLowerCase())
                  }
                  placeholder="username"
                  maxLength="30"
                />
              ) : (
                <p className="form-value">@{userData.username}</p>
              )}
            </div>

            <div className="form-group">
              <label>Email</label>
              <p className="form-value">{userData.email}</p>
              <span className="form-hint">
                <i className="fas fa-lock"></i>
                Email cannot be changed here. Contact support if needed.
              </span>
            </div>

            <div className="form-group">
              <label>Bio</label>
              {isEditing ? (
                <textarea
                  value={editedData.bio || ''}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="Tell us about yourself..."
                  maxLength="200"
                  rows="4"
                />
              ) : (
                <p className="form-value">{userData.bio || 'No bio yet'}</p>
              )}
              {isEditing && (
                <span className="char-count">
                  {editedData.bio?.length || 0}/200
                </span>
              )}
            </div>

            <div className="form-group">
              <label>Location</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.location || ''}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="City, Country"
                  maxLength="50"
                />
              ) : (
                <p className="form-value">
                  {userData.location ? (
                    <>
                      <i className="fas fa-map-marker-alt"></i>
                      {userData.location}
                    </>
                  ) : (
                    'Not set'
                  )}
                </p>
              )}
            </div>

            <div className="form-group">
              <label>Website</label>
              {isEditing ? (
                <input
                  type="url"
                  value={editedData.website || ''}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://yourwebsite.com"
                />
              ) : (
                <p className="form-value">
                  {userData.website ? (
                    <a
                      href={userData.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fas fa-external-link-alt"></i>
                      {userData.website}
                    </a>
                  ) : (
                    'Not set'
                  )}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Blockchain Info */}
        <div className="profile-section">
          <h3 className="section-title">
            <i className="fas fa-link"></i>
            Blockchain Information
          </h3>

          <div className="blockchain-info">
            <div className="info-item">
              <label>Wallet Address</label>
              <div className="wallet-display">
                <code>{userData.walletAddress}</code>
                <button
                  className="btn-copy"
                  onClick={copyWalletAddress}
                  title="Copy wallet address"
                >
                  <i className="fas fa-copy"></i>
                </button>
              </div>
            </div>

            <div className="info-item">
              <label>Member Since</label>
              <p>
                <i className="fas fa-calendar"></i>
                {new Date(userData.joinedDate).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>

            <div className="info-item">
              <label>Account Status</label>
              <div className="status-badge verified">
                <i className="fas fa-shield-check"></i>
                Verified Account
              </div>
            </div>
          </div>
        </div>

        {/* Account Actions Section */}
        <div className="profile-section account-actions-section">
          <h3 className="section-title">
            <i className="fas fa-cog"></i>
            Account Actions
          </h3>
          
          <div className="account-actions">
            <button 
              className="btn-logout-account"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <i className="fas fa-sign-out-alt"></i>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="confirm-overlay" onClick={() => setShowLogoutConfirm(false)}>
          <div className="confirm-modal-glass" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-header">
              <i className="fas fa-sign-out-alt"></i>
              <h3>Logout</h3>
            </div>
            <div className="confirm-body">
              <p>Are you sure you want to logout?</p>
            </div>
            <div className="confirm-footer">
              <button 
                className="btn-cancel" 
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-confirm-danger" 
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileTab;