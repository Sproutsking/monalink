// ============================================================================
// SERVICES/USERSERVICE.JS
// User Profile Service - Handles profile and settings operations
// ============================================================================

import { supabase } from '../config/supabase';

// ============================================================================
// GET USER PROFILE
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
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPDATE PROFILE
// ============================================================================
export const updateProfile = async (userId, updates) => {
  try {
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

    const updatedSettings = {
      ...currentProfile.settings,
      [category]: {
        ...currentProfile.settings[category],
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
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPLOAD AVATAR
// ============================================================================
export const uploadAvatar = async (userId, file) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { success: true, avatarUrl: publicUrl, message: 'Avatar uploaded successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPLOAD BANNER
// ============================================================================
export const uploadBanner = async (userId, file) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `banners/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ banner_url: publicUrl })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { success: true, bannerUrl: publicUrl, message: 'Banner uploaded successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// FOLLOW USER
// ============================================================================
export const followUser = async (followerId, followingId) => {
  try {
    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: followerId,
        following_id: followingId,
      });

    if (error) throw error;
    return { success: true, message: 'User followed successfully' };
  } catch (error) {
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
    return { success: false, error: error.message };
  }
};

// ============================================================================
// DELETE ACCOUNT
// ============================================================================
export const deleteAccount = async (userId) => {
  try {
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);

    if (profileError) throw profileError;

    const { error: authError } = await supabase.auth.admin.deleteUser(userId);
    if (authError) throw authError;

    return { success: true, message: 'Account deleted successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};