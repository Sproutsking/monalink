// ============================================================================
// SERVICES/POSTSERVICE.JS
// Posts Service - Handles all post operations
// ============================================================================

import { supabase } from '../config/supabase';

// ============================================================================
// GET POSTS FEED
// ============================================================================
export const getPosts = async (limit = 50) => {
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
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    const formattedPosts = data.map(post => ({
      id: post.id,
      userId: post.user_id,
      author: post.profiles.display_name,
      avatar: post.profiles.avatar_url || post.profiles.display_name?.charAt(0).toUpperCase(),
      handle: `@${post.profiles.username}`,
      badge: post.profiles.verified ? 'Verified Creator' : 'Member',
      time: formatTime(post.created_at),
      content: post.content,
      likes: post.likes_count,
      liked: false,
      comments: post.comments_count,
      reposts: post.reposts_count,
      shares: post.shares_count,
      views: post.views_count
    }));

    return { success: true, posts: formattedPosts };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// CREATE POST
// ============================================================================
export const createPost = async (userId, content, mediaUrls = []) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .insert({
        user_id: userId,
        content,
        media_urls: mediaUrls,
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, post: data, message: 'Post created successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// DELETE POST
// ============================================================================
export const deletePost = async (postId) => {
  try {
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);

    if (error) throw error;
    return { success: true, message: 'Post deleted successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// LIKE POST
// ============================================================================
export const likePost = async (userId, postId) => {
  try {
    const { error } = await supabase
      .from('likes')
      .insert({
        user_id: userId,
        post_id: postId,
      });

    if (error) throw error;
    return { success: true, message: 'Post liked successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UNLIKE POST
// ============================================================================
export const unlikePost = async (userId, postId) => {
  try {
    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);

    if (error) throw error;
    return { success: true, message: 'Post unliked successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// INCREMENT REPOST COUNT
// ============================================================================
export const incrementRepostCount = async (postId) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('reposts_count')
      .eq('id', postId)
      .single();

    if (error) throw error;

    const { error: updateError } = await supabase
      .from('posts')
      .update({ reposts_count: data.reposts_count + 1 })
      .eq('id', postId);

    if (updateError) throw updateError;
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// INCREMENT SHARE COUNT
// ============================================================================
export const incrementShareCount = async (postId) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('shares_count')
      .eq('id', postId)
      .single();

    if (error) throw error;

    const { error: updateError } = await supabase
      .from('posts')
      .update({ shares_count: data.shares_count + 1 })
      .eq('id', postId);

    if (updateError) throw updateError;
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// INCREMENT VIEW COUNT
// ============================================================================
export const incrementViewCount = async (postId) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('views_count')
      .eq('id', postId)
      .single();

    if (error) throw error;

    const { error: updateError } = await supabase
      .from('posts')
      .update({ views_count: data.views_count + 1 })
      .eq('id', postId);

    if (updateError) throw updateError;
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET COMMENTS
// ============================================================================
export const getComments = async (postId) => {
  try {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          display_name,
          avatar_url
        )
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formattedComments = data.map(comment => ({
      id: comment.id,
      author: comment.profiles.display_name,
      avatar: comment.profiles.avatar_url || comment.profiles.display_name?.charAt(0).toUpperCase(),
      time: formatTime(comment.created_at),
      content: comment.content,
      likes: comment.likes_count,
      liked: false,
      replies: []
    }));

    return { success: true, comments: formattedComments };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// CREATE COMMENT
// ============================================================================
export const createComment = async (userId, postId, content) => {
  try {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        user_id: userId,
        post_id: postId,
        content,
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, comment: data, message: 'Comment added successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// LIKE COMMENT
// ============================================================================
export const likeComment = async (userId, commentId) => {
  try {
    const { error } = await supabase
      .from('comment_likes')
      .insert({
        user_id: userId,
        comment_id: commentId,
      });

    if (error) throw error;
    return { success: true, message: 'Comment liked successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UNLIKE COMMENT
// ============================================================================
export const unlikeComment = async (userId, commentId) => {
  try {
    const { error } = await supabase
      .from('comment_likes')
      .delete()
      .eq('user_id', userId)
      .eq('comment_id', commentId);

    if (error) throw error;
    return { success: true, message: 'Comment unliked successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET TRENDING HASHTAGS
// ============================================================================
export const getTrendingHashtags = async (category = 'all', limit = 10) => {
  try {
    let query = supabase
      .from('trending_hashtags')
      .select('*')
      .order('posts_count', { ascending: false })
      .limit(limit);

    if (category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { success: true, trending: data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
function formatTime(timestamp) {
  const now = new Date();
  const posted = new Date(timestamp);
  const diffMs = now - posted;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return posted.toLocaleDateString();
}