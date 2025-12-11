// ============================================================================
// SERVICES/MESSAGESERVICE.JS - COMPLETE WITH READ RECEIPTS
// Single check: sent, Double check: read
// ============================================================================

import { supabase } from '../config/supabase';

// Helper: Ensure auth session
const ensureAuth = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session) {
    throw new Error('Authentication required. Please log in.');
  }
  return session.user;
};

// ============================================================================
// CREATE OR GET EXISTING CONVERSATION
// ============================================================================
export const createConversation = async (user1Id, user2Id) => {
  try {
    const user1 = await ensureAuth();
    if (user1.id !== user1Id) throw new Error('Unauthorized user');

    if (!user1Id || !user2Id) {
      throw new Error('Both user IDs are required');
    }

    if (user1Id === user2Id) {
      throw new Error('Cannot create conversation with yourself');
    }

    // Check if conversation already exists (in either direction)
    const { data: existingConversation, error: searchError } = await supabase
      .from('conversations')
      .select('*')
      .or(`and(participant_1_id.eq.${user1Id},participant_2_id.eq.${user2Id}),and(participant_1_id.eq.${user2Id},participant_2_id.eq.${user1Id})`)
      .maybeSingle();

    if (searchError && searchError.code !== 'PGRST116') {
      throw searchError;
    }

    if (existingConversation) {
      return { 
        success: true, 
        conversationId: existingConversation.id,
        conversation: existingConversation,
        message: 'Conversation found' 
      };
    }

    // Create new conversation with sorted IDs for consistency
    const [participant1, participant2] = [user1Id, user2Id].sort();

    const { data: newConversation, error: createError } = await supabase
      .from('conversations')
      .insert({
        participant_1_id: participant1,
        participant_2_id: participant2,
        created_at: new Date().toISOString(),
        last_message_at: new Date().toISOString()
      })
      .select()
      .single();

    if (createError) throw createError;

    return { 
      success: true, 
      conversationId: newConversation.id,
      conversation: newConversation,
      message: 'Conversation created' 
    };
  } catch (error) {
    console.error('Create conversation error:', error);
    return { success: false, error: error.message || 'Failed to create conversation' };
  }
};

// ============================================================================
// GET USER CONVERSATIONS WITH LAST MESSAGE & OTHER USER INFO
// ============================================================================
export const getConversations = async (userId) => {
  try {
    await ensureAuth();
    if (!userId) return { success: false, conversations: [] };
    
    const { data: conversations, error } = await supabase
      .from('conversations')
      .select(`
        *,
        participant_1:profiles!conversations_participant_1_id_fkey(
          id,
          username,
          display_name,
          avatar_url,
          verified
        ),
        participant_2:profiles!conversations_participant_2_id_fkey(
          id,
          username,
          display_name,
          avatar_url,
          verified
        )
      `)
      .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`)
      .order('last_message_at', { ascending: false });

    if (error) {
      console.error('Conversations fetch error:', error);
      throw error;
    }

    // Get last message for each conversation
    const conversationIds = conversations.map(c => c.id);
    const { data: lastMessages, error: lastMsgError } = await supabase
      .from('messages')
      .select('*, sender:profiles!messages_sender_id_fkey(id, username, display_name)')
      .in('conversation_id', conversationIds)
      .order('created_at', { ascending: false });

    if (lastMsgError) {
      console.error('Last messages fetch error:', lastMsgError);
      throw lastMsgError;
    }

    // Group messages by conversation
    const lastMessageMap = {};
    lastMessages?.forEach(msg => {
      if (!lastMessageMap[msg.conversation_id]) {
        lastMessageMap[msg.conversation_id] = msg;
      }
    });

    // Count unread messages per conversation
    const { data: unreadCounts, error: unreadError } = await supabase
      .from('messages')
      .select('conversation_id')
      .in('conversation_id', conversationIds)
      .neq('sender_id', userId)
      .eq('read', false);

    if (unreadError) console.warn('Unread count warning:', unreadError);

    const unreadMap = {};
    unreadCounts?.forEach(msg => {
      unreadMap[msg.conversation_id] = (unreadMap[msg.conversation_id] || 0) + 1;
    });

    // Format conversations with other user info
    const formattedConversations = conversations.map(conv => {
      const otherUser = conv.participant_1_id === userId 
        ? conv.participant_2 
        : conv.participant_1;

      const lastMessage = lastMessageMap[conv.id];

      return {
        id: conv.id,
        otherUser: {
          id: otherUser.id,
          username: otherUser.username,
          displayName: otherUser.display_name,
          avatar: otherUser.avatar_url,
          verified: otherUser.verified,
          isOnline: false // Add real-time presence if needed
        },
        lastMessage: lastMessage ? {
          content: lastMessage.content,
          senderId: lastMessage.sender_id,
          createdAt: lastMessage.created_at,
          read: lastMessage.read
        } : null,
        lastMessageAt: conv.last_message_at,
        createdAt: conv.created_at,
        unreadCount: unreadMap[conv.id] || 0
      };
    });

    return { success: true, conversations: formattedConversations };
  } catch (error) {
    console.error('Get conversations error:', error);
    return { success: false, conversations: [], error: error.message || 'Failed to load conversations' };
  }
};

// ============================================================================
// GET MESSAGES FOR A CONVERSATION
// ============================================================================
export const getMessages = async (conversationId, userId) => {
  try {
    await ensureAuth();
    if (!conversationId) {
      throw new Error('Conversation ID is required');
    }

    // Fetch messages with basic sender join
    const { data: messages, error: fetchError } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(
          id,
          username,
          display_name,
          avatar_url,
          verified
        )
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (fetchError) {
      console.error('Messages fetch error:', fetchError);
      throw fetchError;
    }

    // Handle reply_to separately
    const messagesWithReplies = await Promise.all(
      messages.map(async (msg) => {
        let replyTo = null;
        if (msg.reply_to_id) {
          const { data: replyData, error: replyError } = await supabase
            .from('messages')
            .select('content, created_at, sender:profiles!messages_sender_id_fkey(display_name)')
            .eq('id', msg.reply_to_id)
            .single();
          if (!replyError && replyData) {
            replyTo = {
              id: msg.reply_to_id,
              content: replyData.content,
              createdAt: replyData.created_at,
              senderName: replyData.sender?.display_name || 'Unknown'
            };
          }
        }
        return { ...msg, replyTo };
      })
    );

    // Mark messages as read
    if (userId) {
      const { error: readError } = await supabase
        .from('messages')
        .update({ read: true })
        .eq('conversation_id', conversationId)
        .neq('sender_id', userId)
        .eq('read', false);

      if (readError) console.warn('Mark read warning:', readError);
    }

    // Format messages
    const formattedMessages = messagesWithReplies.map(msg => ({
      id: msg.id,
      conversationId: msg.conversation_id,
      senderId: msg.sender_id,
      content: msg.content,
      createdAt: msg.created_at,
      updatedAt: msg.updated_at,
      read: msg.read,
      edited: msg.edited || false,
      replyTo: msg.replyTo,
      sender: {
        id: msg.sender.id,
        username: msg.sender.username,
        displayName: msg.sender.display_name,
        avatar: msg.sender.avatar_url,
        verified: msg.sender.verified
      }
    }));

    return { success: true, messages: formattedMessages };
  } catch (error) {
    console.error('Get messages error:', error);
    return { success: false, messages: [], error: error.message || 'Failed to load messages' };
  }
};

// ============================================================================
// SEND MESSAGE WITH REPLY SUPPORT
// ============================================================================
export const sendMessage = async (conversationId, senderId, content, replyToId = null) => {
  try {
    const sender = await ensureAuth();
    if (sender.id !== senderId) throw new Error('Unauthorized sender');

    if (!conversationId || !senderId || !content?.trim()) {
      throw new Error('Conversation ID, sender ID, and content are required');
    }

    const insertData = {
      conversation_id: conversationId,
      sender_id: senderId,
      content: content.trim(),
      created_at: new Date().toISOString(),
      read: false
    };

    if (replyToId) {
      insertData.reply_to_id = replyToId;
    }

    // Insert message
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert(insertData)
      .select('*, sender:profiles!messages_sender_id_fkey(id, username, display_name, avatar_url, verified)')
      .single();

    if (messageError) {
      console.error('Message insert error:', messageError);
      throw messageError;
    }

    // Update conversation last_message_at
    const { error: updateError } = await supabase
      .from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', conversationId);

    if (updateError) console.warn('Conv update warning:', updateError);

    // Fetch reply_to if needed
    let replyTo = null;
    if (replyToId) {
      const { data: replyData } = await supabase
        .from('messages')
        .select('content, created_at, sender:profiles!messages_sender_id_fkey(display_name)')
        .eq('id', replyToId)
        .single();
      if (replyData) {
        replyTo = {
          id: replyToId,
          content: replyData.content,
          createdAt: replyData.created_at,
          senderName: replyData.sender?.display_name || 'Unknown'
        };
      }
    }

    const formattedMessage = {
      id: message.id,
      conversationId: message.conversation_id,
      senderId: message.sender_id,
      content: message.content,
      createdAt: message.created_at,
      read: message.read,
      edited: false,
      replyTo,
      sender: {
        id: message.sender.id,
        username: message.sender.username,
        displayName: message.sender.display_name,
        avatar: message.sender.avatar_url,
        verified: message.sender.verified
      }
    };

    return { success: true, message: formattedMessage };
  } catch (error) {
    console.error('Send message error:', error);
    return { success: false, error: error.message || 'Failed to send message' };
  }
};

// ============================================================================
// UPDATE MESSAGE (FOR EDITING)
// ============================================================================
export const updateMessage = async (messageId, userId, newContent) => {
  try {
    await ensureAuth();
    if (!messageId || !userId || !newContent?.trim()) {
      throw new Error('Message ID, user ID, and new content are required');
    }

    // Verify ownership
    const { data: existingMessage, error: fetchError } = await supabase
      .from('messages')
      .select('sender_id, content')
      .eq('id', messageId)
      .single();

    if (fetchError) throw fetchError;

    if (existingMessage.sender_id !== userId) {
      throw new Error('You can only edit your own messages');
    }

    // Update message
    const { data: updatedMessage, error: updateError } = await supabase
      .from('messages')
      .update({
        content: newContent.trim(),
        updated_at: new Date().toISOString(),
        edited: true
      })
      .eq('id', messageId)
      .select('*, sender:profiles!messages_sender_id_fkey(id, username, display_name, avatar_url, verified)')
      .single();

    if (updateError) throw updateError;

    return {
      success: true,
      message: {
        id: updatedMessage.id,
        conversationId: updatedMessage.conversation_id,
        senderId: updatedMessage.sender_id,
        content: updatedMessage.content,
        createdAt: updatedMessage.created_at,
        updatedAt: updatedMessage.updated_at,
        read: updatedMessage.read,
        edited: updatedMessage.edited,
        sender: {
          id: updatedMessage.sender.id,
          username: updatedMessage.sender.username,
          displayName: updatedMessage.sender.display_name,
          avatar: updatedMessage.sender.avatar_url,
          verified: updatedMessage.sender.verified
        }
      }
    };
  } catch (error) {
    console.error('Update message error:', error);
    return { success: false, error: error.message || 'Failed to update message' };
  }
};

// ============================================================================
// DELETE MESSAGE
// ============================================================================
export const deleteMessage = async (messageId, userId) => {
  try {
    await ensureAuth();
    
    const { data: message, error: fetchError } = await supabase
      .from('messages')
      .select('sender_id')
      .eq('id', messageId)
      .single();

    if (fetchError) throw fetchError;

    if (message.sender_id !== userId) {
      throw new Error('You can only delete your own messages');
    }

    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', messageId);

    if (error) throw error;

    return { success: true, message: 'Message deleted' };
  } catch (error) {
    console.error('Delete message error:', error);
    return { success: false, error: error.message || 'Failed to delete message' };
  }
};

// ============================================================================
// DELETE CONVERSATION
// ============================================================================
export const deleteConversation = async (conversationId, userId) => {
  try {
    await ensureAuth();
    
    const { data: conversation, error: fetchError } = await supabase
      .from('conversations')
      .select('participant_1_id, participant_2_id')
      .eq('id', conversationId)
      .single();

    if (fetchError) throw fetchError;

    if (conversation.participant_1_id !== userId && conversation.participant_2_id !== userId) {
      throw new Error('You are not a participant in this conversation');
    }

    // Delete all messages first
    await supabase
      .from('messages')
      .delete()
      .eq('conversation_id', conversationId);

    // Delete conversation
    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', conversationId);

    if (error) throw error;

    return { success: true, message: 'Conversation deleted' };
  } catch (error) {
    console.error('Delete conversation error:', error);
    return { success: false, error: error.message || 'Failed to delete conversation' };
  }
};

// ============================================================================
// GET UNREAD MESSAGE COUNT
// ============================================================================
export const getUnreadCount = async (userId) => {
  try {
    await ensureAuth();
    if (!userId) return { success: false, count: 0 };

    const { data: conversations, error: convError } = await supabase
      .from('conversations')
      .select('id')
      .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`);

    if (convError) throw convError;

    if (!conversations || conversations.length === 0) {
      return { success: true, count: 0 };
    }

    const conversationIds = conversations.map(c => c.id);

    const { count, error } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .in('conversation_id', conversationIds)
      .neq('sender_id', userId)
      .eq('read', false);

    if (error) throw error;

    return { success: true, count: count || 0 };
  } catch (error) {
    console.error('Get unread count error:', error);
    return { success: false, count: 0, error: error.message };
  }
};