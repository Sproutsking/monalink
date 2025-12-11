import React, { useState, useEffect, useRef } from 'react';
import { getCurrentUser } from '../../services/authService';
import { getConversations, getMessages, sendMessage, createConversation, updateMessage, deleteMessage } from '../../services/messageService';
import { getUserProfile, followUser, unfollowUser, isFollowing } from '../../services/userService';
import ProfilePopupModal from '../../components/modals/ProfilePopupModal';

const MessagesSection = ({ active, onMenuClick, initialConversationId }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showMobileList, setShowMobileList] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeMessageMenu, setActiveMessageMenu] = useState(null);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showMemePicker, setShowMemePicker] = useState(false);
  const [gifSearchQuery, setGifSearchQuery] = useState('');
  const [memeSearchQuery, setMemeSearchQuery] = useState('');
  const [gifs, setGifs] = useState([]);
  const [memes, setMemes] = useState([]);
  const [reactions, setReactions] = useState({});
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [reactionTargetMsgId, setReactionTargetMsgId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [callStatus, setCallStatus] = useState('ringing');
  const [videoStatus, setVideoStatus] = useState('ringing');
  const [callTimer, setCallTimer] = useState(0);
  const callTimerRef = useRef(null);
  const [chatTheme, setChatTheme] = useState('dark');
  const [hiddenChats, setHiddenChats] = useState(new Set());
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);

  const messagesEndRef = useRef(null);
  const messagesAreaRef = useRef(null);
  const messageMenuRef = useRef(null);
  const reactionPickerRef = useRef(null);
  const chatMenuRef = useRef(null);
  const inputRef = useRef(null);
  const attachMenuRef = useRef(null);

  const reactionEmojis = ['❤️', '😂', '😍', '🔥', '👍', '😢', '😡', '🙌', '👏', '🎉', '💯', '✨', '💀', '😭', '🤣'];

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const extractMediaUrl = (content, type) => {
    const match = content.match(new RegExp(`\\[${type.toUpperCase()}:\\s*(.+?)\\]`));
    return match ? match[1] : null;
  };

  useEffect(() => {
    if (callStatus === 'connected') {
      callTimerRef.current = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      setCallTimer(0);
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    }
    return () => {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, [callStatus]);

  const startCall = () => {
    setShowCallModal(true);
    setCallStatus('ringing');
  };

  const acceptCall = () => setCallStatus('connected');
  const declineCall = () => {
    setCallStatus('ended');
    setTimeout(() => setShowCallModal(false), 1000);
  };
  const endCall = () => {
    setCallStatus('ended');
    setTimeout(() => setShowCallModal(false), 1000);
  };

  const startVideoCall = () => {
    setShowVideoModal(true);
    setVideoStatus('ringing');
  };

  const acceptVideoCall = () => setVideoStatus('connected');
  const declineVideoCall = () => {
    setVideoStatus('ended');
    setTimeout(() => setShowVideoModal(false), 1000);
  };
  const endVideoCall = () => {
    setVideoStatus('ended');
    setTimeout(() => setShowVideoModal(false), 1000);
  };

  const handleChatMenuAction = (action) => {
    switch (action) {
      case 'mute':
        showToast('Notifications muted for this chat');
        break;
      case 'block':
        showToast('User blocked');
        break;
      case 'clear-chat':
        showToast('Chat cleared');
        setMessages([]);
        break;
      case 'delete-chat':
        showToast('Chat deleted permanently');
        setActiveConversation(null);
        setMessages([]);
        setConversations(prev => prev.filter(c => c.id !== activeConversation?.id));
        setShowMobileList(true);
        break;
      case 'report':
        showToast('Chat reported');
        break;
      case 'theme-toggle':
        const newTheme = chatTheme === 'dark' ? 'light' : 'dark';
        setChatTheme(newTheme);
        showToast(`Switched to ${newTheme} theme`);
        break;
      default:
        break;
    }
    setShowChatMenu(false);
  };

  const hideChat = (chatId, e) => {
    e.stopPropagation();
    setHiddenChats(prev => new Set([...prev, chatId]));
    showToast('Chat hidden');
  };

  const handleDeleteMessage = async (msgId) => {
    if (!msgId || !currentUser) return;
    const result = await deleteMessage(msgId, currentUser.id);
    if (result.success) {
      setMessages(prev => prev.filter(m => m.id !== msgId));
      showToast('Message deleted');
    } else {
      showToast(result.error || 'Failed to delete message', 'error');
    }
    setActiveMessageMenu(null);
  };

  const handleEditMessage = (msg) => {
    if (!msg) return;
    setEditingMessage(msg);
    setMessageInput(msg.content);
    setActiveMessageMenu(null);
    inputRef.current?.focus();
  };

  const handleReplyToMessage = (msg) => {
    if (!msg) return;
    setReplyingTo(msg);
    setActiveMessageMenu(null);
    inputRef.current?.focus();
  };

  const cancelReply = () => setReplyingTo(null);
  const cancelEdit = () => {
    setEditingMessage(null);
    setMessageInput('');
  };

  useEffect(() => {
    if (active) {
      init();
    }
  }, [active]);

  useEffect(() => {
    if (initialConversationId && conversations.length > 0) {
      const conv = conversations.find(c => c && c.id === initialConversationId);
      if (conv) openConversation(conv);
    }
  }, [initialConversationId, conversations]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadTrendingGifs();
    loadTrendingMemes();
  }, []);

  useEffect(() => {
    const isMobile = window.innerWidth <= 768;
    if (isMobile && !activeConversation) {
      setShowMobileList(true);
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const init = async () => {
    setLoading(true);
    try {
      const { user } = await getCurrentUser();
      if (user) {
        setCurrentUser(user);
        await loadConversations(user.id);
      }
    } catch (error) {
      console.error('Init error:', error);
      showToast('Failed to initialize messages', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadConversations = async (userId) => {
    try {
      const result = await getConversations(userId);
      if (result.success) {
        setConversations(result.conversations?.filter(conv => conv && conv.id) || []);
      }
    } catch (error) {
      console.error('Load conversations error:', error);
      showToast('Failed to load conversations', 'error');
    }
  };

  const openConversation = async (conversation) => {
    if (!conversation || !conversation.id) return;
    setActiveConversation(conversation);
    setShowMobileList(false);
    try {
      const result = await getMessages(conversation.id, currentUser.id);
      if (result.success) {
        setMessages(result.messages?.filter(msg => msg && msg.id) || []);
        // Reload conversations to update unread counts
        await loadConversations(currentUser.id);
      }
    } catch (error) {
      console.error('Open conversation error:', error);
      showToast('Failed to load messages', 'error');
    }
  };

  const openProfilePopup = async (userId, e) => {
    if (!userId) return;
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!currentUser) {
      showToast('Please log in to view profiles', 'error');
      window.location.replace('/');
      return;
    }
    try {
      const result = await getUserProfile(userId);
      if (result.success) {
        const followCheck = await isFollowing(currentUser.id, userId);
        const profileData = {
          ...result.profile,
          isFollowing: followCheck.success ? followCheck.isFollowing : false
        };
        setSelectedUser(profileData);
        setShowProfileModal(true);
      } else {
        showToast('Failed to load profile', 'error');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      showToast('Failed to load profile', 'error');
    }
  };

  const sendMsg = async () => {
    if (!messageInput.trim() || !activeConversation || !activeConversation.id || !currentUser || sending) return;
    setSending(true);
    try {
      let content = messageInput;

      if (editingMessage) {
        const result = await updateMessage(editingMessage.id, currentUser.id, content);
        if (result.success) {
          setMessages(prev => prev.map(m => 
            m.id === editingMessage.id ? result.message : m
          ));
          setEditingMessage(null);
          setMessageInput('');
          showToast('Message edited');
        } else {
          showToast(result.error || 'Failed to edit message', 'error');
        }
      } else {
        const result = await sendMessage(activeConversation.id, currentUser.id, content, replyingTo?.id);
        if (result.success && result.message && result.message.id) {
          setMessageInput('');
          setReplyingTo(null);
          setMessages(prev => [...prev, result.message]);
          await loadConversations(currentUser.id);
        } else {
          showToast(result.error || 'Failed to send message', 'error');
        }
      }
    } catch (error) {
      console.error('Send message error:', error);
      showToast('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMsg();
    }
  };

  const addReaction = async (messageId, emoji) => {
    if (!messageId) return;
    setReactions(prev => {
      const current = prev[messageId] || {};
      const count = (current[emoji] || 0) + 1;
      return { ...prev, [messageId]: { ...current, [emoji]: count } };
    });
    setShowReactionPicker(false);
    showToast(`Reacted with ${emoji}`);
  };

  const loadTrendingGifs = async () => {
    try {
      const response = await fetch(`https://api.giphy.com/v1/gifs/trending?api_key=YOUR_GIPHY_KEY&limit=20&rating=g`);
      const data = await response.json();
      setGifs((data.data || []).filter(gif => gif && gif.id) || []);
    } catch (error) {
      console.error('Error loading GIFs:', error);
      showToast('Failed to load GIFs', 'error');
    }
  };

  const searchGifs = async (query) => {
    if (!query.trim()) return loadTrendingGifs();
    try {
      const response = await fetch(`https://api.giphy.com/v1/gifs/search?api_key=YOUR_GIPHY_KEY&q=${encodeURIComponent(query)}&limit=20&rating=g`);
      const data = await response.json();
      setGifs((data.data || []).filter(gif => gif && gif.id) || []);
    } catch (error) {
      console.error('Error searching GIFs:', error);
    }
  };

  const loadTrendingMemes = async () => {
    try {
      const response = await fetch('https://www.reddit.com/r/memes/hot.json?limit=20');
      const data = await response.json();
      setMemes((data.data?.children || []).filter(child => child && child.data && child.data.id).map(child => child.data) || []);
    } catch (error) {
      console.error('Error loading memes:', error);
      showToast('Failed to load memes', 'error');
    }
  };

  const searchMemes = async (query) => {
    if (!query.trim()) return loadTrendingMemes();
    try {
      const response = await fetch(`https://www.reddit.com/r/memes/search.json?q=${encodeURIComponent(query)}&limit=20&sort=relevance`);
      const data = await response.json();
      setMemes((data.data?.children || []).filter(child => child && child.data && child.data.id).map(child => child.data) || []);
    } catch (error) {
      console.error('Error searching memes:', error);
    }
  };

  const insertGifOrMeme = (mediaUrl, type) => {
    if (!mediaUrl) return;
    setMessageInput(prev => prev + ` [${type.toUpperCase()}: ${mediaUrl}] `);
    setShowGifPicker(false);
    setShowMemePicker(false);
    setGifSearchQuery('');
    setMemeSearchQuery('');
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (activeMessageMenu && messageMenuRef.current && !messageMenuRef.current.contains(e.target)) {
        setActiveMessageMenu(null);
      }
      if (showReactionPicker && reactionPickerRef.current && !reactionPickerRef.current.contains(e.target)) {
        setShowReactionPicker(false);
      }
      if (showChatMenu && chatMenuRef.current && !chatMenuRef.current.contains(e.target)) {
        setShowChatMenu(false);
      }
      if (showAttachMenu && attachMenuRef.current && !attachMenuRef.current.contains(e.target)) {
        setShowAttachMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeMessageMenu, showReactionPicker, showChatMenu, showAttachMenu]);

  const formatMessageTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMs / 3600000);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const renderAvatar = (avatar, size = 'small') => {
    if (avatar && avatar.startsWith('http')) {
      return (
        <div className={`avatar-wrapper ${size}`}>
          <img src={avatar} alt="Avatar" className="avatar-img" />
        </div>
      );
    }
    return (
      <div className={`avatar-initial ${size}`}>
        {avatar?.charAt(0).toUpperCase() || 'U'}
      </div>
    );
  };

  const renderMessageReactions = (msgId) => {
    if (!msgId) return null;
    const msgReactions = reactions[msgId] || {};
    if (Object.keys(msgReactions).length === 0) return null;
    return (
      <div className="message-reactions">
        {Object.entries(msgReactions).map(([emoji, count]) => (
          <span key={emoji} className="reaction-emoji" onClick={() => addReaction(msgId, emoji)}>
            {emoji} {count}
          </span>
        ))}
      </div>
    );
  };

  const filteredConversations = conversations.filter(conv => {
    if (hiddenChats.has(conv.id)) return false;
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      conv.otherUser?.displayName?.toLowerCase().includes(query) ||
      conv.otherUser?.username?.toLowerCase().includes(query) ||
      conv.lastMessage?.content?.toLowerCase().includes(query)
    );
  });

  if (!active) return null;

  const currentMessage = messages.find(m => m && m.id === activeMessageMenu);
  const isOwnMessage = currentMessage?.senderId === currentUser?.id;

  return (
    <section className={`section active messages-section theme-${chatTheme}`} id="messages">
      <div className="section-header">
        <button className="mobile-menu-btn" onClick={onMenuClick}>
          <i className="fas fa-bars"></i>
        </button>
        <h1 className="section-title">
          <i className="fas fa-comments"></i> Messages
        </h1>
      </div>
      <div className="messages-layout">
        <div className={`kan-chat-list ${showMobileList ? 'active' : ''}`}>
          <div className="kan-search-panel">
            <div className="kan-search-wrapper">
              <i className="fas fa-search kan-search-icon"></i>
              <input
                type="text"
                className="kan-search-input"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="kan-chat-list-scroll">
            {loading ? (
              <div className="messages-loading">
                <div className="spinner"></div>
                <p>Loading conversations...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="messages-empty">
                <i className="fas fa-comments"></i>
                <h3>No conversations yet</h3>
                <p>Start a conversation by visiting a user's profile</p>
              </div>
            ) : (
              filteredConversations.map(conv => (
                conv && conv.id ? (
                  <div
                    key={conv.id}
                    className={`kan-chat-item ${activeConversation?.id === conv.id ? 'active' : ''}`}
                  >
                    <div 
                      className="kan-chat-item-content"
                      onClick={() => openConversation(conv)}
                    >
                      <div 
                        className="kan-chat-avatar-wrapper"
                        onClick={(e) => {
                          e.stopPropagation();
                          conv.otherUser && openProfilePopup(conv.otherUser.id, e);
                        }}
                      >
                        {renderAvatar(conv.otherUser?.avatar, 'medium')}
                        {conv.otherUser?.isOnline && <div className="kan-online-indicator"></div>}
                      </div>
                      <div className="kan-chat-info">
                        <div className="kan-chat-top">
                          <div 
                            className="kan-chat-name"
                            onClick={(e) => {
                              e.stopPropagation();
                              conv.otherUser && openProfilePopup(conv.otherUser.id, e);
                            }}
                          >
                            {conv.otherUser?.displayName || 'Unknown'}
                            {conv.otherUser?.verified && <i className="fas fa-check-circle verified-badge"></i>}
                          </div>
                          {conv.lastMessage && <div className="kan-chat-time">{formatMessageTime(conv.lastMessage.createdAt)}</div>}
                        </div>
                        <div className="kan-chat-bottom">
                          <div className="kan-chat-preview">
                            {conv.lastMessage ? (
                              <>
                                {conv.lastMessage.senderId === currentUser.id && <span className="sent-indicator">You: </span>}
                                {conv.lastMessage.content}
                              </>
                            ) : <span className="no-messages">No messages yet</span>}
                          </div>
                          {conv.unreadCount > 0 && (
                            <div className="kan-chat-badge">{conv.unreadCount}</div>
                          )}
                        </div>
                      </div>
                    </div>
                    <button 
                      className="hide-chat-btn"
                      onClick={(e) => hideChat(conv.id, e)}
                      title="Hide chat"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ) : null
              ))
            )}
          </div>
        </div>

        <div className="kan-chat-container">
          {!activeConversation ? (
            <div className="kan-welcome-screen">
              <i className="fas fa-comments kan-welcome-icon"></i>
              <h3>Select a conversation</h3>
              <p>Choose from the left to start chatting</p>
            </div>
          ) : (
            <>
              <div className="kan-chat-header">
                <button className="mobile-back-btn" onClick={() => setShowMobileList(true)}>
                  <i className="fas fa-arrow-left"></i>
                </button>
                <div 
                  className="kan-header-left"
                  onClick={(e) => activeConversation.otherUser && openProfilePopup(activeConversation.otherUser.id, e)}
                >
                  <div className="kan-header-avatar">
                    {renderAvatar(activeConversation.otherUser?.avatar, 'medium')}
                  </div>
                  <div className="kan-header-info">
                    <div className="kan-header-name">
                      {activeConversation.otherUser?.displayName || 'Unknown'}
                      {activeConversation.otherUser?.verified && <i className="fas fa-check-circle verified-badge"></i>}
                    </div>
                    <div className="kan-header-status">
                      {activeConversation.otherUser?.isOnline ? (
                        <>
                          <i className="fas fa-circle online-dot"></i> Online
                        </>
                      ) : (
                        <span>@{activeConversation.otherUser?.username}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="kan-header-actions">
                  <button className="kan-header-btn" title="Voice Call" onClick={startCall}>
                    <i className="fas fa-phone"></i>
                  </button>
                  <button className="kan-header-btn" title="Video Call" onClick={startVideoCall}>
                    <i className="fas fa-video"></i>
                  </button>
                  <button className="kan-header-btn" title="More Options" onClick={() => setShowChatMenu(!showChatMenu)}>
                    <i className="fas fa-ellipsis-v"></i>
                  </button>
                </div>
              </div>

              {showChatMenu && (
                <div className="chat-menu-dropdown" ref={chatMenuRef}>
                  <button onClick={() => handleChatMenuAction('theme-toggle')}>
                    <i className={`fas fa-${chatTheme === 'dark' ? 'sun' : 'moon'}`}></i> 
                    {chatTheme === 'dark' ? 'Light' : 'Dark'} Theme
                  </button>
                  <button onClick={() => handleChatMenuAction('mute')}>
                    <i className="fas fa-bell-slash"></i> Mute Notifications
                  </button>
                  <button onClick={() => handleChatMenuAction('clear-chat')}>
                    <i className="fas fa-broom"></i> Clear Chat
                  </button>
                  <button onClick={() => handleChatMenuAction('block')}>
                    <i className="fas fa-user-slash"></i> Block User
                  </button>
                  <button className="danger" onClick={() => handleChatMenuAction('delete-chat')}>
                    <i className="fas fa-trash"></i> Delete Chat
                  </button>
                  <button className="danger" onClick={() => handleChatMenuAction('report')}>
                    <i className="fas fa-flag"></i> Report
                  </button>
                </div>
              )}

              <div className="kan-messages-area" ref={messagesAreaRef}>
                {messages.length === 0 ? (
                  <div className="messages-empty-chat">
                    <div className="empty-chat-avatar">{renderAvatar(activeConversation.otherUser?.avatar)}</div>
                    <h4>{activeConversation.otherUser?.displayName || 'Unknown'}</h4>
                    <p>@{activeConversation.otherUser?.username || ''}</p>
                    <span>Say hi to start chatting!</span>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, index) => (
                      msg && msg.id ? (
                        <div
                          key={msg.id}
                          className={`kan-message ${msg.senderId === currentUser?.id ? 'kan-sent' : 'kan-received'} ${activeMessageMenu === msg.id ? 'menu-open' : ''}`}
                        >
                          {msg.senderId !== currentUser?.id && (index === 0 || messages[index - 1]?.senderId !== msg.senderId) && (
                            <div 
                              className="kan-message-avatar"
                              onClick={(e) => openProfilePopup(msg.senderId, e)}
                            >
                              {renderAvatar(msg.sender?.avatar || activeConversation.otherUser?.avatar)}
                            </div>
                          )}
                          <div className="kan-message-content">
                            {msg.replyTo && (
                              <div className="message-reply-context">
                                <i className="fas fa-reply"></i>
                                <span>Replying to: {msg.replyTo.content?.substring(0, 50)}...</span>
                              </div>
                            )}
                            <div className="kan-message-bubble">
                              <div className="kan-message-text">{msg.content}</div>
                              {extractMediaUrl(msg.content, 'gif') && <img src={extractMediaUrl(msg.content, 'gif')} alt="GIF" className="embedded-gif" />}
                              {extractMediaUrl(msg.content, 'meme') && <img src={extractMediaUrl(msg.content, 'meme')} alt="Meme" className="embedded-meme" />}
                              {msg.edited && <span className="edited-label">edited</span>}
                              {renderMessageReactions(msg.id)}
                            </div>
                            <div className="kan-message-time">
                              {formatMessageTime(msg.createdAt)}
                              {msg.senderId === currentUser?.id && (
                                <i className={`fas ${msg.read ? 'fa-check-double' : 'fa-check'} read-receipt ${msg.read ? 'read' : ''}`}></i>
                              )}
                            </div>
                          </div>
                          <button 
                            className="kan-message-dots-btn" 
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMessageMenu(activeMessageMenu === msg.id ? null : msg.id);
                            }}
                          >
                            <i className="fas fa-ellipsis-h"></i>
                          </button>
                          {activeMessageMenu === msg.id && (
                            <div className="message-menu" ref={messageMenuRef}>
                              <button onClick={() => { handleReplyToMessage(msg); setActiveMessageMenu(null); }}>
                                <i className="fas fa-reply"></i> Reply
                              </button>
                              <button onClick={() => { 
                                setReactionTargetMsgId(msg.id);
                                setShowReactionPicker(true);
                                setActiveMessageMenu(null);
                              }}>
                                <i className="fas fa-smile"></i> React
                              </button>
                              {msg.senderId === currentUser?.id ? (
                                <>
                                  <button onClick={() => handleEditMessage(msg)}>
                                    <i className="fas fa-edit"></i> Edit
                                  </button>
                                  <button className="danger" onClick={() => handleDeleteMessage(msg.id)}>
                                    <i className="fas fa-trash"></i> Delete
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button onClick={() => { showToast('Message forwarded'); setActiveMessageMenu(null); }}>
                                    <i className="fas fa-share"></i> Forward
                                  </button>
                                  <button className="danger" onClick={() => { showToast('Message reported'); setActiveMessageMenu(null); }}>
                                    <i className="fas fa-flag"></i> Report
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      ) : null
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              <div className="kan-input-area">
                {(replyingTo || editingMessage) && (
                  <div className="input-context-bar">
                    <div className="context-info">
                      <i className={`fas fa-${editingMessage ? 'edit' : 'reply'}`}></i>
                      <span>
                        {editingMessage ? 'Editing message' : `Replying to ${replyingTo?.sender?.displayName || 'message'}`}
                      </span>
                      <div className="context-preview">{editingMessage?.content || replyingTo?.content}</div>
                    </div>
                    <button className="cancel-context-btn" onClick={editingMessage ? cancelEdit : cancelReply}>
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
                <div className="kan-input-row">
                  <button 
                    className="kan-attach-btn" 
                    title="Attachments" 
                    onClick={() => setShowAttachMenu(!showAttachMenu)}
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                  
                  {showAttachMenu && (
                    <div className="attach-menu" ref={attachMenuRef}>
                      <button onClick={() => { showToast('File upload coming soon'); setShowAttachMenu(false); }}>
                        <i className="fas fa-paperclip"></i>
                        <span>File</span>
                      </button>
                      <button onClick={() => { setShowMemePicker(true); loadTrendingMemes(); setShowAttachMenu(false); }}>
                        <i className="fas fa-image"></i>
                        <span>Image</span>
                      </button>
                      <button onClick={() => { setShowGifPicker(true); loadTrendingGifs(); setShowAttachMenu(false); }}>
                        <i className="fas fa-gift"></i>
                        <span>GIF</span>
                      </button>
                      <button onClick={() => { showToast('Emoji picker coming soon'); setShowAttachMenu(false); }}>
                        <i className="fas fa-smile"></i>
                        <span>Emoji</span>
                      </button>
                    </div>
                  )}

                  <div className="kan-input-wrapper">
                    <textarea
                      ref={inputRef}
                      className="kan-message-input"
                      placeholder="Type a message..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      rows={1}
                      disabled={sending}
                    />
                  </div>
                  
                  <button
                    className={`kan-send-btn ${messageInput.trim() ? 'active' : ''}`}
                    onClick={sendMsg}
                    disabled={!messageInput.trim() || sending}
                  >
                    {sending ? (
                      <i className="fas fa-spinner fa-spin"></i>
                    ) : editingMessage ? (
                      <i className="fas fa-check"></i>
                    ) : (
                      <i className="fas fa-paper-plane"></i>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}

          {showGifPicker && (
            <div className="media-picker-overlay" onClick={() => setShowGifPicker(false)}>
              <div className="media-picker" onClick={(e) => e.stopPropagation()}>
                <div className="media-picker-header">
                  <h3><i className="fas fa-gift"></i> Choose a GIF</h3>
                  <button className="close-picker-btn" onClick={() => setShowGifPicker(false)}>
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                <input 
                  type="text" 
                  placeholder="Search GIFs..." 
                  value={gifSearchQuery}
                  onChange={(e) => { setGifSearchQuery(e.target.value); searchGifs(e.target.value); }}
                  className="media-search-input"
                />
                <div className="media-grid">
                  {gifs.map(gif => (
                    gif && gif.id ? (
                      <img 
                        key={gif.id} 
                        src={gif.images?.fixed_height?.url || gif.images?.original?.url || ''} 
                        alt="GIF" 
                        onClick={() => insertGifOrMeme(gif.images?.fixed_height?.url || gif.images?.original?.url || '', 'gif')}
                        className="media-item"
                      />
                    ) : null
                  ))}
                </div>
              </div>
            </div>
          )}

          {showMemePicker && (
            <div className="media-picker-overlay" onClick={() => setShowMemePicker(false)}>
              <div className="media-picker" onClick={(e) => e.stopPropagation()}>
                <div className="media-picker-header">
                  <h3><i className="fas fa-image"></i> Choose a Meme</h3>
                  <button className="close-picker-btn" onClick={() => setShowMemePicker(false)}>
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                <input 
                  type="text" 
                  placeholder="Search Memes..." 
                  value={memeSearchQuery}
                  onChange={(e) => { setMemeSearchQuery(e.target.value); searchMemes(e.target.value); }}
                  className="media-search-input"
                />
                <div className="media-grid">
                  {memes.map(meme => (
                    meme && meme.id ? (
                      <img 
                        key={meme.id} 
                        src={meme.url || (meme.preview?.images?.[0]?.source?.url) || ''} 
                        alt="Meme" 
                        onClick={() => insertGifOrMeme(meme.url || (meme.preview?.images?.[0]?.source?.url) || '', 'meme')}
                        className="media-item"
                      />
                    ) : null
                  ))}
                </div>
              </div>
            </div>
          )}

          {showReactionPicker && reactionTargetMsgId && (
            <div className="reaction-picker" ref={reactionPickerRef}>
              {reactionEmojis.map(emoji => (
                <button key={emoji} onClick={() => addReaction(reactionTargetMsgId, emoji)}>{emoji}</button>
              ))}
            </div>
          )}

          {showCallModal && (
            <div className="call-modal-overlay">
              <div className="call-modal">
                <div className="call-header">
                  <div className="call-avatar">
                    {renderAvatar(activeConversation.otherUser?.avatar, 'large')}
                  </div>
                  <h2>{activeConversation.otherUser?.displayName || 'Unknown'}</h2>
                  <p className="call-status-text">{callStatus === 'ringing' ? 'Calling...' : callStatus === 'connected' ? 'Connected' : 'Call Ended'}</p>
                </div>
                {callStatus === 'connected' && (
                  <div className="call-timer">
                    {Math.floor(callTimer / 60).toString().padStart(2, '0')}:{(callTimer % 60).toString().padStart(2, '0')}
                  </div>
                )}
                <div className="call-status">
                  <i className={`fas fa-${callStatus === 'ringing' ? 'phone' : callStatus === 'connected' ? 'phone-alt' : 'phone-slash'} call-icon`}></i>
                </div>
                <div className="call-controls">
                  {callStatus === 'ringing' && (
                    <>
                      <button className="call-btn accept" onClick={acceptCall} title="Accept">
                        <i className="fas fa-phone"></i>
                      </button>
                      <button className="call-btn decline" onClick={declineCall} title="Decline">
                        <i className="fas fa-phone-slash"></i>
                      </button>
                    </>
                  )}
                  {callStatus === 'connected' && (
                    <>
                      <button className="call-btn mute" onClick={() => showToast('Mute toggled')} title="Mute">
                        <i className="fas fa-microphone-slash"></i>
                      </button>
                      <button className="call-btn speaker" onClick={() => showToast('Speaker toggled')} title="Speaker">
                        <i className="fas fa-volume-up"></i>
                      </button>
                      <button className="call-btn end" onClick={endCall} title="End Call">
                        <i className="fas fa-phone-slash"></i>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {showVideoModal && (
            <div className="video-modal-overlay">
              <div className="video-modal">
                <div className="video-header">
                  <h2>{activeConversation.otherUser?.displayName || 'Unknown'}</h2>
                  <p className="video-status-text">{videoStatus === 'ringing' ? 'Calling...' : videoStatus === 'connected' ? 'Connected' : 'Call Ended'}</p>
                </div>
                <div className="video-container">
                  <div className="video-placeholder remote">
                    {renderAvatar(activeConversation.otherUser?.avatar, 'large')}
                    <p>Remote Video</p>
                  </div>
                  <div className="video-placeholder local">
                    {renderAvatar(currentUser?.avatar, 'medium')}
                    <p>You</p>
                  </div>
                </div>
                <div className="video-controls">
                  {videoStatus === 'ringing' && (
                    <>
                      <button className="video-btn accept" onClick={acceptVideoCall} title="Accept">
                        <i className="fas fa-video"></i>
                      </button>
                      <button className="video-btn decline" onClick={declineVideoCall} title="Decline">
                        <i className="fas fa-video-slash"></i>
                      </button>
                    </>
                  )}
                  {videoStatus === 'connected' && (
                    <>
                      <button className="video-btn mute" onClick={() => showToast('Camera toggled')} title="Camera">
                        <i className="fas fa-video-slash"></i>
                      </button>
                      <button className="video-btn mic" onClick={() => showToast('Mic toggled')} title="Microphone">
                        <i className="fas fa-microphone-slash"></i>
                      </button>
                      <button className="video-btn switch" onClick={() => showToast('Camera switched')} title="Switch Camera">
                        <i className="fas fa-exchange-alt"></i>
                      </button>
                      <button className="video-btn end" onClick={endVideoCall} title="End Call">
                        <i className="fas fa-phone-slash"></i>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="toasts-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast-glass ${toast.type}`}>
            <i className={`fas ${toast.type === 'error' ? 'fa-exclamation-circle' : toast.type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}`}></i>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {showProfileModal && selectedUser && selectedUser.id && (
        <ProfilePopupModal
          user={selectedUser}
          currentUser={currentUser}
          onClose={() => {
            setShowProfileModal(false);
            setSelectedUser(null);
          }}
          onMessage={(userId) => {
            if (!userId) return;
            createConversation(currentUser.id, userId).then(result => {
              if (result.success && result.conversationId) {
                const conv = conversations.find(c => c && c.id === result.conversationId) || { id: result.conversationId, otherUser: selectedUser };
                openConversation(conv);
                setShowProfileModal(false);
              } else {
                showToast('Failed to start conversation', 'error');
              }
            }).catch(error => {
              console.error('Error creating conversation:', error);
              showToast('Failed to start conversation', 'error');
            });
          }}
          onFollow={async () => {
            if (!selectedUser.id) return;
            try {
              const result = await followUser(currentUser.id, selectedUser.id);
              if (result.success) {
                showToast('Followed!');
                setSelectedUser(prev => ({ ...prev, isFollowing: true }));
              } else {
                showToast('Failed to follow', 'error');
              }
            } catch (error) {
              console.error('Follow error:', error);
              showToast('Failed to follow', 'error');
            }
          }}
          onUnfollow={async () => {
            if (!selectedUser.id) return;
            try {
              const result = await unfollowUser(currentUser.id, selectedUser.id);
              if (result.success) {
                showToast('Unfollowed');
                setSelectedUser(prev => ({ ...prev, isFollowing: false }));
              } else {
                showToast('Failed to unfollow', 'error');
              }
            } catch (error) {
              console.error('Unfollow error:', error);
              showToast('Failed to unfollow', 'error');
            }
          }}
        />
      )}
    </section>
  );
};

export default MessagesSection;