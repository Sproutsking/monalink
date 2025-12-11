import React, { useState, useEffect, useRef } from 'react';
import { getCurrentUser } from '../../../services/authService';
import {
  getPosts,
  createPost,
  likePost,
  unlikePost,
  deletePost,
  incrementShareCount,
  incrementViewCount,
  getComments,
  createComment,
  likeComment,
  unlikeComment,
  createCommentReply,
  getCommentReplies,
  getTrendingHashtags,
  votePoll,
  addRepost,
  removeRepost,
  getUserReposts
} from '../../../services/postService';
import { getUserProfile, followUser, unfollowUser, isFollowing } from '../../../services/userService';
import { createConversation } from '../../../services/messageService';
import ProfilePopupModal from '../../../components/modals/ProfilePopupModal';
import CreatePostModal from '../../../components/modals/CreatePostModal';
import ShareModal from '../../../components/modals/ShareModal';

// Helper: Format time ago
const formatTimeAgo = (timestamp) => {
  const now = new Date();
  const postDate = new Date(timestamp);
  const seconds = Math.floor((now - postDate) / 1000);
 
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return postDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Helper: Render Avatar
const renderAvatar = (avatar, sizeClass = 'small') => {
  if (typeof avatar === 'string' && avatar.startsWith('http')) {
    return (
      <div className={`avatar-wrapper ${sizeClass}`}>
        <img src={avatar} alt="Avatar" className="avatar-img" />
      </div>
    );
  }
  return (
    <div className={`avatar-initial ${sizeClass}`}>
      {avatar || 'U'}
    </div>
  );
};

// POLL COMPONENT
const PollComponent = ({ poll, onVote }) => {
  const [selectedOption, setSelectedOption] = useState(null);

  const handleVote = (optionIndex) => {
    if (selectedOption !== null) return; // Already voted
    setSelectedOption(optionIndex);
    onVote(poll.id, optionIndex);
  };

  const totalVotes = poll.votes || poll.options.reduce((sum, opt) => sum + (opt.votes || 0), 0);

  return (
    <div className="poll-container">
      <div className="poll-question">{poll.question}</div>
      <div className="poll-options">
        {poll.options.map((option, index) => {
          const votes = option.votes || 0;
          const percentage = totalVotes > 0 ? ((votes / totalVotes) * 100) : 0;
          const isSelected = selectedOption === index;
          return (
            <button
              key={index}
              className={`poll-option ${isSelected ? 'selected' : ''}`}
              onClick={() => handleVote(index)}
              disabled={selectedOption !== null}
            >
              <span className="option-text">{option.text}</span>
              {totalVotes > 0 && (
                <div className="option-bar">
                  <div
                    className="option-progress"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              )}
              <span className="option-votes">{votes} {votes === 1 ? 'vote' : 'votes'}</span>
            </button>
          );
        })}
      </div>
      {totalVotes > 0 && <div className="poll-total">Total: {totalVotes} votes</div>}
    </div>
  );
};

// REPOST INDICATOR COMPONENT
const RepostIndicator = ({ repostAuthor, onClick }) => (
  <div className="repost-indicator" onClick={onClick} style={{ cursor: 'pointer' }}>
    <i className="bx bx-repost"></i>
    <span>
      <span className="repost-author">{repostAuthor.name}</span> reposted
    </span>
  </div>
);

// EMBEDDED REPOST POST COMPONENT - NO REACTIONS
const EmbeddedRepost = ({ originalPost, openProfilePopup, setSelectedPost }) => {
  return (
    <div className="embedded-repost-container" onClick={() => setSelectedPost(originalPost)}>
      <div className="embedded-repost-header">
        <div className="embedded-post-avatar" onClick={(e) => {
          e.stopPropagation();
          openProfilePopup(originalPost.userId, e);
        }}>
          {renderAvatar(originalPost.avatar, 'embedded')}
        </div>
        <div className="embedded-post-user-info">
          <div className="embedded-post-user-details">
            <span className="embedded-post-user-name">
              {originalPost.author}
              {originalPost.verified && <i className="fas fa-check-circle verified-badge"></i>}
            </span>
            <span className="embedded-post-user-handle">@{originalPost.handle}</span>
            <span className="embedded-post-time">{formatTimeAgo(originalPost.feedTimestamp || originalPost.created_at)}</span>
          </div>
        </div>
      </div>
      <div className="embedded-post-content">
        {originalPost.header && (
          <div 
            className="post-header-title"
            style={{
              fontSize: `${originalPost.header.fontSize}px`,
              color: originalPost.header.color
            }}
          >
            {originalPost.header.text}
          </div>
        )}
        <div className="post-text">{originalPost.content}</div>
        {originalPost.media && originalPost.media.length > 0 && (
          <div className="post-media-grid">
            {originalPost.media.map((media, idx) => (
              <div key={idx} className="post-media-item">
                {media.type === 'image' ? (
                  <img src={media.url} alt="Media" />
                ) : (
                  <video src={media.url} controls />
                )}
              </div>
            ))}
          </div>
        )}
        {originalPost.poll && (
          <PollComponent poll={originalPost.poll} onVote={() => {}} /> // Disabled in embed
        )}
      </div>
    </div>
  );
};

// POST CARD COMPONENT - WITH EMBEDDED REPOST DISPLAY
const PostCard = ({
  post,
  currentUser,
  toggleLike,
  openProfilePopup,
  handleRepost,
  setSelectedPost,
  postMenuOpen,
  setPostMenuOpen,
  menuRef,
  handleEditPost,
  handleDeletePost,
  showToast,
  formatCount,
  repostedPosts,
  setShowShareModal,
  setSharePost,
  onViewTracked,
  votePoll
}) => {
  const cardRef = useRef(null);
  const [hasTrackedView, setHasTrackedView] = useState(false);

  // TRACK VIEW WHEN POST IS VISIBLE
  useEffect(() => {
    if (!cardRef.current || hasTrackedView || post.isRepost) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5 && !hasTrackedView) {
            setTimeout(() => {
              if (entry.isIntersecting && !hasTrackedView) {
                setHasTrackedView(true);
                onViewTracked(post.id);
              }
            }, 1000);
          }
        });
      },
      { threshold: [0.5] }
    );

    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [post.id, post.isRepost, hasTrackedView, onViewTracked]);

  const handleRepostClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedPost(post.originalPost || post);
  };

  const handlePollVote = async (pollId, optionIndex) => {
    try {
      const result = await votePoll(post.id, optionIndex);
      if (result.success) {
        // Update poll in post
        setSelectedPost(prev => ({
          ...prev,
          poll: {
            ...prev.poll,
            options: prev.poll.options.map((opt, idx) => 
              idx === optionIndex ? { ...opt, votes: (opt.votes || 0) + 1 } : opt
            ),
            votes: (prev.poll.votes || 0) + 1
          }
        }));
      }
    } catch (error) {
      console.error('Poll vote error:', error);
      showToast('Failed to vote', 'error');
    }
  };

  return (
    <div ref={cardRef} className="post-card-glass">
      {/* SHOW REPOST INDICATOR WITH LINK TO ORIGINAL */}
      {post.isRepost && post.repostAuthor && (
        <RepostIndicator 
          repostAuthor={post.repostAuthor} 
          onClick={handleRepostClick}
        />
      )}
      
      <div className="post-header">
        <div
          className="post-avatar"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openProfilePopup(post.userId, e);
          }}
          style={{ cursor: 'pointer' }}
        >
          {renderAvatar(post.avatar)}
        </div>
        <div className="post-user-info">
          <div className="post-user-details">
            <span
              className="post-user-name"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openProfilePopup(post.userId, e);
              }}
              style={{ cursor: 'pointer' }}
            >
              {post.author}
              {post.verified && <i className="fas fa-check-circle verified-badge"></i>}
            </span>
            <span className="post-user-handle">@{post.handle}</span>
            <span className="post-time">{formatTimeAgo(post.feedTimestamp || post.created_at)}</span>
          </div>
        </div>
        <div className="post-menu-wrapper" ref={postMenuOpen === post.id ? menuRef : null}>
          <button
            className="post-menu-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setPostMenuOpen(postMenuOpen === post.id ? null : post.id);
            }}
          >
            <i className="fas fa-ellipsis-h"></i>
          </button>
          {postMenuOpen === post.id && (
            <div className="post-menu-glass">
              {post.userId === currentUser?.id ? (
                <>
                  <button className="menu-item" onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleEditPost(post);
                  }}>
                    <i className="fas fa-edit"></i> Edit Post
                  </button>
                  <button className="menu-item danger" onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDeletePost(post.id);
                  }}>
                    <i className="fas fa-trash"></i> Delete Post
                  </button>
                </>
              ) : (
                <>
                  <button className="menu-item" onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    showToast('Post saved!');
                    setPostMenuOpen(null);
                  }}>
                    <i className="fas fa-bookmark"></i> Bookmark
                  </button>
                  <button className="menu-item" onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSharePost(post);
                    setShowShareModal(true);
                    setPostMenuOpen(null);
                  }}>
                    <i className="fas fa-share"></i> Share
                  </button>
                  <button className="menu-item danger" onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    showToast('Post reported');
                    setPostMenuOpen(null);
                  }}>
                    <i className="fas fa-flag"></i> Report
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
     
      <div 
        className="post-content"
        onClick={() => setSelectedPost(post)}
        style={{ cursor: 'pointer' }}
      >
        {post.header && (
          <div 
            className="post-header-title"
            style={{
              fontSize: `${post.header.fontSize}px`,
              color: post.header.color
            }}
          >
            {post.header.text}
          </div>
        )}
        <div className="post-text">{post.content}</div>
        {post.media && post.media.length > 0 && (
          <div className="post-media-grid">
            {post.media.map((media, idx) => (
              <div key={idx} className="post-media-item">
                {media.type === 'image' ? (
                  <img src={media.url} alt="Media" />
                ) : (
                  <video src={media.url} controls />
                )}
              </div>
            ))}
          </div>
        )}
        {post.poll && (
          <PollComponent poll={post.poll} onVote={handlePollVote} />
        )}
      </div>

      {/* EMBED ORIGINAL POST IF THIS IS A REPOST - NO REACTIONS */}
      {post.isRepost && post.originalPost && (
        <div className="repost-embedded-section">
          <EmbeddedRepost
            originalPost={post.originalPost}
            openProfilePopup={openProfilePopup}
            setSelectedPost={setSelectedPost}
          />
        </div>
      )}
     
      <div className="post-actions-bar">
        <div className="reactions-panel">
          <button
            className={`reaction-btn like-btn ${post.liked ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleLike(post.id, post.liked);
            }}
          >
            <i className={`bx ${post.liked ? 'bxs-heart' : 'bx-heart'}`}></i>
            <span className="reaction-count">{formatCount(post.likes)}</span>
          </button>
          <button
            className="reaction-btn comment-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelectedPost(post);
            }}
          >
            <i className="bx bx-comment"></i>
            <span className="reaction-count">{formatCount(post.comments)}</span>
          </button>
          <button
            className={`reaction-btn repost-btn ${repostedPosts.has(post.id) ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleRepost(post.id);
            }}
          >
            <i className="bx bx-repost"></i>
            <span className="reaction-count">{formatCount(post.reposts)}</span>
          </button>
          <button
            className="reaction-btn share-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSharePost(post);
              setShowShareModal(true);
            }}
          >
            <i className="bx bx-share-alt"></i>
            <span className="reaction-count">{formatCount(post.shares)}</span>
          </button>
          <div className="reaction-views">
            <i className="bx bx-show"></i>
            <span className="reaction-count">{formatCount(post.views || 0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// MAIN FEEDS TAB COMPONENT
const FeedsTab = ({ onNavigateToMessages }) => {
  const [posts, setPosts] = useState([]);
  const [trends, setTrends] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [postMenuOpen, setPostMenuOpen] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showComposerModal, setShowComposerModal] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showConfirm, setShowConfirm] = useState({ show: false, onConfirm: null });
  const [repostedPosts, setRepostedPosts] = useState(new Set());
  const [showShareModal, setShowShareModal] = useState(false);
  const [sharePost, setSharePost] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [trackedViews, setTrackedViews] = useState(new Set());
 
  const menuRef = useRef(null);
  const refreshIntervalRef = useRef(null);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const formatCount = (count) => {
    if (!count || count === 0) return 0;
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count;
  };

  // TRACK VIEW
  const handleViewTracked = async (postId) => {
    if (trackedViews.has(postId)) return;
    
    setTrackedViews(prev => new Set(prev).add(postId));
    
    try {
      await incrementViewCount(postId);
      setPosts(prevPosts => 
        prevPosts.map(p => 
          p.id === postId 
            ? { ...p, views: (p.views || 0) + 1 }
            : p
        )
      );
    } catch (error) {
      console.error('View tracking error:', error);
    }
  };

  // LOAD TRENDING HASHTAGS
  const loadTrending = async () => {
    try {
      const result = await getTrendingHashtags(10, 24);
      if (result.success) {
        setTrends(result.trending || []);
      }
    } catch (error) {
      console.error('Error loading trends:', error);
    }
  };

  // LOAD USER REPOSTS
  const loadUserReposts = async (userId) => {
    try {
      const result = await getUserReposts(userId);
      if (result.success) {
        setRepostedPosts(new Set(result.repostedPostIds));
      }
    } catch (error) {
      console.error('Error loading reposts:', error);
    }
  };

  // LOAD POSTS
  const loadPosts = async (userId) => {
    try {
      const result = await getPosts(userId, 50);
      if (result.success) {
        // Enhance reposts with original post data if available
        const enhancedPosts = result.posts.map(p => {
          if (p.isRepost && p.originalPost) {
            return p;
          }
          return p;
        });
        setPosts(enhancedPosts || []);
      }
    } catch (error) {
      console.error('Error loading posts:', error);
      showToast('Error loading posts', 'error');
    }
  };

  // BACKGROUND REFRESH
  const backgroundRefresh = async (userId) => {
    if (!userId || isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      const result = await getPosts(userId);
      if (result.success && result.posts) {
        setPosts(prevPosts => {
          const existingIds = new Set(prevPosts.map(p => `${p.id}-${p.isRepost ? 'repost' : 'original'}`));
          const newPosts = result.posts.filter(p => 
            !existingIds.has(`${p.id}-${p.isRepost ? 'repost' : 'original'}`)
          );
          
          if (newPosts.length > 0) {
            showToast(`${newPosts.length} new post${newPosts.length > 1 ? 's' : ''}!`, 'success');
          }
          
          return [...newPosts, ...prevPosts];
        });
      }
      
      // Also refresh trending
      await loadTrending();
    } catch (error) {
      console.error('Background refresh error:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // INITIALIZE
  useEffect(() => {
    if (hasInitialized) return;
    
    const init = async () => {
      setLoading(true);
      try {
        const { user } = await getCurrentUser();
        if (user) {
          setCurrentUser(user);
          await loadPosts(user.id);
          await loadUserReposts(user.id);
          await loadTrending();
          setHasInitialized(true);
          
          // Auto-refresh every 2 minutes
          refreshIntervalRef.current = setInterval(() => {
            backgroundRefresh(user.id);
          }, 120000);
        } else {
          window.location.replace('/');
        }
      } catch (error) {
        console.error('Error:', error);
        window.location.replace('/');
      } finally {
        setLoading(false);
      }
    };
    init();
    
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [hasInitialized]);

  // CLICK OUTSIDE TO CLOSE MENU
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (postMenuOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setPostMenuOpen(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [postMenuOpen]);

  // TOGGLE LIKE
  const toggleLike = async (postId, isLiked) => {
    if (!currentUser) {
      showToast('Please log in to like posts', 'error');
      return;
    }
    
    try {
      const result = isLiked 
        ? await unlikePost(currentUser.id, postId) 
        : await likePost(currentUser.id, postId);
      
      if (result.success) {
        setPosts(prevPosts => 
          prevPosts.map(p => 
            p.id === postId 
              ? { ...p, liked: !isLiked, likes: isLiked ? p.likes - 1 : p.likes + 1 }
              : p
          )
        );
      }
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  // HANDLE REPOST
  const handleRepost = async (postId) => {
    if (!currentUser) {
      showToast('Please log in to repost', 'error');
      return;
    }
    
    try {
      const isReposted = repostedPosts.has(postId);
      
      const result = isReposted
        ? await removeRepost(currentUser.id, postId)
        : await addRepost(currentUser.id, postId);
      
      if (result.success) {
        // Update reposted posts set
        setRepostedPosts(prev => {
          const newSet = new Set(prev);
          if (isReposted) {
            newSet.delete(postId);
            showToast('Repost removed');
          } else {
            newSet.add(postId);
            showToast('Post reposted!');
          }
          return newSet;
        });
        
        // Update post counts and add/remove from feed
        if (!isReposted) {
          // Add reposted version to feed
          const originalPost = posts.find(p => p.id === postId && !p.isRepost);
          if (originalPost) {
            const repostedVersion = {
              ...originalPost,
              id: `${originalPost.id}_repost_${Date.now()}`, // Unique ID for repost
              feedTimestamp: new Date().toISOString(),
              isRepost: true,
              repostAuthor: {
                id: currentUser.id,
                name: 'You'
              },
              originalPost: originalPost, // Embed original
              reposts: (originalPost.reposts || 0) + 1
            };
            
            setPosts(prevPosts => [repostedVersion, ...prevPosts.map(p => 
              p.id === postId && !p.isRepost 
                ? { ...p, reposts: (p.reposts || 0) + 1 }
                : p
            )]);
          }
        } else {
          // Remove reposted version from feed
          setPosts(prevPosts => prevPosts.filter(p => 
            !(p.id === postId && p.isRepost && p.repostAuthor?.id === currentUser.id)
          ).map(p => 
            p.id === postId && !p.isRepost 
              ? { ...p, reposts: Math.max(0, (p.reposts || 0) - 1) }
              : p
          ));
        }
      }
    } catch (error) {
      console.error('Repost error:', error);
      showToast('Failed to repost', 'error');
    }
  };

  // HANDLE POST
  const handlePost = async (postData) => {
    if (!currentUser) return;

    try {
      const result = await createPost(
        currentUser.id, 
        postData.content, 
        postData.media,
        postData.header,
        postData.poll
      );
      
      if (result.success) {
        if (result.post) {
          setPosts(prevPosts => [result.post, ...prevPosts]);
        }
        await loadTrending(); // Refresh trending with new hashtags
        showToast('Post created successfully!');
      }
    } catch (error) {
      console.error('Post error:', error);
      showToast('Error creating post', 'error');
    }
  };

  // HANDLE DELETE
  const handleDeletePost = async (postId) => {
    setShowConfirm({
      show: true,
      title: 'Delete Post?',
      message: 'This action cannot be undone.',
      onConfirm: async () => {
        try {
          const result = await deletePost(postId, currentUser.id);
          if (result.success) {
            setPosts(prevPosts => prevPosts.filter(p => p.id !== postId));
            showToast('Post deleted');
            await loadTrending(); // Refresh trending
          }
        } catch (error) {
          showToast('Failed to delete post', 'error');
        }
        setShowConfirm({ show: false, onConfirm: null });
      }
    });
  };

  const handleEditPost = (post) => {
    showToast('Edit feature coming soon!');
    setPostMenuOpen(null);
  };

  const openProfilePopup = async (userId, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (!currentUser) return;
    
    try {
      const result = await getUserProfile(userId);
      if (result.success) {
        const followCheck = await isFollowing(currentUser.id, userId);
        setSelectedUser({
          ...result.profile,
          isFollowing: followCheck.success ? followCheck.isFollowing : false
        });
        setShowProfileModal(true);
      }
    } catch (error) {
      showToast('Failed to load profile', 'error');
    }
  };

  if (loading && !hasInitialized) {
    return (
      <div className="feeds-loading">
        <div className="spinner"></div>
        <p>Loading your feed...</p>
      </div>
    );
  }

  return (
    <div className="social-feeds-section-enhanced active">
      {isRefreshing && (
        <div className="refresh-indicator">
          <i className="fas fa-sync-alt fa-spin"></i>
          <span>Checking for new posts...</span>
        </div>
      )}
      
      <div className="feeds-layout">
        <div className="feeds-main">
          {posts.length === 0 ? (
            <div className="empty-state-glass">
              <i className="fas fa-newspaper"></i>
              <h3>No posts yet</h3>
              <p>Be the first to share something!</p>
            </div>
          ) : (
            posts.map((post, index) => (
              <PostCard
                key={`${post.id}-${post.isRepost ? 'repost' : 'original'}-${index}`}
                post={post}
                currentUser={currentUser}
                toggleLike={toggleLike}
                openProfilePopup={openProfilePopup}
                handleRepost={handleRepost}
                setSelectedPost={setSelectedPost}
                postMenuOpen={postMenuOpen}
                setPostMenuOpen={setPostMenuOpen}
                menuRef={menuRef}
                handleEditPost={handleEditPost}
                handleDeletePost={handleDeletePost}
                showToast={showToast}
                formatCount={formatCount}
                repostedPosts={repostedPosts}
                setShowShareModal={setShowShareModal}
                setSharePost={setSharePost}
                onViewTracked={handleViewTracked}
                votePoll={votePoll}
              />
            ))
          )}
        </div>
        
        <div className="feeds-sidebar">
          <div className="trending-card-glass">
            <div className="trending-header">
              <i className="bx bx-trending-up"></i>
              <span>Trending Now</span>
            </div>
            <div className="trending-list">
              {trends.length > 0 ? (
                trends.map((tag, i) => (
                  <div key={i} className="trending-item">
                    <div className="trending-rank">{i + 1}</div>
                    <div className="trending-content">
                      <div className="trending-tag">{tag.hashtag}</div>
                      <div className="trending-count">{formatCount(tag.posts_count)} posts</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="loading-state">
                  <div className="spinner"></div>
                  <p>Loading trends...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <button 
        className="fab-btn-glass" 
        onClick={() => setShowComposerModal(true)}
      >
        <i className="fas fa-feather-alt"></i>
      </button>

      <div className="toasts-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast-glass ${toast.type}`}>
            <i className={`fas ${toast.type === 'error' ? 'fa-exclamation-circle' : toast.type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}`}></i>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* MODALS */}
      {showComposerModal && (
        <CreatePostModal
          currentUser={currentUser}
          onClose={() => setShowComposerModal(false)}
          onPost={handlePost}
          showToast={showToast}
        />
      )}

      {showShareModal && sharePost && (
        <ShareModal
          show={showShareModal}
          onClose={() => setShowShareModal(false)}
          post={sharePost}
          showToast={showToast}
        />
      )}

      {showConfirm.show && (
        <div className="confirm-overlay" onClick={() => setShowConfirm({ show: false, onConfirm: null })}>
          <div className="confirm-modal-glass" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-header">
              <i className="fas fa-exclamation-triangle"></i>
              <h3>{showConfirm.title}</h3>
            </div>
            <div className="confirm-body">
              <p>{showConfirm.message}</p>
            </div>
            <div className="confirm-footer">
              <button 
                className="btn-cancel" 
                onClick={() => setShowConfirm({ show: false, onConfirm: null })}
              >
                Cancel
              </button>
              <button 
                className="btn-confirm-danger" 
                onClick={showConfirm.onConfirm}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedsTab;