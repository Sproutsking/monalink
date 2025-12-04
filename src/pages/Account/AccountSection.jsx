// ============================================================================
// PAGES/ACCOUNT/ACCOUNTSECTION.JSX
// Advanced Account Section with Profile & Settings
// ============================================================================

import React, { useState, useEffect } from 'react';
import ProfileTab from './tabs/ProfileTab';
import SettingsTab from './tabs/SettingsTab';

const AccountSection = ({ active, onMenuClick }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // ============================================================================
  // DATA FETCHING - Connect to Backend API
  // ============================================================================
  useEffect(() => {
    if (active) {
      fetchUserData();
    }
  }, [active]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // TODO: Replace with actual API endpoint
      // const response = await fetch('/api/user/profile', {
      //   method: 'GET',
      //   headers: {
      //     'Authorization': `Bearer ${localStorage.getItem('token')}`,
      //     'Content-Type': 'application/json'
      //   }
      // });
      // const data = await response.json();
      // setUserData(data);

      // MOCK DATA - Remove this when connecting to real backend
      setTimeout(() => {
        setUserData({
          id: 'user_12345',
          username: 'cryptowarrior',
          email: 'user@example.com',
          displayName: 'Crypto Warrior',
          bio: 'Blockchain enthusiast | DeFi explorer | Building the future 🚀',
          avatar: null, // Will be URL from backend: 'https://api.yourapp.com/avatars/user_12345.jpg'
          banner: null, // Will be URL from backend
          location: 'San Francisco, CA',
          website: 'https://mywebsite.com',
          joinedDate: '2024-01-15',
          verified: true,
          followers: 1234,
          following: 567,
          posts: 89,
          walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
          
          // Settings
          settings: {
            privacy: {
              profileVisibility: 'public',
              showEmail: false,
              showWallet: true,
              allowMessages: 'everyone'
            },
            notifications: {
              email: true,
              push: true,
              likes: true,
              comments: true,
              follows: true,
              messages: true,
              marketing: false
            },
            security: {
              twoFactorEnabled: false,
              loginAlerts: true,
              sessionTimeout: 30
            }
          }
        });
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Error fetching user data:', error);
      setLoading(false);
    }
  };

  // ============================================================================
  // UPDATE HANDLERS - Connect to Backend API
  // ============================================================================
  
  const updateProfile = async (updatedData) => {
    try {
      // TODO: Replace with actual API endpoint
      // const response = await fetch('/api/user/profile', {
      //   method: 'PUT',
      //   headers: {
      //     'Authorization': `Bearer ${localStorage.getItem('token')}`,
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify(updatedData)
      // });
      // const data = await response.json();
      // setUserData(data);
      
      // MOCK UPDATE - Remove when connecting to backend
      setUserData(prev => ({ ...prev, ...updatedData }));
      return { success: true, message: 'Profile updated successfully' };
      
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, message: 'Failed to update profile' };
    }
  };

  const updateSettings = async (settingCategory, updatedSettings) => {
    try {
      // TODO: Replace with actual API endpoint
      // const response = await fetch(`/api/user/settings/${settingCategory}`, {
      //   method: 'PUT',
      //   headers: {
      //     'Authorization': `Bearer ${localStorage.getItem('token')}`,
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify(updatedSettings)
      // });
      // const data = await response.json();
      
      // MOCK UPDATE - Remove when connecting to backend
      setUserData(prev => ({
        ...prev,
        settings: {
          ...prev.settings,
          [settingCategory]: { ...prev.settings[settingCategory], ...updatedSettings }
        }
      }));
      return { success: true, message: 'Settings updated successfully' };
      
    } catch (error) {
      console.error('Error updating settings:', error);
      return { success: false, message: 'Failed to update settings' };
    }
  };

  const uploadAvatar = async (file) => {
    try {
      // TODO: Replace with actual API endpoint
      // const formData = new FormData();
      // formData.append('avatar', file);
      // 
      // const response = await fetch('/api/user/avatar', {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Bearer ${localStorage.getItem('token')}`
      //   },
      //   body: formData
      // });
      // const data = await response.json();
      // setUserData(prev => ({ ...prev, avatar: data.avatarUrl }));
      
      // MOCK UPLOAD - Remove when connecting to backend
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
      return { success: true, message: 'Avatar uploaded successfully' };
      
    } catch (error) {
      console.error('Error uploading avatar:', error);
      return { success: false, message: 'Failed to upload avatar' };
    }
  };

  const uploadBanner = async (file) => {
    try {
      // TODO: Replace with actual API endpoint (same pattern as avatar)
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData(prev => ({ ...prev, banner: reader.result }));
      };
      reader.readAsDataURL(file);
      return { success: true, message: 'Banner uploaded successfully' };
      
    } catch (error) {
      console.error('Error uploading banner:', error);
      return { success: false, message: 'Failed to upload banner' };
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  if (!active) return null;

  return (
    <section className="section active" id="account">
      <div className="section-header">
        <button className="mobile-menu-btn" onClick={onMenuClick}>
          <i className="fas fa-bars"></i>
        </button>
        <h1 className="section-title">My Account</h1>
      </div>

      <div className="account-container">
        {/* Tab Navigation */}
        <div className="account-nav">
          <button 
            className={`account-nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <i className="fas fa-user"></i>
            <span>Profile</span>
          </button>
          <button 
            className={`account-nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <i className="fas fa-cog"></i>
            <span>Settings</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="account-content">
          {loading ? (
            <div className="account-loading">
              <div className="spinner"></div>
              <p>Loading your account...</p>
            </div>
          ) : (
            <>
              {activeTab === 'profile' && (
                <ProfileTab 
                  userData={userData}
                  onUpdateProfile={updateProfile}
                  onUploadAvatar={uploadAvatar}
                  onUploadBanner={uploadBanner}
                />
              )}
              {activeTab === 'settings' && (
                <SettingsTab 
                  userData={userData}
                  onUpdateSettings={updateSettings}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default AccountSection;