// ============================================================================
// SERVICES/USERSERVICE.JS - COMPLETE & SECURE
// User Profile Service with Full Functionality
// ============================================================================

import { supabase } from '../config/supabase';

// ============================================================================
// GET USER PROFILE WITH STATS
// ============================================================================
export const getUserProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        posts:posts(count),
        followers:follows!follows_following_id_fkey(count),
        following:follows!follows_follower_id_fkey(count)
      `)
      .eq('id', userId)
      .single();

    if (error) throw error;

    const profile = {
      ...data,
      posts: data.posts[0]?.count || 0,
      followers: data.followers[0]?.count || 0,
      following: data.following[0]?.count || 0,
    };

    return { success: true, profile };
  } catch (error) {
    console.error('Get user profile error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET USER BY USERNAME
// ============================================================================
export const getUserByUsername = async (username) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

    if (error) throw error;
    return { success: true, user: data };
  } catch (error) {
    console.error('Get user by username error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPDATE PROFILE
// ============================================================================
export const updateProfile = async (userId, updates) => {
  try {
    // Validate updates
    if (updates.username) {
      // Check if username is already taken by another user
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', updates.username)
        .neq('id', userId)
        .single();

      if (existing) {
        throw new Error('Username already taken');
      }
    }

    if (updates.email) {
      // Check if email is already taken
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', updates.email)
        .neq('id', userId)
        .single();

      if (existing) {
        throw new Error('Email already in use');
      }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return { success: true, profile: data, message: 'Profile updated successfully' };
  } catch (error) {
    console.error('Update profile error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPDATE SETTINGS
// ============================================================================
export const updateSettings = async (userId, category, settings) => {
  try {
    const { data: currentProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('settings')
      .eq('id', userId)
      .single();

    if (fetchError) throw fetchError;

    const currentSettings = currentProfile.settings || {};
    
    const updatedSettings = {
      ...currentSettings,
      [category]: {
        ...(currentSettings[category] || {}),
        ...settings,
      }
    };

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        settings: updatedSettings,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { success: true, message: 'Settings updated successfully' };
  } catch (error) {
    console.error('Update settings error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPLOAD AVATAR
// ============================================================================
export const uploadAvatar = async (userId, file) => {
  try {
    // Validate file
    if (!file.type.startsWith('image/')) {
      throw new Error('File must be an image');
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      throw new Error('Image must be less than 5MB');
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    // Delete old avatar if exists
    const { data: profile } = await supabase
      .from('profiles')
      .select('avatar_url')
      .eq('id', userId)
      .single();

    if (profile?.avatar_url) {
      try {
        const oldPath = profile.avatar_url.split('/avatars/')[1];
        if (oldPath) {
          await supabase.storage.from('profile-images').remove([`avatars/${oldPath}`]);
        }
      } catch (err) {
        console.warn('Failed to delete old avatar:', err);
      }
    }

    // Upload new avatar
    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    // Update profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { success: true, avatarUrl: publicUrl, message: 'Avatar uploaded successfully' };
  } catch (error) {
    console.error('Upload avatar error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPLOAD BANNER
// ============================================================================
export const uploadBanner = async (userId, file) => {
  try {
    // Validate file
    if (!file.type.startsWith('image/')) {
      throw new Error('File must be an image');
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      throw new Error('Image must be less than 10MB');
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `banners/${fileName}`;

    // Delete old banner if exists
    const { data: profile } = await supabase
      .from('profiles')
      .select('banner_url')
      .eq('id', userId)
      .single();

    if (profile?.banner_url) {
      try {
        const oldPath = profile.banner_url.split('/banners/')[1];
        if (oldPath) {
          await supabase.storage.from('profile-images').remove([`banners/${oldPath}`]);
        }
      } catch (err) {
        console.warn('Failed to delete old banner:', err);
      }
    }

    // Upload new banner
    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    // Update profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ banner_url: publicUrl })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { success: true, bannerUrl: publicUrl, message: 'Banner uploaded successfully' };
  } catch (error) {
    console.error('Upload banner error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// FOLLOW USER
// ============================================================================
export const followUser = async (followerId, followingId) => {
  try {
    if (followerId === followingId) {
      throw new Error('You cannot follow yourself');
    }

    // Check if already following
    const { data: existing } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();

    if (existing) {
      return { success: true, message: 'Already following' };
    }

    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: followerId,
        following_id: followingId,
      });

    if (error) throw error;

    return { success: true, message: 'User followed successfully' };
  } catch (error) {
    console.error('Follow user error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UNFOLLOW USER
// ============================================================================
export const unfollowUser = async (followerId, followingId) => {
  try {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);

    if (error) throw error;

    return { success: true, message: 'User unfollowed successfully' };
  } catch (error) {
    console.error('Unfollow user error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// CHECK IF FOLLOWING
// ============================================================================
export const isFollowing = async (followerId, followingId) => {
  try {
    const { data, error } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    
    return { success: true, isFollowing: !!data };
  } catch (error) {
    console.error('Check following error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// DELETE ACCOUNT (WITH PASSWORD VERIFICATION)
// ============================================================================
export const deleteAccount = async (userId, password) => {
  try {
    // Get user email first
    const { data: profile, error: profileFetchError } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', userId)
      .single();

    if (profileFetchError) throw profileFetchError;

    // Verify password
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: profile.email,
      password: password
    });

    if (signInError) {
      throw new Error('Invalid password. Account deletion cancelled.');
    }

    // Delete user's media files from storage
    try {
      // Delete avatars
      const { data: avatarFiles } = await supabase.storage
        .from('profile-images')
        .list(`avatars/`, {
          search: userId
        });

      if (avatarFiles && avatarFiles.length > 0) {
        const avatarPaths = avatarFiles.map(f => `avatars/${f.name}`);
        await supabase.storage.from('profile-images').remove(avatarPaths);
      }

      // Delete banners
      const { data: bannerFiles } = await supabase.storage
        .from('profile-images')
        .list(`banners/`, {
          search: userId
        });

      if (bannerFiles && bannerFiles.length > 0) {
        const bannerPaths = bannerFiles.map(f => `banners/${f.name}`);
        await supabase.storage.from('profile-images').remove(bannerPaths);
      }

      // Delete post media
      const { data: mediaFiles } = await supabase.storage
        .from('media')
        .list(`posts/${userId}`);

      if (mediaFiles && mediaFiles.length > 0) {
        const mediaPaths = mediaFiles.map(f => `posts/${userId}/${f.name}`);
        await supabase.storage.from('media').remove(mediaPaths);
      }
    } catch (storageError) {
      console.warn('Failed to delete some storage files:', storageError);
    }

    // Delete profile (cascade will handle related data in database)
    const { error: deleteError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);

    if (deleteError) throw deleteError;

    // Sign out
    await supabase.auth.signOut();

    return { success: true, message: 'Account permanently deleted' };
  } catch (error) {
    console.error('Delete account error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET USER'S POSTS
// ============================================================================
export const getUserPosts = async (userId, limit = 50) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          display_name,
          avatar_url,
          verified
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return { success: true, posts: data };
  } catch (error) {
    console.error('Get user posts error:', error);
    return { success: false, error: error.message, posts: [] };
  }
};

// ============================================================================
// GET USER'S FOLLOWERS
// ============================================================================
export const getUserFollowers = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('follows')
      .select(`
        follower_id,
        profiles:follower_id (
          id,
          username,
          display_name,
          avatar_url,
          verified
        )
      `)
      .eq('following_id', userId);

    if (error) throw error;

    return { success: true, followers: data };
  } catch (error) {
    console.error('Get followers error:', error);
    return { success: false, error: error.message, followers: [] };
  }
};

// ============================================================================
// GET USER'S FOLLOWING
// ============================================================================
export const getUserFollowing = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('follows')
      .select(`
        following_id,
        profiles:following_id (
          id,
          username,
          display_name,
          avatar_url,
          verified
        )
      `)
      .eq('follower_id', userId);

    if (error) throw error;

    return { success: true, following: data };
  } catch (error) {
    console.error('Get following error:', error);
    return { success: false, error: error.message, following: [] };
  }
};