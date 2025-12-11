// ============================================================================
// COMPLETE POSTSERVICE.JS - ENHANCED WITH REPOST FEED & LIVE TRENDING
// ============================================================================

import { supabase } from '../config/supabase';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// Helper: Extract hashtags from text
const extractHashtags = (text) => {
  if (!text) return [];
  const hashtagRegex = /#[\w]+/g;
  const matches = text.match(hashtagRegex);
  return matches ? [...new Set(matches.map(tag => tag.toLowerCase()))] : [];
};

// Helper: Format time
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
};

// Helper: Format time badge
const formatTimeBadge = (timestamp) => {
  const now = new Date();
  const postDate = new Date(timestamp);
  const diffMs = now - postDate;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return postDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ============================================================================
// GET POSTS FEED WITH REPOSTS - ENHANCED
// ============================================================================
export const getPosts = async (userId, limit = 50) => {
  try {
    // Get regular posts with all details
    const { data: posts, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          display_name,
          avatar_url,
          verified
        ),
        user_liked:likes!left(user_id)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    // Get user's reposts with creator details
    const { data: userReposts } = await supabase
      .from('reposts')
      .select(`
        post_id,
        created_at,
        user_id,
        profiles:user_id (
          display_name,
          username
        )
      `)
      .order('created_at', { ascending: false });

    // Format posts
    const formattedPosts = await Promise.all(posts.map(async post => {
      let pollData = null;
      if (post.poll_data) {
        const { data: votes } = await supabase
          .from('poll_votes')
          .select('*')
          .eq('post_id', post.id);

        const voteCounts = {};
        post.poll_data.options.forEach((_, index) => {
          voteCounts[index] = votes?.filter(v => v.option_index === index).length || 0;
        });

        pollData = {
          options: post.poll_data.options.map((text, index) => ({
            text,
            votes: voteCounts[index]
          })),
          endsAt: post.poll_data.endsAt,
          votes: votes || []
        };
      }

      return {
        id: post.id,
        userId: post.user_id,
        author: post.profiles?.display_name || post.profiles?.username || 'Unknown User',
        avatar: post.profiles?.avatar_url || post.profiles?.display_name?.charAt(0).toUpperCase() || 'U',
        handle: post.profiles?.username || 'unknown',
        badge: post.profiles?.verified ? 'Verified Creator' : formatTimeBadge(post.created_at),
        time: formatTime(post.created_at),
        content: post.content,
        likes: post.likes_count || 0,
        liked: userId ? post.user_liked?.some(like => like.user_id === userId) : false,
        comments: post.comments_count || 0,
        reposts: post.reposts_count || 0,
        shares: post.shares_count || 0,
        views: post.views_count || 0,
        media: post.media_urls || [],
        verified: post.profiles?.verified || false,
        created_at: post.created_at,
        header: post.title_data || null,
        voiceNote: post.voice_note_url || null,
        poll: pollData,
        collaborators: post.collaborators || []
      };
    }));

    // Create feed with reposts interspersed
    const feed = [];
    const postMap = new Map(formattedPosts.map(p => [p.id, p]));

    // Add all original posts
    formattedPosts.forEach(post => {
      feed.push({
        ...post,
        feedTimestamp: post.created_at,
        isRepost: false
      });
    });

    // Add reposted posts (all users' reposts for a complete feed)
    if (userReposts && userReposts.length > 0) {
      userReposts.forEach(repost => {
        const originalPost = postMap.get(repost.post_id);
        if (originalPost) {
          feed.push({
            ...originalPost,
            feedTimestamp: repost.created_at,
            isRepost: true,
            repostAuthor: {
              id: repost.user_id,
              name: repost.user_id === userId 
                ? 'You' 
                : (repost.profiles?.display_name || repost.profiles?.username || 'Someone')
            }
          });
        }
      });
    }

    // Sort by feed timestamp (chronological mix of posts and reposts)
    feed.sort((a, b) => new Date(b.feedTimestamp) - new Date(a.feedTimestamp));

    return { success: true, posts: feed.slice(0, limit) };
  } catch (error) {
    console.error('Get posts error:', error);
    return { success: false, error: error.message, posts: [] };
  }
};

// ============================================================================
// GET TRENDING HASHTAGS - LIVE FROM ACTUAL POSTS
// ============================================================================
export const getTrendingHashtags = async (limit = 10, timeRange = 24) => {
  try {
    // Calculate time threshold
    const thresholdDate = new Date();
    thresholdDate.setHours(thresholdDate.getHours() - timeRange);

    // Get recent posts
    const { data: posts, error } = await supabase
      .from('posts')
      .select('content, created_at, likes_count, comments_count, reposts_count')
      .gte('created_at', thresholdDate.toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Extract and count hashtags with engagement scoring
    const hashtagData = {};
    
    posts.forEach(post => {
      const hashtags = extractHashtags(post.content);
      const engagementScore = (post.likes_count || 0) + 
                            (post.comments_count || 0) * 2 + 
                            (post.reposts_count || 0) * 3;
      
      hashtags.forEach(tag => {
        if (!hashtagData[tag]) {
          hashtagData[tag] = {
            count: 0,
            totalEngagement: 0
          };
        }
        hashtagData[tag].count += 1;
        hashtagData[tag].totalEngagement += engagementScore;
      });
    });

    // Sort by engagement-weighted count
    const trending = Object.entries(hashtagData)
      .map(([hashtag, data]) => ({
        hashtag,
        posts_count: data.count,
        engagement_score: data.totalEngagement,
        category: 'trending'
      }))
      .sort((a, b) => {
        // Sort by engagement score first, then by post count
        const scoreA = a.engagement_score + (a.posts_count * 10);
        const scoreB = b.engagement_score + (b.posts_count * 10);
        return scoreB - scoreA;
      })
      .slice(0, limit);

    return { success: true, trending };
  } catch (error) {
    console.error('Get trending error:', error);
    return { success: false, error: error.message, trending: [] };
  }
};

// ============================================================================
// CREATE POST WITH ALL FEATURES
// ============================================================================
export const createPost = async (userId, content, mediaFiles = [], titleData = null, voiceNoteBlob = null, pollData = null) => {
  try {
    if (!userId) throw new Error('User ID is required');
    if (!content || content.trim().length === 0) throw new Error('Post content cannot be empty');
    if (content.length > 500) throw new Error('Post content exceeds 500 characters');

    // Upload media files
    const mediaUrls = [];
    if (mediaFiles && mediaFiles.length > 0) {
      for (const mediaFile of mediaFiles) {
        if (mediaFile.file) {
          const uploadResult = await uploadMedia(userId, mediaFile.file);
          if (uploadResult.success) {
            mediaUrls.push({
              url: uploadResult.url,
              type: mediaFile.type
            });
          }
        } else if (mediaFile.url) {
          mediaUrls.push({
            url: mediaFile.url,
            type: mediaFile.type
          });
        }
      }
    }

    // Upload voice note
    let voiceNoteUrl = null;
    if (voiceNoteBlob) {
      const voiceResult = await uploadVoiceNote(userId, voiceNoteBlob);
      if (voiceResult.success) {
        voiceNoteUrl = voiceResult.url;
      }
    }

    // Format poll data
    let formattedPollData = null;
    if (pollData && pollData.options && pollData.options.length >= 2) {
      const endsAt = new Date();
      endsAt.setDate(endsAt.getDate() + (pollData.duration || 7));
      
      formattedPollData = {
        options: pollData.options.filter(opt => opt.trim()),
        endsAt: endsAt.toISOString()
      };
    }

    // Create post
    const { data, error } = await supabase
      .from('posts')
      .insert({
        user_id: userId,
        content: content.trim(),
        media_urls: mediaUrls.length > 0 ? mediaUrls : null,
        title_data: titleData && titleData.text ? titleData : null,
        voice_note_url: voiceNoteUrl,
        poll_data: formattedPollData,
        collaborators: []
      })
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
      .single();

    if (error) throw error;

    return { 
      success: true, 
      post: {
        id: data.id,
        userId: data.user_id,
        author: data.profiles?.display_name || data.profiles?.username,
        avatar: data.profiles?.avatar_url || data.profiles?.display_name?.charAt(0).toUpperCase(),
        handle: data.profiles?.username || 'user',
        badge: 'Just now',
        time: 'Just now',
        content: data.content,
        likes: 0,
        liked: false,
        comments: 0,
        reposts: 0,
        shares: 0,
        views: 0,
        media: data.media_urls || [],
        verified: data.profiles?.verified || false,
        created_at: data.created_at,
        header: data.title_data,
        voiceNote: data.voice_note_url,
        poll: formattedPollData ? {
          options: formattedPollData.options.map(text => ({ text, votes: 0 })),
          endsAt: formattedPollData.endsAt,
          votes: []
        } : null,
        collaborators: []
      },
      message: 'Post created successfully' 
    };
  } catch (error) {
    console.error('Create post error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPDATE POST
// ============================================================================
export const updatePost = async (postId, userId, content, mediaFiles = [], titleData = null) => {
  try {
    if (!userId) throw new Error('User ID is required');
    if (!content || content.trim().length === 0) throw new Error('Post content cannot be empty');

    // Verify ownership
    const { data: existingPost, error: fetchError } = await supabase
      .from('posts')
      .select('user_id')
      .eq('id', postId)
      .single();

    if (fetchError) throw fetchError;
    if (existingPost.user_id !== userId) {
      throw new Error('Unauthorized: You can only edit your own posts');
    }

    // Upload new media if any
    const mediaUrls = [];
    if (mediaFiles && mediaFiles.length > 0) {
      for (const mediaFile of mediaFiles) {
        if (mediaFile.file) {
          const uploadResult = await uploadMedia(userId, mediaFile.file);
          if (uploadResult.success) {
            mediaUrls.push({
              url: uploadResult.url,
              type: mediaFile.type
            });
          }
        } else if (mediaFile.url) {
          mediaUrls.push({
            url: mediaFile.url,
            type: mediaFile.type
          });
        }
      }
    }

    // Update post
    const { data, error } = await supabase
      .from('posts')
      .update({
        content: content.trim(),
        media_urls: mediaUrls.length > 0 ? mediaUrls : null,
        title_data: titleData && titleData.text ? titleData : null,
        updated_at: new Date().toISOString()
      })
      .eq('id', postId)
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
      .single();

    if (error) throw error;

    return { success: true, post: data, message: 'Post updated successfully' };
  } catch (error) {
    console.error('Update post error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// DELETE POST
// ============================================================================
export const deletePost = async (postId, userId) => {
  try {
    const { data: post, error: fetchError } = await supabase
      .from('posts')
      .select('user_id, media_urls, voice_note_url')
      .eq('id', postId)
      .single();

    if (fetchError) throw fetchError;
    if (post.user_id !== userId) {
      throw new Error('Unauthorized: You can only delete your own posts');
    }

    // Delete media files
    if (post.media_urls && post.media_urls.length > 0) {
      for (const media of post.media_urls) {
        try {
          const filePath = media.url.split('/media/')[1];
          if (filePath) {
            await supabase.storage.from('media').remove([filePath]);
          }
        } catch (err) {
          console.warn('Failed to delete media file:', err);
        }
      }
    }

    // Delete voice note
    if (post.voice_note_url) {
      try {
        const filePath = post.voice_note_url.split('/media/')[1];
        if (filePath) {
          await supabase.storage.from('media').remove([filePath]);
        }
      } catch (err) {
        console.warn('Failed to delete voice note:', err);
      }
    }

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);

    if (error) throw error;
    return { success: true, message: 'Post deleted successfully' };
  } catch (error) {
    console.error('Delete post error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPLOAD MEDIA
// ============================================================================
const uploadMedia = async (userId, file) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;
    const filePath = `posts/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('media')
      .getPublicUrl(filePath);

    return { success: true, url: publicUrl };
  } catch (error) {
    console.error('Media upload error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPLOAD VOICE NOTE
// ============================================================================
export const uploadVoiceNote = async (userId, blob) => {
  try {
    const fileName = `${userId}/${Date.now()}.webm`;
    const filePath = `voice-notes/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, blob, {
        cacheControl: '3600',
        upsert: false,
        contentType: 'audio/webm'
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('media')
      .getPublicUrl(filePath);

    return { success: true, url: publicUrl };
  } catch (error) {
    console.error('Voice note upload error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// REPOST FUNCTIONS - ENHANCED WITH PROPER FEED INTEGRATION
// ============================================================================
export const addRepost = async (userId, postId) => {
  try {
    // Check if already reposted
    const { data: existingRepost } = await supabase
      .from('reposts')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .single();

    if (existingRepost) {
      return { success: false, error: 'Already reposted' };
    }

    // Add repost record
    const { error: insertError } = await supabase
      .from('reposts')
      .insert({ 
        user_id: userId, 
        post_id: postId,
        created_at: new Date().toISOString()
      });

    if (insertError) throw insertError;

    // Increment post repost count
    const { data: post } = await supabase
      .from('posts')
      .select('reposts_count')
      .eq('id', postId)
      .single();

    const newCount = (post?.reposts_count || 0) + 1;

    const { error: updateError } = await supabase
      .from('posts')
      .update({ reposts_count: newCount })
      .eq('id', postId);

    if (updateError) throw updateError;

    return { success: true, message: 'Post reposted!', newCount };
  } catch (error) {
    console.error('Add repost error:', error);
    return { success: false, error: error.message };
  }
};

export const removeRepost = async (userId, postId) => {
  try {
    // Remove repost record
    const { error: deleteError } = await supabase
      .from('reposts')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);

    if (deleteError) throw deleteError;

    // Decrement post repost count
    const { data: post } = await supabase
      .from('posts')
      .select('reposts_count')
      .eq('id', postId)
      .single();

    const newCount = Math.max(0, (post?.reposts_count || 0) - 1);

    const { error: updateError } = await supabase
      .from('posts')
      .update({ reposts_count: newCount })
      .eq('id', postId);

    if (updateError) throw updateError;

    return { success: true, message: 'Repost removed', newCount };
  } catch (error) {
    console.error('Remove repost error:', error);
    return { success: false, error: error.message };
  }
};

export const getUserReposts = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('reposts')
      .select('post_id')
      .eq('user_id', userId);

    if (error) throw error;

    return { success: true, repostedPostIds: data.map(r => r.post_id) };
  } catch (error) {
    console.error('Get user reposts error:', error);
    return { success: false, repostedPostIds: [] };
  }
};

// ============================================================================
// LIKE/UNLIKE POST
// ============================================================================
export const likePost = async (userId, postId) => {
  try {
    if (!userId) throw new Error('You must be logged in to like posts');

    const { data: existingLike } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .single();

    if (existingLike) {
      return { success: true, message: 'Already liked' };
    }

    const { error } = await supabase
      .from('likes')
      .insert({
        user_id: userId,
        post_id: postId,
      });

    if (error) throw error;
    return { success: true, message: 'Post liked successfully' };
  } catch (error) {
    console.error('Like post error:', error);
    return { success: false, error: error.message };
  }
};

export const unlikePost = async (userId, postId) => {
  try {
    if (!userId) throw new Error('You must be logged in to unlike posts');

    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);

    if (error) throw error;
    return { success: true, message: 'Post unliked successfully' };
  } catch (error) {
    console.error('Unlike post error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// INCREMENT COUNTS
// ============================================================================
export const incrementShareCount = async (postId) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('shares_count')
      .eq('id', postId)
      .single();

    if (error) throw error;

    const newCount = (data?.shares_count || 0) + 1;

    const { error: updateError } = await supabase
      .from('posts')
      .update({ shares_count: newCount })
      .eq('id', postId);

    if (updateError) throw updateError;
    return { success: true };
  } catch (error) {
    console.error('Increment share error:', error);
    return { success: false, error: error.message };
  }
};

export const incrementViewCount = async (postId) => {
  try {
    const { data } = await supabase
      .from('posts')
      .select('views_count')
      .eq('id', postId)
      .single();

    const newCount = (data?.views_count || 0) + 1;

    const { error } = await supabase
      .from('posts')
      .update({ views_count: newCount })
      .eq('id', postId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Increment view error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// COMMENTS
// ============================================================================
export const getComments = async (postId) => {
  try {
    const { data: comments, error } = await supabase
      .from('comments')
      .select(`
        *,
        profiles:user_id (
          username,
          display_name,
          avatar_url,
          verified
        )
      `)
      .eq('post_id', postId)
      .is('parent_comment_id', null)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const { data: { user } } = await supabase.auth.getUser();
    
    let userLikes = [];
    if (user) {
      const { data: likes } = await supabase
        .from('comment_likes')
        .select('comment_id')
        .eq('user_id', user.id)
        .in('comment_id', comments.map(c => c.id));
      
      userLikes = likes ? likes.map(l => l.comment_id) : [];
    }

    const commentIds = comments.map(c => c.id);
    const { data: replyCounts } = await supabase
      .from('comments')
      .select('parent_comment_id')
      .in('parent_comment_id', commentIds);

    const replyCountMap = {};
    if (replyCounts) {
      replyCounts.forEach(reply => {
        replyCountMap[reply.parent_comment_id] = (replyCountMap[reply.parent_comment_id] || 0) + 1;
      });
    }

    const formattedComments = comments.map(comment => ({
      id: comment.id,
      userId: comment.user_id,
      postId: comment.post_id,
      content: comment.content,
      likes: comment.likes_count || 0,
      replies_count: replyCountMap[comment.id] || 0,
      author: comment.profiles?.display_name || comment.profiles?.username || 'User',
      handle: comment.profiles?.username || 'user',
      avatar: comment.profiles?.avatar_url 
        ? comment.profiles.avatar_url 
        : (comment.profiles?.display_name || comment.profiles?.username || 'U').charAt(0).toUpperCase(),
      verified: comment.profiles?.verified || false,
      liked: userLikes.includes(comment.id),
      created_at: comment.created_at
    }));

    return { success: true, comments: formattedComments };
  } catch (error) {
    console.error('Error fetching comments:', error);
    return { success: false, error: error.message, comments: [] };
  }
};

export const getCommentReplies = async (commentId) => {
  try {
    const { data: replies, error } = await supabase
      .from('comments')
      .select(`
        *,
        profiles:user_id (
          username,
          display_name,
          avatar_url,
          verified
        )
      `)
      .eq('parent_comment_id', commentId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const { data: { user } } = await supabase.auth.getUser();
    
    let userLikes = [];
    if (user) {
      const { data: likes } = await supabase
        .from('comment_likes')
        .select('comment_id')
        .eq('user_id', user.id)
        .in('comment_id', replies.map(r => r.id));
      
      userLikes = likes ? likes.map(l => l.comment_id) : [];
    }

    const formattedReplies = replies.map(reply => ({
      id: reply.id,
      userId: reply.user_id,
      postId: reply.post_id,
      parentCommentId: reply.parent_comment_id,
      content: reply.content,
      likes: reply.likes_count || 0,
      replies_count: 0,
      author: reply.profiles?.display_name || reply.profiles?.username || 'User',
      handle: reply.profiles?.username || 'user',
      avatar: reply.profiles?.avatar_url 
        ? reply.profiles.avatar_url 
        : (reply.profiles?.display_name || reply.profiles?.username || 'U').charAt(0).toUpperCase(),
      verified: reply.profiles?.verified || false,
      liked: userLikes.includes(reply.id),
      created_at: reply.created_at
    }));

    return { success: true, replies: formattedReplies };
  } catch (error) {
    console.error('Error fetching comment replies:', error);
    return { success: false, error: error.message, replies: [] };
  }
};

export const createComment = async (userId, postId, content) => {
  try {
    if (!userId) throw new Error('You must be logged in to comment');
    if (!content || content.trim().length === 0) throw new Error('Comment cannot be empty');

    const { data, error } = await supabase
      .from('comments')
      .insert({
        user_id: userId,
        post_id: postId,
        parent_comment_id: null,
        content: content.trim(),
      })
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
      .single();

    if (error) throw error;

    return { 
      success: true, 
      comment: {
        id: data.id,
        userId: data.user_id,
        postId: data.post_id,
        author: data.profiles?.display_name || data.profiles?.username,
        handle: data.profiles?.username || 'user',
        avatar: data.profiles?.avatar_url || data.profiles?.display_name?.charAt(0).toUpperCase(),
        content: data.content,
        likes: 0,
        liked: false,
        replies_count: 0,
        verified: data.profiles?.verified || false,
        created_at: data.created_at
      },
      message: 'Comment added successfully' 
    };
  } catch (error) {
    console.error('Create comment error:', error);
    return { success: false, error: error.message };
  }
};

export const createCommentReply = async (userId, parentCommentId, postId, content) => {
  try {
    const { data: reply, error: replyError } = await supabase
      .from('comments')
      .insert([
        {
          user_id: userId,
          post_id: postId,
          parent_comment_id: parentCommentId,
          content: content.trim()
        }
      ])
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
      .single();

    if (replyError) throw replyError;
    
    return { success: true, reply };
  } catch (error) {
    console.error('Error creating comment reply:', error);
    return { success: false, error: error.message };
  }
};

export const likeComment = async (userId, commentId) => {
  try {
    if (!userId) throw new Error('You must be logged in to like comments');

    const { error } = await supabase
      .from('comment_likes')
      .insert({
        user_id: userId,
        comment_id: commentId,
      });

    if (error) throw error;
    return { success: true, message: 'Comment liked successfully' };
  } catch (error) {
    console.error('Like comment error:', error);
    return { success: false, error: error.message };
  }
};

export const unlikeComment = async (userId, commentId) => {
  try {
    if (!userId) throw new Error('You must be logged in');

    const { error } = await supabase
      .from('comment_likes')
      .delete()
      .eq('user_id', userId)
      .eq('comment_id', commentId);

    if (error) throw error;
    return { success: true, message: 'Comment unliked successfully' };
  } catch (error) {
    console.error('Unlike comment error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// POLL FUNCTIONS
// ============================================================================
export const votePoll = async (userId, postId, optionIndex) => {
  try {
    if (!userId) throw new Error('You must be logged in to vote');

    // Check if user already voted
    const { data: existingVote } = await supabase
      .from('poll_votes')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .single();

    if (existingVote) {
      return { success: false, error: 'You have already voted' };
    }

    // Add vote
    const { error } = await supabase
      .from('poll_votes')
      .insert({
        user_id: userId,
        post_id: postId,
        option_index: optionIndex
      });

    if (error) throw error;
    return { success: true, message: 'Vote recorded' };
  } catch (error) {
    console.error('Vote poll error:', error);
    return { success: false, error: error.message };
  }
};