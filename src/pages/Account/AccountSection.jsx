import React, { useState, useEffect } from 'react';
import { supabase } from '../../config/supabase';
import { getUserProfile } from '../../services/userService';
import ProfileTab from './tabs/ProfileTab';
import SettingsTab from './tabs/SettingsTab';

const AccountSection = ({ active, onMenuClick }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (active) {
      fetchUserData();
    }
  }, [active]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        console.error('Auth error:', authError);
        setLoading(false);
        return;
      }

      // Use getUserProfile which includes proper counts
      const result = await getUserProfile(user.id);
      
      if (result.success) {
        setUserData(formatUserData(user, result.profile));
      } else {
        // Create profile if doesn't exist
        const newProfile = {
          id: user.id,
          username: user.user_metadata?.username || user.email.split('@')[0],
          display_name: user.user_metadata?.display_name || user.email.split('@')[0],
          email: user.email,
          bio: '',
          location: '',
          website: '',
          avatar_url: null,
          banner_url: null,
          wallet_address: null,
          verified: false,
          created_at: new Date().toISOString()
        };

        const { data: createdProfile, error: createError } = await supabase
          .from('profiles')
          .insert([newProfile])
          .select()
          .single();

        if (!createError && createdProfile) {
          setUserData(formatUserData(user, createdProfile));
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user data:', error);
      setLoading(false);
    }
  };

  const formatUserData = (user, profile) => {
    return {
      id: user.id,
      username: profile.username || user.user_metadata?.username || user.email.split('@')[0],
      email: user.email,
      displayName: profile.display_name || user.user_metadata?.display_name || 'User',
      bio: profile.bio || '',
      avatar: profile.avatar_url,
      banner: profile.banner_url,
      location: profile.location || '',
      website: profile.website || '',
      joinedDate: profile.created_at || user.created_at,
      verified: profile.verified || false,
      followers: profile.followers || 0,
      following: profile.following || 0,
      posts: profile.posts || 0,
      walletAddress: profile.wallet_address || 'Not connected',
      
      settings: {
        privacy: {
          profileVisibility: profile.profile_visibility || 'public',
          showEmail: profile.show_email || false,
          showWallet: profile.show_wallet || true,
          allowMessages: profile.allow_messages || 'everyone'
        },
        notifications: {
          email: profile.email_notifications !== false,
          push: profile.push_notifications !== false,
          likes: profile.notify_likes !== false,
          comments: profile.notify_comments !== false,
          follows: profile.notify_follows !== false,
          messages: profile.notify_messages !== false,
          marketing: profile.marketing_notifications || false
        },
        security: {
          twoFactorEnabled: profile.two_factor_enabled || false,
          loginAlerts: profile.login_alerts !== false,
          sessionTimeout: profile.session_timeout || 30
        }
      }
    };
  };

  const updateProfile = async (updatedData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { success: false, message: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .update({
          username: updatedData.username,
          display_name: updatedData.displayName,
          bio: updatedData.bio,
          location: updatedData.location,
          website: updatedData.website,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Update error:', error);
        return { success: false, message: error.message };
      }

      // Refresh user data to get updated counts
      await fetchUserData();

      return { success: true, message: 'Profile updated successfully' };
      
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, message: 'Failed to update profile' };
    }
  };

  const updateSettings = async (settingCategory, updatedSettings) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { success: false, message: 'Not authenticated' };
      }

      const dbUpdates = {};
      
      if (settingCategory === 'privacy') {
        if ('profileVisibility' in updatedSettings) 
          dbUpdates.profile_visibility = updatedSettings.profileVisibility;
        if ('showEmail' in updatedSettings) 
          dbUpdates.show_email = updatedSettings.showEmail;
        if ('showWallet' in updatedSettings) 
          dbUpdates.show_wallet = updatedSettings.showWallet;
        if ('allowMessages' in updatedSettings) 
          dbUpdates.allow_messages = updatedSettings.allowMessages;
      } else if (settingCategory === 'notifications') {
        if ('email' in updatedSettings) 
          dbUpdates.email_notifications = updatedSettings.email;
        if ('push' in updatedSettings) 
          dbUpdates.push_notifications = updatedSettings.push;
        if ('likes' in updatedSettings) 
          dbUpdates.notify_likes = updatedSettings.likes;
        if ('comments' in updatedSettings) 
          dbUpdates.notify_comments = updatedSettings.comments;
        if ('follows' in updatedSettings) 
          dbUpdates.notify_follows = updatedSettings.follows;
        if ('messages' in updatedSettings) 
          dbUpdates.notify_messages = updatedSettings.messages;
        if ('marketing' in updatedSettings) 
          dbUpdates.marketing_notifications = updatedSettings.marketing;
      } else if (settingCategory === 'security') {
        if ('twoFactorEnabled' in updatedSettings) 
          dbUpdates.two_factor_enabled = updatedSettings.twoFactorEnabled;
        if ('loginAlerts' in updatedSettings) 
          dbUpdates.login_alerts = updatedSettings.loginAlerts;
        if ('sessionTimeout' in updatedSettings) 
          dbUpdates.session_timeout = updatedSettings.sessionTimeout;
      }

      dbUpdates.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', user.id);

      if (error) {
        console.error('Settings update error:', error);
        return { success: false, message: error.message };
      }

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
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { success: false, message: 'Not authenticated' };
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        return { success: false, message: uploadError.message };
      }

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          avatar_url: publicUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateError) {
        console.error('Profile update error:', updateError);
        return { success: false, message: updateError.message };
      }

      setUserData(prev => ({ ...prev, avatar: publicUrl }));

      return { success: true, message: 'Avatar uploaded successfully' };
      
    } catch (error) {
      console.error('Error uploading avatar:', error);
      return { success: false, message: 'Failed to upload avatar' };
    }
  };

  const uploadBanner = async (file) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { success: false, message: 'Not authenticated' };
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-banner-${Date.now()}.${fileExt}`;
      const filePath = `banners/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        return { success: false, message: uploadError.message };
      }

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          banner_url: publicUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateError) {
        console.error('Profile update error:', updateError);
        return { success: false, message: updateError.message };
      }

      setUserData(prev => ({ ...prev, banner: publicUrl }));

      return { success: true, message: 'Banner uploaded successfully' };
      
    } catch (error) {
      console.error('Error uploading banner:', error);
      return { success: false, message: 'Failed to upload banner' };
    }
  };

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

        <div className="account-content">
          {loading ? (
            <div className="account-loading">
              <div className="spinner"></div>
              <p>Loading your account...</p>
            </div>
          ) : userData ? (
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
          ) : (
            <div className="account-error">
              <i className="fas fa-exclamation-circle"></i>
              <p>Failed to load account data. Please refresh the page.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AccountSection;