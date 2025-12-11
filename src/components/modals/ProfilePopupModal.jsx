import React, { useState, useEffect } from 'react';

const ProfilePopupModal = ({ user, currentUser, onClose, onMessage, onFollow, onUnfollow }) => {
  const [isFollowing, setIsFollowing] = useState(user.isFollowing || false);
  const [loading, setLoading] = useState(false);

  const handleFollowToggle = async () => {
    setLoading(true);
    try {
      if (isFollowing) {
        await onUnfollow();
        setIsFollowing(false);
      } else {
        await onFollow();
        setIsFollowing(true);
      }
    } catch (error) {
      console.error('Follow error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMessage = () => {
    onMessage(user.id);
  };

  const formatCount = (count) => {
    if (!count || count === 0) return 0;
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count;
  };

  const renderAvatar = (avatar) => {
    if (typeof avatar === 'string' && avatar.startsWith('http')) {
      return <img src={avatar} alt="Avatar" className="profile-popup-avatar-img" />;
    }
    return <div className="profile-popup-avatar-initial">{avatar || user.username?.charAt(0).toUpperCase() || 'U'}</div>;
  };

  // Extract correct data from getUserProfile response
  const displayName = user.display_name || user.username;
  const avatarUrl = user.avatar_url || user.avatar;
  const bannerUrl = user.banner_url || user.banner;
  const postsCount = user.posts || user.posts_count || 0;
  const followersCount = user.followers || user.followers_count || 0;
  const followingCount = user.following || user.following_count || 0;

  return (
    <div className="profile-popup-overlay" onClick={onClose}>
      <div className="profile-popup-modal" onClick={(e) => e.stopPropagation()}>
        <button className="profile-popup-close" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>

        <div className="profile-popup-header">
          {bannerUrl && (
            <div className="profile-popup-banner">
              <img src={bannerUrl} alt="Banner" />
            </div>
          )}
          <div className="profile-popup-avatar-wrapper">
            {renderAvatar(avatarUrl)}
          </div>
        </div>

        <div className="profile-popup-body">
          <div className="profile-popup-user-info">
            <h3 className="profile-popup-name">
              {displayName}
              {user.verified && <i className="fas fa-check-circle verified-badge"></i>}
            </h3>
            <p className="profile-popup-handle">@{user.username}</p>
          </div>

          {user.bio && (
            <div className="profile-popup-bio">
              <p>{user.bio}</p>
            </div>
          )}

          <div className="profile-popup-stats">
            <div className="profile-popup-stat">
              <span className="stat-value">{formatCount(postsCount)}</span>
              <span className="stat-label">Posts</span>
            </div>
            <div className="profile-popup-stat">
              <span className="stat-value">{formatCount(followersCount)}</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="profile-popup-stat">
              <span className="stat-value">{formatCount(followingCount)}</span>
              <span className="stat-label">Following</span>
            </div>
          </div>

          {user.id !== currentUser?.id && (
            <div className="profile-popup-actions">
              <button
                className={`profile-popup-btn ${isFollowing ? 'following' : 'follow'}`}
                onClick={handleFollowToggle}
                disabled={loading}
              >
                {loading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Loading...</>
                ) : isFollowing ? (
                  <><i className="fas fa-user-check"></i> Following</>
                ) : (
                  <><i className="fas fa-user-plus"></i> Follow</>
                )}
              </button>
              <button className="profile-popup-btn message" onClick={handleMessage}>
                <i className="fas fa-envelope"></i> Message
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .profile-popup-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .profile-popup-modal {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 20px;
          width: 90%;
          max-width: 450px;
          position: relative;
          animation: slideUp 0.3s ease;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .profile-popup-close {
          position: absolute;
          top: 15px;
          right: 15px;
          background: rgba(0, 0, 0, 0.6);
          border: 1px solid var(--border);
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text);
          cursor: pointer;
          z-index: 10;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .profile-popup-close:hover {
          background: rgba(255, 0, 128, 0.2);
          border-color: var(--primary);
          transform: rotate(90deg);
        }

        .profile-popup-header {
          position: relative;
          height: 120px;
          background: linear-gradient(135deg, rgba(255, 0, 128, 0.1), rgba(121, 40, 202, 0.1));
        }

        .profile-popup-banner {
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .profile-popup-banner img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .profile-popup-avatar-wrapper {
          position: absolute;
          bottom: -50px;
          left: 20px;
          width: 100px;
          height: 100px;
          border-radius: 50%;
          border: 4px solid var(--bg-card);
          overflow: hidden;
          background: var(--bg-primary);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .profile-popup-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .profile-popup-avatar-initial {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--primary-gradient);
          color: white;
          font-size: 40px;
          font-weight: 700;
        }

        .profile-popup-body {
          padding: 60px 20px 20px;
        }

        .profile-popup-user-info {
          margin-bottom: 15px;
        }

        .profile-popup-name {
          font-size: 24px;
          font-weight: 700;
          color: var(--text);
          margin: 0 0 5px 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .verified-badge {
          color: var(--primary);
          font-size: 20px;
        }

        .profile-popup-handle {
          font-size: 16px;
          color: var(--text-dim);
          margin: 0;
        }

        .profile-popup-bio {
          margin-bottom: 20px;
          padding: 15px;
          background: var(--surface);
          border-radius: 12px;
          border: 1px solid var(--border);
        }

        .profile-popup-bio p {
          margin: 0;
          color: var(--text);
          line-height: 1.5;
          font-size: 15px;
        }

        .profile-popup-stats {
          display: flex;
          gap: 25px;
          margin-bottom: 20px;
          padding: 15px 0;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }

        .profile-popup-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .stat-value {
          font-size: 20px;
          font-weight: 700;
          color: var(--text);
        }

        .stat-label {
          font-size: 13px;
          color: var(--text-dim);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .profile-popup-actions {
          display: flex;
          gap: 10px;
        }

        .profile-popup-btn {
          flex: 1;
          padding: 12px 20px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: none;
        }

        .profile-popup-btn.follow {
          background: var(--primary-gradient);
          color: white;
          border: 2px solid transparent;
        }

        .profile-popup-btn.follow:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 0, 128, 0.4);
        }

        .profile-popup-btn.following {
          background: transparent;
          color: var(--primary);
          border: 2px solid var(--primary);
        }

        .profile-popup-btn.following:hover {
          background: rgba(255, 0, 128, 0.1);
          transform: translateY(-2px);
        }

        .profile-popup-btn.message {
          background: var(--surface);
          color: var(--text);
          border: 2px solid var(--border);
        }

        .profile-popup-btn.message:hover {
          background: var(--bg-secondary);
          border-color: var(--accent);
          transform: translateY(-2px);
        }

        .profile-popup-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .profile-popup-modal {
            width: 95%;
            max-width: none;
            margin: 0 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default ProfilePopupModal;