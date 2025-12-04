import React, { useState, useEffect, useRef } from 'react';
import { getCurrentUser } from '../../services/authService';
import { getConversations, getMessages, sendMessage } from '../../services/messageService';

const MessagesSection = ({ active, onMenuClick }) => {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadUserAndChats();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadUserAndChats = async () => {
    const { user } = await getCurrentUser();
    setCurrentUser(user);
    if (user) {
      const result = await getConversations(user.id);
      if (result.success) {
        setChats(result.conversations);
      }
    }
    setLoading(false);
  };

  const openChat = async (chat) => {
    setActiveChat(chat);
    const result = await getMessages(chat.id);
    if (result.success) {
      setMessages(result.messages);
    }
  };

  const sendMsg = async () => {
    if (!messageInput.trim() || !activeChat || !currentUser) return;

    const result = await sendMessage(activeChat.id, currentUser.id, messageInput);
    if (result.success) {
      setMessageInput('');
      await openChat(activeChat);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMsg();
    }
  };

  if (!active) return null;

  return (
    <section className="section active" id="messages">
      <div className="section-header">
        <button className="mobile-menu-btn" onClick={onMenuClick}>
          <i className="fas fa-bars"></i>
        </button>
        <h1 className="section-title"><i className="fas fa-comments"></i> Messages</h1>
      </div>

      <div className="messages-layout">
        <div className="kan-chat-list">
          <div className="kan-search-panel">
            <div className="kan-search-wrapper">
              <i className="fas fa-search kan-search-icon"></i>
              <input type="text" className="kan-search-input" placeholder="Search..." />
            </div>
          </div>
          <div className="kan-chat-list-scroll">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <i className="fas fa-spinner fa-spin"></i>
              </div>
            ) : chats.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                <i className="fas fa-comments" style={{ fontSize: '48px', opacity: 0.3 }}></i>
                <p>No conversations</p>
              </div>
            ) : (
              chats.map(chat => (
                <div 
                  key={chat.id}
                  className={`kan-chat-item ${activeChat?.id === chat.id ? 'active' : ''}`}
                  onClick={() => openChat(chat)}
                >
                  <div className="kan-chat-avatar-wrapper">
                    <div className="kan-chat-avatar">{chat.avatar}</div>
                  </div>
                  <div className="kan-chat-info">
                    <div className="kan-chat-top">
                      <div className="kan-chat-name">{chat.name}</div>
                      <div className="kan-chat-time">{chat.time}</div>
                    </div>
                    <div className="kan-chat-bottom">
                      <div className="kan-chat-preview">{chat.lastMessage}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="kan-chat-container">
          {!activeChat ? (
            <div className="kan-welcome-screen">
              <i className="fas fa-comments" style={{ fontSize: '64px', opacity: 0.3 }}></i>
              <div className="kan-welcome-text">Select a conversation</div>
            </div>
          ) : (
            <>
              <div className="kan-chat-header">
                <div className="kan-header-left">
                  <div className="kan-header-avatar">{activeChat.avatar}</div>
                  <div className="kan-header-info">
                    <div className="kan-header-name">{activeChat.name}</div>
                  </div>
                </div>
              </div>

              <div className="kan-messages-area">
                {messages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                    <p>No messages. Start chatting!</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className={`kan-message ${msg.isSent ? 'kan-sent' : 'kan-received'}`}>
                      <div className="kan-message-avatar">{msg.avatar}</div>
                      <div className="kan-message-content">
                        <div className="kan-message-bubble">
                          <div className="kan-message-text">{msg.text}</div>
                        </div>
                        <div className="kan-message-time">{msg.time}</div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="kan-input-area">
                <button className="kan-input-btn"><i className="fas fa-paperclip"></i></button>
                <input
                  type="text"
                  className="kan-message-input"
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <button className="kan-input-btn"><i className="fas fa-smile"></i></button>
                <button className="kan-send-btn" onClick={sendMsg}>
                  <i className="fas fa-paper-plane"></i>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default MessagesSection;