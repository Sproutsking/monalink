// ============================================================================
// PAGES/COMMUNITY/COMMUNITYLIST.JSX
// ============================================================================
import React, { useState } from 'react';

const CommunityList = ({ activeTab, myCommunities, communities, onJoinCommunity, onCreateCommunity }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    emoji: '🌍',
    description: '',
    category: '',
    privacy: 'public'
  });

  // API: Fetch communities from backend on mount: useEffect(() => { fetch('/api/communities/public').then(res => res.json()).then(setCommunities); }, []);
  // Removed mock data; assume empty until API loads.

  const emojiOptions = ['🌍', '💻', '🚀', '💎', '🔥', '⚡', '🎮', '🎨'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEmojiSelect = (emoji) => {
    setFormData(prev => ({ ...prev, emoji }));
  };

  const handleCreateCommunity = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.description || !formData.category) return;
    // API: POST to /api/communities with formData, then on success: onCreateCommunity(formData);
    onCreateCommunity(formData);
    setFormData({ name: '', emoji: '🌍', description: '', category: '', privacy: 'public' });
    setShowCreateModal(false);
  };

  return (
    <>
      {activeTab === 'my-communities' && (
        <div className="community-tab-content active" id="my-communities">
          {myCommunities.length === 0 ? (
            <div className="community-empty-state" id="myCommunitiesEmpty">
              <div className="empty-state-icon"><i className="fas fa-users"></i></div>
              <div className="empty-state-title">No Communities Yet</div>
              <div className="empty-state-text">
                You haven't joined any communities. Create your first one or discover existing communities!
              </div>
              <button
                className="create-community-btn"
                onClick={() => setShowCreateModal(true)}
              >
                <i className="fas fa-plus-circle"></i> Create Community
              </button>
            </div>
          ) : (
            <div className="discover-section"> {/* Reuse styling for consistency */}
              <h3 style={{ margin: '20px 0', color: 'var(--text)' }}>
                <i className="fas fa-star"></i> My Communities
              </h3>
              <div className="communities-grid" id="myCommunitiesGrid">
                {myCommunities.map(community => (
                  <div key={community.id} className="community-card">
                    <div className="activity-pulse"></div>
                    <button
                      className="community-btn mobile"
                      onClick={() => onJoinCommunity(community)}
                    >
                      Open
                    </button>
                    <div className="community-header">
                      <div className="community-emoji">{community.emoji}</div>
                      <div className="community-info">
                        <div className="community-name">{community.name}</div>
                        <div className="community-members">
                          <span className="online-indicator"></span>
                          {community.members.toLocaleString()} Members • {community.online.toLocaleString()} Online
                        </div>
                      </div>
                    </div>
                    <div className="community-preview">{community.description || community.preview}</div>
                    <button
                      className="community-btn desktop"
                      onClick={() => onJoinCommunity(community)}
                    >
                      Open Community
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {activeTab === 'discover' && (
        <div className="community-tab-content active" id="discover">
          <div className="discover-section">
            <div className="discover-header">
              <div className="search-communities">
                <i className="fas fa-search"></i>
                <input type="text" placeholder="Search communities..." />
              </div>
              <button
                className="create-community-btn"
                onClick={() => setShowCreateModal(true)}
              >
                <i className="fas fa-plus-circle"></i> Create
              </button>
            </div>
            <h3 style={{ margin: '20px 0', color: 'var(--text)' }}>
              <i className="fas fa-fire"></i> Trending Communities
            </h3>
            <div className="communities-grid" id="trendingCommunitiesGrid">
              {communities.map(community => (
                <div key={community.id} className="community-card">
                  <div className="activity-pulse"></div>
                  <button
                    className="community-btn mobile"
                    onClick={() => onJoinCommunity(community)}
                  >
                    Join
                  </button>
                  <div className="community-header">
                    <div className="community-emoji">{community.emoji}</div>
                    <div className="community-info">
                      <div className="community-name">{community.name}</div>
                      <div className="community-members">
                        <span className="online-indicator"></span>
                        {community.members.toLocaleString()} Members • {community.online.toLocaleString()} Online
                      </div>
                    </div>
                  </div>
                  <div className="community-preview">{community.preview}</div>
                  <button
                    className="community-btn desktop"
                    onClick={() => onJoinCommunity(community)}
                  >
                    Join Community
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Create Community Modal */}
      {showCreateModal && (
        <div className="create-community-modal active">
          <div className="create-community-content">
            <div className="modal-header">
              <h2 className="modal-title">
                <i className="fas fa-plus-circle"></i> Create Community
              </h2>
              <button
                className="modal-close"
                onClick={() => setShowCreateModal(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleCreateCommunity}>
              <div className="form-group">
                <label className="form-label">Community Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="e.g., Kadena Developers"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Choose Icon</label>
                <div className="emoji-selector">
                  {emojiOptions.map(emoji => (
                    <div
                      key={emoji}
                      className={`emoji-option ${formData.emoji === emoji ? 'selected' : ''}`}
                      onClick={() => handleEmojiSelect(emoji)}
                    >
                      {emoji}
                    </div>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-textarea"
                  placeholder="Tell people what your community is about..."
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select name="category" className="form-select" value={formData.category} onChange={handleInputChange} required>
                  <option value="">Select a category</option>
                  <option value="blockchain">Blockchain & Crypto</option>
                  <option value="defi">DeFi</option>
                  <option value="nft">NFTs & Art</option>
                  <option value="gaming">Gaming</option>
                  <option value="trading">Trading</option>
                  <option value="developers">Developers</option>
                  <option value="general">General Discussion</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Privacy</label>
                <select name="privacy" className="form-select" value={formData.privacy} onChange={handleInputChange} required>
                  <option value="public">Public - Anyone can join</option>
                  <option value="private">Private - Invite only</option>
                </select>
              </div>
              <button type="submit" className="submit-btn">
                <i className="fas fa-check-circle"></i> Create Community
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default CommunityList;