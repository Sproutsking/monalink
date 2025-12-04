import React, { useState, useEffect, useRef } from 'react';

// Backend Prep: Integrate WebSocket for real-time messages (e.g., socket.io: socket.emit('join', community.id); socket.on('message', addMessage);).
// For Web3: Use wagmi/viem for Monad chain wallet connect; fetch NFT PFP via contract calls (e.g., getNFTMetadata(userAddress, tokenId)).
// Verification: On join, trigger captcha (e.g., reCAPTCHA) or wallet signature challenge.
// Roles: Fetch roles from /api/communities/{id}/roles; update via PATCH.

const CommunityChat = ({ community = {}, onBack = () => {}, onLeaveCommunity = () => {}, onMenuClick = () => {} }) => {
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([]); // API: Load from /api/communities/{id}/messages?limit=50
  const [messageInput, setMessageInput] = useState('');
  const [announcementInput, setAnnouncementInput] = useState('');
  const [showEmojiPanel, setShowEmojiPanel] = useState(false);
  const [showAttachmentPanel, setShowAttachmentPanel] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showMembersPage, setShowMembersPage] = useState(false);
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false); // Community profile
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(null); // User profile popup
  const [showMessageMenu, setShowMessageMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showReactionPanel, setShowReactionPanel] = useState(false);
  const [filteredMessages, setFilteredMessages] = useState([]);
  const [members, setMembers] = useState([]); // API: /api/communities/{id}/members
  const [announcements, setAnnouncements] = useState([]); // API: /api/communities/{id}/announcements
  const [communityName, setCommunityName] = useState(community.name || 'Community');
  const [communityEmoji, setCommunityEmoji] = useState(community.emoji || '🌍');
  const [communityDesc, setCommunityDesc] = useState(community.preview || 'A vibrant community discussing blockchain and DeFi.');
  const isAdmin = !!community.isAdmin; // From auth/community data
  const hasPremium = false; // Check subscription via API

  // Web3: Mock user; integrate wallet: const { address } = useAccount();
  const currentUser = { id: 'user1', name: 'You', avatar: 'Y' };

  const reactions = ['👍', '❤️', '😂', '🔥', '👏', '😢']; // Expand with more

  // Simulated initial load (replace with real API calls)
  useEffect(() => {
    // Simulate fetching messages, members, announcements
    const starterMessages = [
      { id: 1, author: 'Alice', avatar: 'A', text: 'Welcome to the community!', time: '09:00', sent: false, reactions: {} },
      { id: 2, author: 'Bob', avatar: 'B', text: 'Hello everyone 👋', time: '09:02', sent: false, reactions: { '👍': 1 } },
    ];
    const starterMembers = [
      { id: 'u1', name: 'Alice', role: 'mod', status: 'online' },
      { id: 'u2', name: 'Bob', role: 'member', status: 'offline' },
    ];
    const starterAnnouncements = [
      { id: 'a1', author: 'Moderator', time: '08:00', text: 'Please read the rules.' }
    ];

    setMessages(starterMessages);
    setMembers(starterMembers);
    setAnnouncements(starterAnnouncements);
  }, [community.id]); // re-run if community changes

  // Keep filteredMessages in sync with messages or search term
  useEffect(() => {
    if (searchTerm) {
      const filtered = messages.filter(msg =>
        (msg.text || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (msg.author || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMessages(filtered);
    } else {
      setFilteredMessages(messages);
    }
  }, [searchTerm, messages]);

  // scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, filteredMessages]);

  const sendMessage = () => {
    if (!messageInput.trim()) return;
    const newMsg = {
      id: Date.now(),
      author: currentUser.name,
      avatar: currentUser.avatar,
      text: messageInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sent: true,
      reactions: {},
    };
    // API: POST to /api/communities/{id}/messages, then socket.emit('newMessage', newMsg)
    setMessages(prev => [...prev, newMsg]);
    setMessageInput('');
    // Optionally scroll to bottom after state updates
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const addReaction = (emoji, messageId) => {
    setMessages(prev => prev.map(msg =>
      msg.id === messageId
        ? { ...msg, reactions: { ...msg.reactions, [emoji]: (msg.reactions?.[emoji] || 0) + 1 } }
        : msg
    ));
    setShowReactionPanel(false);
    setSelectedMessage(null);
    // API: POST to /api/messages/{id}/react with { emoji }
  };

  const handleFileAttach = (type) => {
    // Simulate upload; API: POST to /api/upload, get URL, append to message
    alert(`Uploading ${type}...`);
    setShowAttachmentPanel(false);
  };

  const openUserProfile = (user) => {
    setShowUserProfile(user);
  };

  const handleMessageAction = (action, msg) => {
    setShowMessageMenu(false);
    switch (action) {
      case 'reply':
        // prefill message input with a mention-style reply
        setMessageInput(prev => `@${msg.author} ${prev}`);
        // focus behavior can be added via refs if desired
        break;
      case 'pin':
        alert('Pinned!');
        break;
      case 'share':
        try {
          navigator.clipboard.writeText(msg.text || '');
          alert('Copied!');
        } catch (err) {
          alert('Could not copy to clipboard.');
        }
        break;
      case 'delete':
        if (window.confirm('Delete?')) {
          // API: DELETE /api/messages/{id}
          setMessages(prev => prev.filter(m => m.id !== msg.id));
        }
        break;
      default:
        break;
    }
  };

  const generateInvite = () => {
    const link = `${window.location.origin}/join/${community.id || ''}`;
    try {
      navigator.clipboard.writeText(link);
      alert('Invite link copied!');
    } catch {
      alert(`Invite link: ${link}`);
    }
    // API: Track invite generation
  };

  const updateCommunityProfile = () => {
    // API: PATCH /api/communities/{id} with { name: communityName, emoji: communityEmoji, description: communityDesc }
    alert('Profile updated!');
    setShowProfileModal(false);
  };

  const toggleSetting = (setting) => {
    // API: PATCH /api/communities/{id}/settings with { [setting]: !currentValue }
    alert(`${setting} toggled!`);
  };

  const assignRole = (memberId, role) => {
    // API: PATCH /api/communities/{id}/roles/{memberId} with { role }
    alert(`Assigned ${role} to member`);
  };

  const updateVerification = (option, enabled) => {
    // API: PATCH /api/communities/{id}/verification with { [option]: enabled } (e.g., { captcha: true, walletSignature: true })
    alert(`${option} ${enabled ? 'enabled' : 'disabled'}`);
  };

  // Helper to open reaction panel and save click position for proper positioning
  const openReactionPanelAtEvent = (e, msg) => {
    e.stopPropagation();
    const x = e.clientX;
    const y = e.clientY;
    setSelectedMessage({ ...msg, x, y });
    setShowReactionPanel(true);
    setShowMessageMenu(false);
  };

  return (
    <>
      {/* ==================== HEADER ==================== */}
      <div className="community-chat-header">
        <div className="chat-header-left">
          <button className="mobile-menu-btn" onClick={onMenuClick}>
            <i className="fas fa-bars" />
          </button>
          <button className="back-btn" onClick={onBack}>
            <i className="fas fa-arrow-left" />
          </button>
          <div className="community-emoji" onClick={() => setShowProfileModal(true)} style={{ cursor: 'pointer' }}>{communityEmoji}</div>
          <div className="community-header-info">
            <h2 className="community-title" onClick={() => setShowProfileModal(true)} style={{ cursor: 'pointer' }}>{communityName}</h2>
            <div className="community-stats">
              <span className="online-indicator" />
              <span>{(community.online != null) ? (Number(community.online).toLocaleString()) : '1.1K'} Online</span>
              <span>•</span>
              <span>{(community.members != null) ? (Number(community.members).toLocaleString()) : '3.2K'} Members</span>
            </div>
          </div>
        </div>
        <div className="chat-header-actions">
          <button className="header-action-btn" onClick={() => setShowSearch(true)}>
            <i className="fas fa-search" />
          </button>
          <button className="header-action-btn" onClick={() => setShowAnnouncements(true)}>
            <i className="fas fa-bullhorn" />
          </button>
          <button className="header-action-btn" onClick={() => setShowActionMenu(true)}>
            <i className="fas fa-ellipsis-v" />
          </button>
        </div>
      </div>

      {/* ==================== SEARCH MODAL ==================== */}
      {showSearch && (
        <div className="search-modal active">
          <div className="search-modal-content">
            <div className="search-input-wrapper">
              <i className="fas fa-search search-input-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search messages..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              <button onClick={() => { setShowSearch(false); setSearchTerm(''); }}>Close</button>
            </div>
            <div className="search-results">
              {filteredMessages.slice(0, 10).map(msg => (
                <div key={msg.id} className="search-result-item" onClick={() => { setShowSearch(false); setSelectedMessage(msg); }}>
                  <div className="search-result-avatar">{msg.avatar}</div>
                  <div>
                    <div>{msg.author}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{(msg.text || '').substring(0, 50)}...</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MAIN LAYOUT ==================== */}
      <div className="community-chat-layout">
        <div className="messages-wrapper">
          <div className="messages-content">
            {filteredMessages.map(m => (
              <div key={m.id} className={`message ${m.sent ? 'sent' : ''}`} onClick={() => openUserProfile({ name: m.author, avatar: m.avatar })}>
                <div className="avatar" onClick={e => { e.stopPropagation(); openUserProfile({ name: m.author, avatar: m.avatar }); }}>{m.avatar}</div>
                <div className="message-bubble">
                  <div className="message-header">
                    <span className="message-author" onClick={e => { e.stopPropagation(); openUserProfile({ name: m.author, avatar: m.avatar }); }}>{m.author}</span>
                    <span className="message-time">{m.time}</span>
                  </div>
                  <div className="message-content">
                    <div className="message-text-wrapper">
                      <div className="message-text">{m.text}</div>
                      <div className="message-reactions">
                        {Object.entries(m.reactions || {}).map(([emoji, count]) => (
                          <div key={emoji} className="reaction-item">{emoji} <span>{count}</span></div>
                        ))}
                        <div className="add-reaction-btn" onClick={(e) => openReactionPanelAtEvent(e, m)}>➕</div>
                      </div>
                    </div>
                    <button className="message-options-btn" onClick={e => { e.stopPropagation(); setShowMessageMenu(true); setSelectedMessage(m); }}>
                      <i className="fas fa-ellipsis-h" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Desktop members sidebar */}
        <div className="members-sidebar">
          <div className="members-header">
            <i className="fas fa-users" /> Members ({members.length})
          </div>
          <div className="members-list">
            {members.map(m => (
              <div key={m.id} className="member-item" onClick={() => openUserProfile(m)}>
                <div className="member-avatar" onClick={e => e.stopPropagation()}>{m.name[0]}</div>
                <div className="member-info">
                  <div className="member-name" onClick={e => e.stopPropagation()}>{m.name}</div>
                  <div className="member-role">{m.role}</div>
                </div>
                <div className={`member-status ${m.status}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ==================== INPUT AREA ==================== */}
      <div className="message-input-area" style={{ position: 'relative' }}>
        <button className="input-action-btn" onClick={() => setShowAttachmentPanel(!showAttachmentPanel)}>
          <i className="fas fa-paperclip" />
        </button>
        <button className="input-action-btn" onClick={() => setShowEmojiPanel(!showEmojiPanel)}>
          <i className="fas fa-smile" />
        </button>
        <input
          type="text"
          className="message-input"
          placeholder="Type a message..."
          value={messageInput}
          onChange={e => setMessageInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
        />
        <button className="send-btn" onClick={sendMessage}>
          <i className="fas fa-paper-plane" />
        </button>

        {/* Emoji Panel */}
        {showEmojiPanel && (
          <div className="emoji-panel active">
            <div className="emoji-panel-header">
              <div className="emoji-tabs">
                <div className="emoji-tab active">Recent</div>
                <div className="emoji-tab">Smileys</div>
                <div className="emoji-tab">People</div>
              </div>
              <button className="emoji-panel-close" onClick={() => setShowEmojiPanel(false)}><i className="fas fa-times" /></button>
            </div>
            <div className="emoji-grid">
              {reactions.map(emoji => (
                <div key={emoji} className="emoji-item" onClick={() => { setMessageInput(prev => prev + emoji); setShowEmojiPanel(false); }}>{emoji}</div>
              ))}
            </div>
          </div>
        )}

        {/* Attachment Panel */}
        {showAttachmentPanel && (
          <div className="attachment-panel active">
            <div className="attachment-options">
              <button className="attachment-option" onClick={() => handleFileAttach('Image')}>
                <i className="fas fa-image" /> Image/Video
              </button>
              <button className="attachment-option" onClick={() => handleFileAttach('File')}>
                <i className="fas fa-file" /> File
              </button>
              <button className="attachment-option" onClick={() => handleFileAttach('NFT')}>
                <i className="fas fa-gem" /> Share NFT {/* Web3: Open wallet to select NFT */}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== MESSAGE MENU ==================== */}
      {showMessageMenu && selectedMessage && (
        <div className="message-menu active">
          <button className="message-menu-item" onClick={() => handleMessageAction('reply', selectedMessage)}>
            <i className="fas fa-reply" /> Reply
          </button>
          <button className="message-menu-item" onClick={() => handleMessageAction('pin', selectedMessage)}>
            <i className="fas fa-thumbtack" /> Pin
          </button>
          <button className="message-menu-item" onClick={() => handleMessageAction('share', selectedMessage)}>
            <i className="fas fa-share" /> Share
          </button>
          {isAdmin && (
            <button className="message-menu-item danger" onClick={() => handleMessageAction('delete', selectedMessage)}>
              <i className="fas fa-trash" /> Delete
            </button>
          )}
        </div>
      )}

      {/* ==================== REACTION PANEL ==================== */}
      {showReactionPanel && selectedMessage && (
        <div
          className="reaction-panel active"
          style={{
            position: 'fixed',
            top: (selectedMessage.y ? selectedMessage.y + 8 : 200) + 'px',
            left: (selectedMessage.x ? selectedMessage.x - 40 : 200) + 'px',
            zIndex: 2000,
          }}
        >
          <div className="reaction-panel-content">
            {reactions.map(emoji => (
              <div key={emoji} className="reaction-item-panel" onClick={() => addReaction(emoji, selectedMessage.id)}>
                {emoji}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== ACTION MENU ==================== */}
      {showActionMenu && (
        <div className="modal-overlay active" onClick={() => setShowActionMenu(false)}>
          <div className="modal-content action-modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header-bar">
              <div className="modal-title">Community Menu</div>
              <button className="modal-close-btn" onClick={() => setShowActionMenu(false)}>✕</button>
            </div>
            <div className="action-menu">
              <button className="action-item" onClick={() => { setShowProfileModal(true); setShowActionMenu(false); }}>
                <i className="fas fa-cog" /> Community Profile
              </button>
              <button className="action-item" onClick={() => { setShowSettingsModal(true); setShowActionMenu(false); }}>
                <i className="fas fa-sliders-h" /> Settings
              </button>
              <button className="action-item" onClick={() => { setShowMembersPage(true); setShowActionMenu(false); }}>
                <i className="fas fa-users" /> Members
              </button>
              <button className="action-item" onClick={generateInvite}>
                <i className="fas fa-link" /> Copy Invite
              </button>
              {isAdmin && (
                <button className="action-item" onClick={() => { setShowAdminPanel(true); setShowActionMenu(false); }}>
                  <i className="fas fa-shield-alt" /> Admin Panel
                </button>
              )}
              <button className="action-item danger" onClick={() => window.confirm('Leave?') && onLeaveCommunity(community.id)}>
                <i className="fas fa-sign-out-alt" /> Leave Community
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== COMMUNITY PROFILE MODAL ==================== */}
      {showProfileModal && (
        <div className="profile-modal active">
          <div className="profile-content">
            <div className="modal-header">
              <h2 className="modal-title">
                <i className="fas fa-crown" /> Community Profile
              </h2>
              <button className="modal-close" onClick={() => setShowProfileModal(false)}>
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input type="text" className="form-input" value={communityName} onChange={e => setCommunityName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Emoji</label>
              <div className="emoji-selector">
                {['🌍', '💻', '🚀', '💎'].map(emoji => (
                  <div key={emoji} className={`emoji-option ${communityEmoji === emoji ? 'selected' : ''}`} onClick={() => setCommunityEmoji(emoji)}>
                    {emoji}
                  </div>
                ))}
              </div>
              {/* Web3: NFT PFP - Integrate: <NFTSelector onSelect={setCommunityEmoji} chain="monad" /> */}
              <small style={{ color: 'var(--text-dim)' }}>Or upload NFT as banner/PFP via wallet</small>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={communityDesc} onChange={e => setCommunityDesc(e.target.value)} />
            </div>
            <button className="submit-btn" onClick={updateCommunityProfile}>
              <i className="fas fa-save" /> Save
            </button>
          </div>
        </div>
      )}

      {/* ==================== SETTINGS MODAL ==================== */}
      {showSettingsModal && (
        <div className="settings-modal active">
          <div className="settings-content">
            <div className="modal-header">
              <h2 className="modal-title">
                <i className="fas fa-sliders-h" /> Settings
              </h2>
              <button className="modal-close" onClick={() => setShowSettingsModal(false)}>
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="settings-section">
              <div className="settings-group">
                <h4>Notifications</h4>
                <div className="settings-item">
                  <span className="settings-label">Mentions & Replies</span>
                  <div className={`settings-toggle ${true ? 'active' : ''}`} onClick={() => toggleSetting('mentions')}>
                    <div className="settings-toggle-knob" />
                  </div>
                </div>
                <div className="settings-item">
                  <span className="settings-label">New Messages</span>
                  <div className={`settings-toggle ${false ? 'active' : ''}`} onClick={() => toggleSetting('newMessages')}>
                    <div className="settings-toggle-knob" />
                  </div>
                </div>
              </div>
              <div className="settings-group">
                <h4>Privacy</h4>
                <div className="settings-item">
                  <span className="settings-label">Read Receipts</span>
                  <div className={`settings-toggle ${true ? 'active' : ''}`} onClick={() => toggleSetting('readReceipts')}>
                    <div className="settings-toggle-knob" />
                  </div>
                </div>
                <div className="settings-item">
                  <span className="settings-label">Typing Indicators</span>
                  <div className={`settings-toggle ${true ? 'active' : ''}`} onClick={() => toggleSetting('typing')}>
                    <div className="settings-toggle-knob" />
                  </div>
                </div>
              </div>
              {/* Web3: Add Monad-specific: Wallet notifications, NFT gating */}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ADMIN PANEL ==================== */}
      {showAdminPanel && isAdmin && (
        <div className="admin-panel-modal active">
          <div className="admin-panel-content">
            <div className="modal-header">
              <h2 className="modal-title">
                <i className="fas fa-shield-alt" /> Admin Panel
              </h2>
              <button className="modal-close" onClick={() => setShowAdminPanel(false)}>
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="admin-section">
              <div className="role-management">
                <h4>Role Management</h4>
                {members.map(m => (
                  <div key={m.id} className="role-item">
                    <span className="role-name">{m.name}</span>
                    <select onChange={e => assignRole(m.id, e.target.value)} value={m.role}>
                      <option value="member">Member</option>
                      <option value="mod">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                ))}
              </div>
              <div className="verification-options">
                <h4>Verification (Anti-Bot)</h4>
                <label className="verification-option">
                  <input type="checkbox" onChange={e => updateVerification('captcha', e.target.checked)} />
                  reCAPTCHA
                </label>
                <label className="verification-option">
                  <input type="checkbox" onChange={e => updateVerification('walletSignature', e.target.checked)} />
                  Wallet Signature {/* Web3: Sign message on Monad */}
                </label>
                <label className="verification-option">
                  <input type="checkbox" onChange={e => updateVerification('nftGate', e.target.checked)} />
                  NFT Gating {/* Web3: Hold specific NFT */}
                </label>
              </div>
              {/* Add more: Ban list, moderation logs, analytics */}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ANNOUNCEMENTS MODAL ==================== */}
      {showAnnouncements && (
        <div className="modal-overlay active" onClick={() => setShowAnnouncements(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header-bar">
              <div className="modal-title">Announcements</div>
              <button className="modal-close-btn" onClick={() => setShowAnnouncements(false)}>✕</button>
            </div>
            <div className="announcements-container">
              {announcements.map(a => (
                <div key={a.id} className="announcement-item">
                  <div className="announcement-header">
                    <span className="announcement-author">{a.author}</span>
                    <span className="announcement-time">{a.time}</span>
                  </div>
                  <div className="announcement-text">{a.text}</div>
                  <div className="message-reactions">
                    <div className="reaction-item">👍 <span>8</span></div>
                    <div className="add-reaction-btn">+</div>
                  </div>
                </div>
              ))}
            </div>
            {isAdmin && (
              <div className="announcement-input-area">
                <textarea
                  className="announcement-input"
                  placeholder="Post an announcement..."
                  value={announcementInput}
                  onChange={e => setAnnouncementInput(e.target.value)}
                />
                <button className="announcement-btn" onClick={() => {
                  if (announcementInput.trim()) {
                    // API: POST /api/communities/{id}/announcements
                    alert('Posted!');
                    setAnnouncementInput('');
                  }
                }}>
                  Post
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== USER PROFILE POPUP ==================== */}
      {showUserProfile && (
        <div className="user-profile-modal active">
          <div className="user-profile-content">
            <div className="user-pfp">{showUserProfile.avatar}</div>
            <div className="user-name">{showUserProfile.name}</div>
            <div className="user-bio">Web3 Enthusiast on Monad</div>
            <div className="profile-actions">
              <button className="profile-action-btn" onClick={() => alert('Followed!')}>
                <i className="fas fa-plus" /> Follow
              </button>
              <button className="profile-action-btn secondary" onClick={() => alert('DM opened!')}>
                <i className="fas fa-envelope" /> Message
              </button>
            </div>
            {/* Web3: Add ENS, NFT gallery, wallet balance */}
            <button className="modal-close" style={{ position: 'absolute', top: '16px', right: '16px' }} onClick={() => setShowUserProfile(null)}>
              <i className="fas fa-times" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== MOBILE MEMBERS PAGE ==================== */}
      {showMembersPage && (
        <div className="members-page active">
          <div className="members-page-header">
            <h2>Members ({members.length})</h2>
            <button className="modal-close-btn" onClick={() => setShowMembersPage(false)}>✕</button>
          </div>
          <div className="mobile-members-list">
            {members.map(m => (
              <div key={m.id} className="member-list-item" onClick={() => openUserProfile(m)}>
                <div className="member-list-avatar" onClick={e => e.stopPropagation()}>{m.name[0]}</div>
                <div className="member-list-info">
                  <div className="member-list-name" onClick={e => e.stopPropagation()}>{m.name}</div>
                  <div className="member-list-role">{m.role}</div>
                </div>
                <div className={`member-list-status ${m.status}`} />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default CommunityChat;
