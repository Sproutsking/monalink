import React, { useState, useEffect, useRef } from 'react';

const LivestreamTab = () => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [viewers, setViewers] = useState(1247);
  const [likes, setLikes] = useState(3542);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, user: 'CryptoKing', message: 'This is amazing! 🚀', avatar: 'C', tips: 0 },
    { id: 2, user: 'DeFiQueen', message: 'MON to the moon!', avatar: 'D', tips: 0 },
    { id: 3, user: 'BlockchainPro', message: 'How do I get started?', avatar: 'B', tips: 0 },
  ]);
  const [floatingMessages, setFloatingMessages] = useState([]);
  const [giftAnimation, setGiftAnimation] = useState(null);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showCoStreamModal, setShowCoStreamModal] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  const [showGiftConfirm, setShowGiftConfirm] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedGift, setSelectedGift] = useState(null);
  const [pinCode, setPinCode] = useState('');
  const [twoFACode, setTwoFACode] = useState('');
  const [transactionStatus, setTransactionStatus] = useState('pending');
  const [streamSettings, setStreamSettings] = useState({
    allowComments: true,
    allowGifts: true,
    allowStageRequests: true,
    moderationLevel: 'medium',
    bitrate: 'high',
    latencyMode: 'low',
    recordStream: false,
    enableAIModeration: true,
    chatFilter: true,
    restrictedWords: [],
    blockedUsers: []
  });
  const [activePoll, setActivePoll] = useState(null);
  const [coHosts, setCoHosts] = useState([]);
  const [stageRequests, setStageRequests] = useState([]);
  const [aiHighlights, setAiHighlights] = useState([]);
  const [emotionData, setEmotionData] = useState({ engagement: 85, sentiment: 'positive' });
  const [streamQuality, setStreamQuality] = useState('1080p');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [rewardPoints, setRewardPoints] = useState(0);
  const [volume, setVolume] = useState(50);
  const messagesEndRef = useRef(null);
  const videoRef = useRef(null);

  const gifts = [
    { id: 1, emoji: '💎', name: 'Ruby', cost: 10, effect: 'sparkle' },
    { id: 2, emoji: '🔷', name: 'Sapphire', cost: 20, effect: 'burst' },
    { id: 3, emoji: '💚', name: 'Emerald', cost: 30, effect: 'rain' },
    { id: 4, emoji: '💠', name: 'Diamond', cost: 50, effect: 'explosion' },
    { id: 5, emoji: '🟣', name: 'Amethyst', cost: 15, effect: 'wave' },
    { id: 6, emoji: '🟡', name: 'Topaz', cost: 25, effect: 'spiral' },
    { id: 7, emoji: '🌈', name: 'Opal', cost: 35, effect: 'rainbow' },
    { id: 8, emoji: '🔴', name: 'Garnet', cost: 12, effect: 'pulse' },
    { id: 9, emoji: '🌊', name: 'Aquamarine', cost: 18, effect: 'flow' },
    { id: 10, emoji: '🍈', name: 'Peridot', cost: 22, effect: 'bloom' },
    { id: 11, emoji: '🎨', name: 'Tourmaline', cost: 28, effect: 'paint' },
    { id: 12, emoji: '⚫', name: 'Onyx', cost: 40, effect: 'vortex' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setViewers(prev => Math.max(0, prev + Math.floor(Math.random() * 10) - 4));
      setEmotionData({
        engagement: Math.min(100, Math.max(0, emotionData.engagement + Math.floor(Math.random() * 10) - 5)),
        sentiment: Math.random() > 0.3 ? 'positive' : Math.random() > 0.5 ? 'neutral' : 'excited'
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [emotionData.engagement]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startStream = async (type) => {
    setIsStreaming(true);
    if (type === 'video') {
      setIsCameraOn(true);
      setIsMicOn(true);
    } else {
      setIsMicOn(true);
    }
  };

  const stopStream = () => {
    setIsStreaming(false);
    setIsCameraOn(false);
    setIsMicOn(false);
  };

  const sendMessage = () => {
    if (chatMessage.trim()) {
      const newMessage = {
        id: Date.now(),
        user: 'You',
        message: chatMessage,
        avatar: 'Y',
        isOwn: true,
        tips: 0
      };
      setMessages([...messages, newMessage]);
      
      const floatingMsg = { id: Date.now(), text: chatMessage, user: 'You' };
      setFloatingMessages(prev => [...prev, floatingMsg]);
      setTimeout(() => {
        setFloatingMessages(prev => prev.filter(m => m.id !== floatingMsg.id));
      }, 5000);
      
      setChatMessage('');
    }
  };

  const selectGift = (gift) => {
    setSelectedGift(gift);
    setShowGiftModal(false);
    setShowGiftConfirm(true);
  };

  const proceedToPin = () => {
    setShowGiftConfirm(false);
    setShowPinModal(true);
  };

  const verifyPin = () => {
    if (pinCode.length === 4) {
      setShowPinModal(false);
      setShow2FAModal(true);
      setPinCode('');
    } else {
      alert('Please enter a 4-digit PIN');
    }
  };

  const verify2FA = () => {
    if (twoFACode.length === 6) {
      setShow2FAModal(false);
      setShowTransactionModal(true);
      setTransactionStatus('processing');
      setTwoFACode('');
      
      // Simulate transaction processing
      setTimeout(() => {
        setTransactionStatus('success');
        setTimeout(() => {
          completeGiftTransaction();
        }, 2000);
      }, 3000);
    } else {
      alert('Please enter a 6-digit 2FA code');
    }
  };

  const completeGiftTransaction = () => {
    setGiftAnimation(selectedGift);
    setRewardPoints(prev => prev + selectedGift.cost);
    setTimeout(() => setGiftAnimation(null), 3000);
    
    const giftMsg = {
      id: Date.now(),
      user: 'You',
      message: `sent ${selectedGift.emoji} ${selectedGift.name}`,
      avatar: 'Y',
      isGift: true,
      gift: selectedGift,
      tips: selectedGift.cost
    };
    setMessages([...messages, giftMsg]);
    
    setShowTransactionModal(false);
    setTransactionStatus('pending');
    setSelectedGift(null);
  };

  const cancelTransaction = () => {
    setShowGiftConfirm(false);
    setShowPinModal(false);
    setShow2FAModal(false);
    setShowTransactionModal(false);
    setSelectedGift(null);
    setPinCode('');
    setTwoFACode('');
    setTransactionStatus('pending');
  };

  const updateStreamSettings = (setting, value) => {
    setStreamSettings(prev => ({ ...prev, [setting]: value }));
  };

  const blockUser = (userId) => {
    setStreamSettings(prev => ({
      ...prev,
      blockedUsers: [...prev.blockedUsers, userId]
    }));
    setMessages(messages.filter(msg => msg.id !== userId));
  };

  const launchPoll = () => {
    const newPoll = {
      id: Date.now(),
      question: 'What should we discuss next?',
      options: [
        { id: 1, text: 'DeFi Strategies', votes: 0 },
        { id: 2, text: 'NFT Trends', votes: 0 },
        { id: 3, text: 'Blockchain Tech', votes: 0 }
      ],
      totalVotes: 0
    };
    setActivePoll(newPoll);
    setShowPollModal(false);
  };

  const votePoll = (optionId) => {
    if (!activePoll) return;
    setActivePoll({
      ...activePoll,
      options: activePoll.options.map(opt => 
        opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
      ),
      totalVotes: activePoll.totalVotes + 1
    });
  };

  const requestStage = () => {
    const request = {
      id: Date.now(),
      user: 'Viewer123',
      avatar: 'V'
    };
    setStageRequests([...stageRequests, request]);
  };

  const acceptStageRequest = (requestId) => {
    const request = stageRequests.find(r => r.id === requestId);
    if (request) {
      setCoHosts([...coHosts, request]);
      setStageRequests(stageRequests.filter(r => r.id !== requestId));
    }
  };

  const removeFromStage = (hostId) => {
    setCoHosts(coHosts.filter(h => h.id !== hostId));
  };

  const generateHighlight = () => {
    const highlight = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      description: 'Exciting moment captured!',
      engagement: emotionData.engagement
    };
    setAiHighlights([highlight, ...aiHighlights]);
    alert('AI Highlight generated! 🎬');
  };

  const tipMessage = (messageId) => {
    setMessages(messages.map(msg => 
      msg.id === messageId ? { ...msg, tips: (msg.tips || 0) + 5 } : msg
    ));
    setRewardPoints(prev => prev + 5);
  };

  return (
    <div className="social-livestream-container active" data-content="social-livestream">
      <div className="stream-layout">
        {/* Main Video Container */}
        <div className="stream-video-container">
          {!isStreaming ? (
            <div className="social-stream-placeholder">
              <div className="social-stream-icon"><i className="bx bx-video"></i></div>
              <h3>Revolutionary Live Streaming</h3>
              <p>Multi-host, AI-powered, blockchain-integrated streaming platform</p>

              <div className="stream-action-buttons">
                <button className="stream-action-btn primary" onClick={() => startStream('video')}>
                  <i className="bx bx-video"></i>
                  <span>Go video</span>
                </button>
                <button className="stream-action-btn secondary" onClick={() => startStream('audio')}>
                  <i className="bx bx-microphone"></i>
                  <span>Go audio</span>
                </button>
                <button className="stream-action-btn accent" onClick={() => setShowCoStreamModal(true)}>
                  <i className="bx bx-group"></i>
                  <span>Co-Stream</span>
                </button>
              </div>

              <div className="stream-features-grid">
                <div className="feature-card">
                  <i className="bx bx-bot"></i>
                  <h4>AI Highlights</h4>
                  <p>Auto-generate clips</p>
                </div>
                <div className="feature-card">
                  <i className="bx bx-money"></i>
                  <h4>Live Tipping</h4>
                  <p>Instant rewards</p>
                </div>
                <div className="feature-card">
                  <i className="bx bx-bar-chart"></i>
                  <h4>Real-time Analytics</h4>
                  <p>Engagement insights</p>
                </div>
                <div className="feature-card">
                  <i className="bx bx-polygon"></i>
                  <h4>Multi-Host</h4>
                  <p>Collaborate live</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <video 
                ref={videoRef}
                className="stream-video"
                autoPlay
                muted={isMuted}
                style={{ display: isCameraOn ? 'block' : 'none' }}
              />
              
              {!isCameraOn && (
                <div className="audio-only-indicator">
                  <div className="audio-visualizer">
                    <div className="audio-bar"></div>
                    <div className="audio-bar"></div>
                    <div className="audio-bar"></div>
                    <div className="audio-bar"></div>
                    <div className="audio-bar"></div>
                  </div>
                  <p className="audio-label">Audio Space Live</p>
                </div>
              )}

              {/* Co-Host Grid */}
              {coHosts.length > 0 && (
                <div className="cohost-grid">
                  {coHosts.map(host => (
                    <div key={host.id} className="cohost-video">
                      <div className="cohost-avatar">{host.avatar}</div>
                      <div className="cohost-name">{host.user}</div>
                      <button className="cohost-remove" onClick={() => removeFromStage(host.id)}>
                        <i className="bx bx-x"></i>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Live Badge */}
              <div className="stream-live-badge">
                <div className="live-pulse"></div>
                <span>LIVE</span>
              </div>

              {/* Enhanced Stats */}
              <div className="stream-stats">
                <div className="stat-item">
                  <i className="bx bx-group"></i>
                  <span>{viewers.toLocaleString()}</span>
                </div>
                <div className="stat-item">
                  <i className="bx bx-heart"></i>
                  <span>{likes.toLocaleString()}</span>
                </div>
                <div className="stat-item sentiment" data-sentiment={emotionData.sentiment}>
                  <i className="bx bx-trending-up"></i>
                  <span>{emotionData.engagement}%</span>
                </div>
                <div className="stat-item">
                  <i className="bx bx-trophy"></i>
                  <span>{rewardPoints}</span>
                </div>
              </div>

              {/* Quality Selector */}
              <div className="stream-quality-selector">
                <select value={streamQuality} onChange={(e) => setStreamQuality(e.target.value)}>
                  <option value="4K">4K</option>
                  <option value="1080p">1080p</option>
                  <option value="720p">720p</option>
                  <option value="480p">480p</option>
                </select>
              </div>

              {/* Floating Messages */}
              <div className="stream-messages-overlay">
                {floatingMessages.slice(-5).map((msg) => (
                  <div key={msg.id} className="floating-message">
                    <span className="floating-user">{msg.user}:</span>
                    <span className="floating-text">{msg.text}</span>
                  </div>
                ))}
              </div>

              {/* Active Poll Overlay */}
              {activePoll && (
                <div className="stream-poll-overlay">
                  <div className="poll-header">
                    <i className="bx bx-poll"></i>
                    <span>Live Poll</span>
                    <button onClick={() => setActivePoll(null)}>×</button>
                  </div>
                  <h4>{activePoll.question}</h4>
                  <div className="poll-options">
                    {activePoll.options.map(option => (
                      <button 
                        key={option.id} 
                        className="poll-option"
                        onClick={() => votePoll(option.id)}
                      >
                        <span>{option.text}</span>
                        <div className="poll-bar" style={{ width: `${activePoll.totalVotes > 0 ? (option.votes / activePoll.totalVotes) * 100 : 0}%` }}></div>
                        <span className="poll-votes">{option.votes}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Gift Animation */}
              {giftAnimation && (
                <div className={`gift-animation-overlay effect-${giftAnimation.effect}`}>
                  <div className="gift-burst">
                    {giftAnimation.emoji}
                  </div>
                  <div className="gift-particles">
                    {[...Array(12)].map((_, i) => (
                      <div key={i} className="particle" style={{ '--delay': `${i * 0.1}s` }}></div>
                    ))}
                  </div>
                </div>
              )}

              {/* Advanced Controls */}
              <div className="social-stream-controls">
                <button className="social-control-btn" onClick={() => setIsCameraOn(!isCameraOn)}>
                  <i className={`bx ${isCameraOn ? 'bx-video' : 'bx-video-off'}`}></i>
                </button>
                <button className="social-control-btn" onClick={() => setIsMicOn(!isMicOn)}>
                  <i className={`bx ${isMicOn ? 'bx-microphone' : 'bx-microphone-off'}`}></i>
                </button>
                <button className="social-control-btn" onClick={() => setIsMuted(!isMuted)}>
                  <i className={`bx ${isMuted ? 'bx-volume-mute' : 'bx-volume-full'}`}></i>
                </button>
                <input 
                  type="range" 
                  className="social-volume-slider" 
                  min="0" 
                  max="100" 
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                />
                <button className="social-control-btn" onClick={() => setShowPollModal(true)}>
                  <i className="bx bx-poll"></i>
                </button>
                <button className="social-control-btn" onClick={generateHighlight}>
                  <i className="bx bx-cut"></i>
                </button>
                <button className="social-control-btn" onClick={() => setShowGiftModal(true)}>
                  <i className="bx bx-gift"></i>
                </button>
                <button className="social-control-btn" onClick={() => setShowAnalytics(!showAnalytics)}>
                  <i className="bx bx-line-chart"></i>
                </button>
                <button className="social-control-btn" onClick={requestStage}>
                  <i className="bx bx-user-plus"></i>
                </button>
                <button className="social-control-btn" onClick={() => setShowSettingsModal(true)}>
                  <i className="bx bx-cog"></i>
                </button>
                <button className="social-control-btn" onClick={() => alert('Fullscreen')}>
                  <i className="bx bx-fullscreen"></i>
                </button>
                <button className="social-control-btn danger" onClick={stopStream}>
                  <i className="bx bx-stop"></i>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Enhanced Chat Sidebar */}
        <div className="stream-chat-sidebar">
          <div className="social-chat-header">
            <i className="bx bx-message-rounded"></i>
            <span>Live Chat ({messages.length})</span>
          </div>

          {/* Stage Requests */}
          {stageRequests.length > 0 && (
            <div className="stage-requests-panel">
              <h4><i className="bx bx-microphone"></i> Stage Requests</h4>
              {stageRequests.map(request => (
                <div key={request.id} className="stage-request">
                  <div className="request-user">
                    <div className="request-avatar">{request.avatar}</div>
                    <span>{request.user}</span>
                  </div>
                  <div className="request-actions">
                    <button className="accept-btn" onClick={() => acceptStageRequest(request.id)}>
                      <i className="bx bx-check"></i>
                    </button>
                    <button className="reject-btn" onClick={() => setStageRequests(stageRequests.filter(r => r.id !== request.id))}>
                      <i className="bx bx-x"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Analytics Panel */}
          {showAnalytics && (
            <div className="analytics-panel">
              <h4><i className="bx bx-bar-chart"></i> Live Analytics</h4>
              <div className="analytics-grid">
                <div className="metric">
                  <span>Peak Viewers</span>
                  <strong>{viewers + 234}</strong>
                </div>
                <div className="metric">
                  <span>Engagement</span>
                  <strong>{emotionData.engagement}%</strong>
                </div>
                <div className="metric">
                  <span>Highlights</span>
                  <strong>{aiHighlights.length}</strong>
                </div>
                <div className="metric">
                  <span>Revenue</span>
                  <strong>${(rewardPoints * 0.1).toFixed(2)}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Chat Messages */}
          <div className="stream-chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-message ${msg.isOwn ? 'own-message' : ''} ${msg.isGift ? 'gift-message' : ''}`}>
                <div className="chat-avatar">{msg.avatar}</div>
                <div className="chat-content">
                  <div className="chat-header">
                    <span className="chat-user">{msg.user}</span>
                    {msg.tips > 0 && (
                      <span className="chat-tips">
                        <i className="bx bx-dollar"></i>{msg.tips}
                      </span>
                    )}
                  </div>
                  {msg.isGift ? (
                    <div className="chat-gift">
                      <span className="gift-emoji">{msg.gift.emoji}</span>
                      <span>{msg.gift.name}</span>
                    </div>
                  ) : (
                    <p className="chat-text">{msg.message}</p>
                  )}
                </div>
                {!msg.isOwn && (
                  <button className="tip-btn" onClick={() => tipMessage(msg.id)}>
                    <i className="bx bx-dollar"></i>
                  </button>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="stream-chat-input-area">
            <input
              type="text"
              className="social-chat-input"
              placeholder="Join the conversation..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button className="social-chat-send" onClick={sendMessage}>
              <i className="bx bx-send"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Gift Modal */}
      {showGiftModal && (
        <div className="social-gift-popup active" id="socialGiftPopup">
          <div className="social-gift-popup-content">
            <button className="social-gift-close-btn" onClick={() => setShowGiftModal(false)}>✕</button>
            <div className="social-gift-popup-title">
              <i className="bx bx-gift"></i> Send a Gift
            </div>
            <div className="social-gift-grid">
              {gifts.map((gift) => (
                <div key={gift.id} className="social-gift-item" onClick={() => selectGift(gift)}>
                  <div className="social-gift-preview">{gift.emoji}</div>
                  <div className="social-gift-name">{gift.name}</div>
                  <div className="social-gift-cost">{gift.cost} Coins</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Gift Confirmation Modal */}
      {showGiftConfirm && selectedGift && (
        <div className="transaction-modal active">
          <div className="transaction-modal-content">
            <button className="transaction-close-btn" onClick={cancelTransaction}>✕</button>
            <div className="transaction-header">
              <i className="bx bx-check-circle"></i>
              <h3>Confirm Gift</h3>
            </div>
            <div className="transaction-body">
              <div className="gift-preview-large">
                <div className="gift-emoji-large">{selectedGift.emoji}</div>
                <h4>{selectedGift.name}</h4>
                <p className="gift-effect-tag">Effect: {selectedGift.effect}</p>
              </div>
              <div className="transaction-details">
                <div className="transaction-row">
                  <span>Gift Cost</span>
                  <strong>{selectedGift.cost} Coins</strong>
                </div>
                <div className="transaction-row">
                  <span>Transaction Fee</span>
                  <strong>0.5 Coins</strong>
                </div>
                <div className="transaction-row total">
                  <span>Total Amount</span>
                  <strong>{selectedGift.cost + 0.5} Coins</strong>
                </div>
              </div>
              <div className="security-notice">
                <i className="bx bx-shield"></i>
                <span>This transaction requires PIN and 2FA verification</span>
              </div>
            </div>
            <div className="transaction-actions">
              <button className="transaction-btn cancel" onClick={cancelTransaction}>
                Cancel
              </button>
              <button className="transaction-btn confirm" onClick={proceedToPin}>
                <i className="bx bx-lock"></i> Proceed Securely
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PIN Verification Modal */}
      {showPinModal && (
        <div className="transaction-modal active">
          <div className="transaction-modal-content security-modal">
            <button className="transaction-close-btn" onClick={cancelTransaction}>✕</button>
            <div className="transaction-header">
              <i className="bx bx-lock-alt"></i>
              <h3>Enter PIN</h3>
              <p>Verify your identity with your 4-digit PIN</p>
            </div>
            <div className="transaction-body">
              <div className="pin-input-container">
                <input
                  type="password"
                  maxLength="4"
                  className="pin-input"
                  placeholder="••••"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                />
                <div className="pin-indicators">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className={`pin-dot ${pinCode.length > i ? 'filled' : ''}`}></div>
                  ))}
                </div>
              </div>
              <button className="forgot-pin-link">Forgot PIN?</button>
            </div>
            <div className="transaction-actions">
              <button className="transaction-btn cancel" onClick={cancelTransaction}>
                Cancel
              </button>
              <button className="transaction-btn confirm" onClick={verifyPin} disabled={pinCode.length !== 4}>
                <i className="bx bx-check"></i> Verify PIN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Verification Modal */}
      {show2FAModal && (
        <div className="transaction-modal active">
          <div className="transaction-modal-content security-modal">
            <button className="transaction-close-btn" onClick={cancelTransaction}>✕</button>
            <div className="transaction-header">
              <i className="bx bx-mobile"></i>
              <h3>Two-Factor Authentication</h3>
              <p>Enter the 6-digit code from your authenticator app</p>
            </div>
            <div className="transaction-body">
              <div className="twofa-input-container">
                <input
                  type="text"
                  maxLength="6"
                  className="twofa-input"
                  placeholder="000000"
                  value={twoFACode}
                  onChange={(e) => setTwoFACode(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                />
                <div className="twofa-indicators">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`twofa-box ${twoFACode.length > i ? 'filled' : ''}`}>
                      {twoFACode[i] || ''}
                    </div>
                  ))}
                </div>
              </div>
              <div className="twofa-timer">
                <i className="bx bx-time"></i>
                <span>Code expires in 00:28</span>
              </div>
              <button className="resend-code-link">Resend Code</button>
            </div>
            <div className="transaction-actions">
              <button className="transaction-btn cancel" onClick={cancelTransaction}>
                Cancel
              </button>
              <button className="transaction-btn confirm" onClick={verify2FA} disabled={twoFACode.length !== 6}>
                <i className="bx bx-check-double"></i> Verify Code
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Processing Modal */}
      {showTransactionModal && (
        <div className="transaction-modal active">
          <div className="transaction-modal-content">
            <div className="transaction-header">
              {transactionStatus === 'processing' && (
                <>
                  <div className="processing-spinner"></div>
                  <h3>Processing Transaction</h3>
                  <p>Please wait while we confirm your gift...</p>
                </>
              )}
              {transactionStatus === 'success' && (
                <>
                  <i className="bx bx-check-circle success-icon"></i>
                  <h3>Transaction Successful!</h3>
                  <p>Your gift has been sent</p>
                </>
              )}
            </div>
            <div className="transaction-body">
              {transactionStatus === 'processing' && (
                <div className="processing-details">
                  <div className="processing-step completed">
                    <i className="bx bx-check"></i>
                    <span>Verifying credentials</span>
                  </div>
                  <div className="processing-step active">
                    <div className="step-loader"></div>
                    <span>Processing payment</span>
                  </div>
                  <div className="processing-step">
                    <i className="bx bx-time"></i>
                    <span>Sending gift</span>
                  </div>
                </div>
              )}
              {transactionStatus === 'success' && selectedGift && (
                <div className="success-details">
                  <div className="gift-sent-animation">
                    {selectedGift.emoji}
                  </div>
                  <div className="transaction-summary">
                    <div className="summary-row">
                      <span>Gift</span>
                      <strong>{selectedGift.name}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Amount</span>
                      <strong>{selectedGift.cost} Coins</strong>
                    </div>
                    <div className="summary-row">
                      <span>Transaction ID</span>
                      <strong>#{Math.random().toString(36).substr(2, 9).toUpperCase()}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Poll Creation Modal */}
      {showPollModal && (
        <div className="stream-modal active">
          <div className="stream-modal-content">
            <div className="stream-modal-header">
              <h3><i className="bx bx-poll"></i> Launch Poll</h3>
              <button className="modal-close" onClick={() => setShowPollModal(false)}>✕</button>
            </div>
            <div className="stream-modal-body">
              <p>Create an interactive poll for your audience</p>
              <button className="modal-action-btn" onClick={launchPoll}>
                <i className="bx bx-rocket"></i> Launch Default Poll
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Co-Stream Modal */}
      {showCoStreamModal && (
        <div className="stream-modal active">
          <div className="stream-modal-content">
            <div className="stream-modal-header">
              <h3><i className="bx bx-group"></i> Start Co-Stream</h3>
              <button className="modal-close" onClick={() => setShowCoStreamModal(false)}>✕</button>
            </div>
            <div className="stream-modal-body">
              <p>Invite other creators to join your stream</p>
              <div className="costream-options">
                <button className="modal-action-btn" onClick={() => { alert('Inviting user...'); setShowCoStreamModal(false); }}>
                  <i className="bx bx-user-plus"></i> Invite Specific User
                </button>
                <button className="modal-action-btn secondary" onClick={() => { alert('Opening stage...'); setShowCoStreamModal(false); }}>
                  <i className="bx bx-microphone"></i> Open Stage (Allow Requests)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stream Settings Modal */}
      {showSettingsModal && (
        <div className="stream-modal active settings-modal">
          <div className="stream-modal-content large">
            <div className="stream-modal-header">
              <h3><i className="bx bx-cog"></i> Stream Settings & Management</h3>
              <button className="modal-close" onClick={() => setShowSettingsModal(false)}>✕</button>
            </div>
            <div className="stream-modal-body">
              <div className="settings-grid">
                {/* General Settings */}
                <div className="settings-section">
                  <h4><i className="bx bx-slider"></i> General</h4>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Allow Comments</label>
                      <span>Let viewers send messages in chat</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={streamSettings.allowComments}
                        onChange={(e) => updateStreamSettings('allowComments', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Allow Gifts</label>
                      <span>Enable viewers to send virtual gifts</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={streamSettings.allowGifts}
                        onChange={(e) => updateStreamSettings('allowGifts', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Allow Stage Requests</label>
                      <span>Let viewers request to join the stream</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={streamSettings.allowStageRequests}
                        onChange={(e) => updateStreamSettings('allowStageRequests', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Record Stream</label>
                      <span>Save stream for later viewing</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={streamSettings.recordStream}
                        onChange={(e) => updateStreamSettings('recordStream', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                {/* Quality Settings */}
                <div className="settings-section">
                  <h4><i className="bx bx-video"></i> Video Quality</h4>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Bitrate</label>
                      <span>Higher bitrate = better quality</span>
                    </div>
                    <select
                      className="setting-select"
                      value={streamSettings.bitrate}
                      onChange={(e) => updateStreamSettings('bitrate', e.target.value)}
                    >
                      <option value="low">Low (1 Mbps)</option>
                      <option value="medium">Medium (3 Mbps)</option>
                      <option value="high">High (6 Mbps)</option>
                      <option value="ultra">Ultra (10 Mbps)</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Latency Mode</label>
                      <span>Balance between quality and delay</span>
                    </div>
                    <select
                      className="setting-select"
                      value={streamSettings.latencyMode}
                      onChange={(e) => updateStreamSettings('latencyMode', e.target.value)}
                    >
                      <option value="ultra-low">Ultra Low (0.5s)</option>
                      <option value="low">Low (1-2s)</option>
                      <option value="normal">Normal (3-5s)</option>
                    </select>
                  </div>
                </div>

                {/* Moderation Settings */}
                <div className="settings-section">
                  <h4><i className="bx bx-shield"></i> Moderation</h4>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Moderation Level</label>
                      <span>Control chat content filtering</span>
                    </div>
                    <select
                      className="setting-select"
                      value={streamSettings.moderationLevel}
                      onChange={(e) => updateStreamSettings('moderationLevel', e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="strict">Strict</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>AI Moderation</label>
                      <span>Use AI to filter inappropriate content</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={streamSettings.enableAIModeration}
                        onChange={(e) => updateStreamSettings('enableAIModeration', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <label>Chat Filter</label>
                      <span>Block profanity and spam</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={streamSettings.chatFilter}
                        onChange={(e) => updateStreamSettings('chatFilter', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                {/* Blocked Users Management */}
                <div className="settings-section full-width">
                  <h4><i className="bx bx-user-x"></i> Blocked Users</h4>
                  {streamSettings.blockedUsers.length === 0 ? (
                    <div className="empty-state">
                      <i className="bx bx-user-check"></i>
                      <p>No blocked users</p>
                    </div>
                  ) : (
                    <div className="blocked-users-list">
                      {streamSettings.blockedUsers.map(userId => (
                        <div key={userId} className="blocked-user-item">
                          <span>User #{userId}</span>
                          <button
                            className="unblock-btn"
                            onClick={() => setStreamSettings(prev => ({
                              ...prev,
                              blockedUsers: prev.blockedUsers.filter(id => id !== userId)
                            }))}
                          >
                            <i className="bx bx-x"></i> Unblock
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Stream Statistics */}
                <div className="settings-section full-width">
                  <h4><i className="bx bx-bar-chart-alt-2"></i> Current Stream Statistics</h4>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <i className="bx bx-user"></i>
                      <div className="stat-value">{viewers}</div>
                      <div className="stat-label">Current Viewers</div>
                    </div>
                    <div className="stat-card">
                      <i className="bx bx-message"></i>
                      <div className="stat-value">{messages.length}</div>
                      <div className="stat-label">Total Messages</div>
                    </div>
                    <div className="stat-card">
                      <i className="bx bx-gift"></i>
                      <div className="stat-value">{rewardPoints}</div>
                      <div className="stat-label">Gifts Received</div>
                    </div>
                    <div className="stat-card">
                      <i className="bx bx-time"></i>
                      <div className="stat-value">
                        {isStreaming ? 'LIVE' : 'Offline'}
                      </div>
                      <div className="stat-label">Status</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="stream-modal-footer">
              <button className="modal-action-btn secondary" onClick={() => setShowSettingsModal(false)}>
                Cancel
              </button>
              <button className="modal-action-btn" onClick={() => { 
                alert('Settings saved successfully!'); 
                setShowSettingsModal(false); 
              }}>
                <i className="bx bx-save"></i> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rewards Panel */}
      <div className="social-rewards-panel" id="socialRewardsPanel">
        <i className="bx bx-trophy"></i>
        <div>Points: {rewardPoints}</div>
      </div>

      {/* Gift Animation Container */}
      <div className="social-gift-animation" id="socialGiftAnimation"></div>
    </div>
  );
};

export default LivestreamTab;