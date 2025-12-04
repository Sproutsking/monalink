// ============================================================================
// SERVICES/MESSAGESERVICE.JS
// Messages Service - Handles all messaging operations
// ============================================================================

import { supabase } from '../config/supabase';

// ============================================================================
// GET CONVERSATIONS
// ============================================================================
export const getConversations = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        participant_1:participant_1_id (
          id,
          username,
          display_name,
          avatar_url
        ),
        participant_2:participant_2_id (
          id,
          username,
          display_name,
          avatar_url
        ),
        last_message:messages (
          content,
          created_at
        )
      `)
      .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`)
      .order('last_message_at', { ascending: false });

    if (error) throw error;

    // Format conversations
    const formattedConversations = data.map(conv => {
      const otherUser = conv.participant_1.id === userId ? conv.participant_2 : conv.participant_1;
      const lastMsg = conv.last_message?.[0];

      return {
        id: conv.id,
        name: otherUser.display_name,
        avatar: otherUser.avatar_url || otherUser.display_name?.charAt(0).toUpperCase(),
        lastMessage: lastMsg?.content || 'No messages yet',
        time: formatTime(conv.last_message_at),
        unread: 0, // Will need separate query
        online: false, // Will need presence system
        userId: otherUser.id
      };
    });

    return { success: true, conversations: formattedConversations };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET OR CREATE CONVERSATION
// ============================================================================
export const getOrCreateConversation = async (userId1, userId2) => {
  try {
    // Check if conversation exists
    const { data: existing, error: fetchError } = await supabase
      .from('conversations')
      .select('*')
      .or(`and(participant_1_id.eq.${userId1},participant_2_id.eq.${userId2}),and(participant_1_id.eq.${userId2},participant_2_id.eq.${userId1})`)
      .single();

    if (existing) {
      return { success: true, conversation: existing };
    }

    // Create new conversation
    const { data: newConv, error: createError } = await supabase
      .from('conversations')
      .insert({
        participant_1_id: userId1,
        participant_2_id: userId2,
      })
      .select()
      .single();

    if (createError) throw createError;
    return { success: true, conversation: newConv };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET MESSAGES
// ============================================================================
export const getMessages = async (conversationId, limit = 100) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:sender_id (
          id,
          username,
          display_name,
          avatar_url
        )
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(limit);

    if (error) throw error;

    // Get current user to determine sent/received
    const { data: { user } } = await supabase.auth.getUser();

    // Format messages
    const formattedMessages = data.map(msg => ({
      id: msg.id,
      sender: msg.sender.display_name,
      avatar: msg.sender.avatar_url || msg.sender.display_name?.charAt(0).toUpperCase(),
      text: msg.content,
      time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSent: msg.sender_id === user.id,
      read: msg.read
    }));

    return { success: true, messages: formattedMessages };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// SEND MESSAGE
// ============================================================================
export const sendMessage = async (conversationId, senderId, content, mediaUrl = null) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        content,
        media_url: mediaUrl,
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, message: data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// MARK MESSAGE AS READ
// ============================================================================
export const markMessageAsRead = async (messageId) => {
  try {
    const { error } = await supabase
      .from('messages')
      .update({ read: true })
      .eq('id', messageId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// MARK ALL MESSAGES AS READ
// ============================================================================
export const markAllMessagesAsRead = async (conversationId, userId) => {
  try {
    const { error } = await supabase
      .from('messages')
      .update({ read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// DELETE MESSAGE
// ============================================================================
export const deleteMessage = async (messageId) => {
  try {
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', messageId);

    if (error) throw error;
    return { success: true, message: 'Message deleted successfully' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET UNREAD MESSAGE COUNT
// ============================================================================
export const getUnreadCount = async (userId) => {
  try {
    // Get all conversations for user
    const { data: conversations, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`);

    if (convError) throw convError;

    const conversationIds = conversations.map(c => c.id);

    // Count unread messages
    const { count, error: countError } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .in('conversation_id', conversationIds)
      .neq('sender_id', userId)
      .eq('read', false);

    if (countError) throw countError;
    return { success: true, unreadCount: count || 0 };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// SUBSCRIBE TO NEW MESSAGES (Real-time)
// ============================================================================
export const subscribeToMessages = (conversationId, callback) => {
  const subscription = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  return subscription;
};

// ============================================================================
// UNSUBSCRIBE FROM MESSAGES
// ============================================================================
export const unsubscribeFromMessages = (subscription) => {
  if (subscription) {
    supabase.removeChannel(subscription);
  }
};

// ============================================================================
// SEARCH USERS FOR MESSAGING
// ============================================================================
export const searchUsersForMessage = async (searchQuery, currentUserId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url')
      .neq('id', currentUserId)
      .or(`username.ilike.%${searchQuery}%,display_name.ilike.%${searchQuery}%`)
      .limit(10);

    if (error) throw error;
    return { success: true, users: data };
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