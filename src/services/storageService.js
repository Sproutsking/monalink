// src/services/storageService.js
import { supabase } from '../lib/supabaseClient';

/**
 * Allowed constants (mirror these in policies)
 */
const PROFILE_MAX_BYTES = 10 * 1024 * 1024; // 10MB
const MEDIA_MAX_BYTES = 100 * 1024 * 1024; // 100MB

const isImage = (file) => file.type.startsWith('image/');
const isVideo = (file) => file.type.startsWith('video/');

/**
 * Upload profile image (to public bucket)
 * returns public URL
 */
export async function uploadProfileImage(file, userId){
  if (!file) throw new Error('No file provided');
  if (!isImage(file)) throw new Error('Profile image must be an image');
  if (file.size > PROFILE_MAX_BYTES) throw new Error('File too large (max 10MB)');

  const ext = file.name.split('.').pop();
  const filePath = `avatars/${userId}_${Date.now()}.${ext}`;

  const { data, error } = await supabase.storage
    .from('profile-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type
    });

  if (error) throw error;
  // Get public URL (since bucket is public)
  const { data: publicData } = supabase.storage.from('profile-images').getPublicUrl(data.path);
  return publicData.publicUrl;
}

/**
 * Upload media (images or videos) to `media` bucket
 */
export async function uploadMedia(file, userId){
  if (!file) throw new Error('No file provided');
  const allowed = isImage(file) || isVideo(file);
  if (!allowed) throw new Error('Media must be image or video');
  if (file.size > MEDIA_MAX_BYTES) throw new Error('File too large (max 100MB)');

  const ext = file.name.split('.').pop();
  const filePath = `uploads/${userId}_${Date.now()}.${ext}`;

  const { data, error } = await supabase.storage
    .from('media')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type
    });

  if (error) throw error;
  const { data: publicData } = supabase.storage.from('media').getPublicUrl(data.path);
  return publicData.publicUrl;
}
