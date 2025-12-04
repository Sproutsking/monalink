import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '../../../services/authService';
import { getPosts, createPost, likePost, unlikePost, deletePost, incrementRepostCount, incrementShareCount, getComments, createComment, likeComment, unlikeComment } from '../../../services/postService';

const FeedsTab = () => {
  const [posts, setPosts] = useState([]);
  const [composerText, setComposerText] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [postMenuOpen, setPostMenuOpen] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [showComposerModal, setShowComposerModal] = useState(false);
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showUnsavedChangesModal, setShowUnsavedChangesModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState({ show: false, title: '', message: '', onConfirm: null });
  const [drafts, setDrafts] = useState([]);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [charCount, setCharCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  // Re-enable mocks for testing (set to false once Supabase is 100% ready)
  const mockMode = true;
  const mockAuth = true; // Set false for real auth

  useEffect(() => {
    loadUserAndPosts();
    loadDrafts();
  }, []);

  useEffect(() => {
    setCharCount(composerText.length);
  }, [composerText]);

  // Close menu on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (postMenuOpen) setPostMenuOpen(null);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [postMenuOpen]);

  // Toast management
  const showToast = (message, type = 'info') => {
    const id = Date.now();
    const toast = { id, message, type };
    setToasts(prev => [...prev, toast]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    console.log(`Toast [${type}]: ${message}`); // Debug
  };

  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  const confirmAction = (title, message, onConfirm) => {
    setShowConfirm({ show: true, title, message, onConfirm });
  };

  const handleConfirm = () => {
    if (showConfirm.onConfirm) showConfirm.onConfirm();
    setShowConfirm({ show: false, title: '', message: '', onConfirm: null });
  };

  const handleCancel = () => setShowConfirm({ show: false, title: '', message: '', onConfirm: null });

  const loadUserAndPosts = async () => {
    setLoading(true);
    try {
      let user;
      if (mockAuth) {
        user = { id: 1, email: 'test@example.com', name: 'Test User' };
        console.log('MOCK AUTH: Loaded user:', user);
      } else {
        const { user: authUser } = await getCurrentUser();
        console.log('REAL AUTH: Loaded user:', authUser);
        user = authUser;
      }
      if (!user) {
        showToast('No user found! Please log in.', 'error');
        return;
      }
      setCurrentUser(user);
      await loadPosts();
    } catch (error) {
      console.error('Error loading user/posts:', error);
      showToast('Error loading user. Please refresh.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async () => {
    try {
      const result = await getPosts();
      console.log('Loaded posts:', result);
      if (result.success) {
        setPosts(result.posts || []);
      } else {
        setPosts([]);
        showToast('Failed to load posts.', 'error');
      }
    } catch (error) {
      console.error('Error loading posts:', error);
      setPosts([]);
      showToast('Error loading posts.', 'error');
    }
  };

  const loadDrafts = () => {
    try {
      const saved = localStorage.getItem('post_drafts');
      if (saved) setDrafts(JSON.parse(saved));
    } catch (error) {
      console.error('Error loading drafts:', error);
    }
  };

  const saveDraft = () => {
    if (!composerText.trim()) return;
    const draft = { id: Date.now(), content: composerText, media: mediaFiles, createdAt: new Date().toISOString() };
    const newDrafts = [...drafts, draft];
    setDrafts(newDrafts);
    localStorage.setItem('post_drafts', JSON.stringify(newDrafts));
    setComposerText(''); setMediaFiles([]); setShowDraftModal(false);
    showToast('Draft saved!');
  };

  const loadDraft = (draft) => {
    setComposerText(draft.content);
    setMediaFiles(draft.media || []);
    setShowDraftModal(false);
    setShowComposerModal(true);
  };

  const deleteDraft = (draftId) => {
    const newDrafts = drafts.filter(d => d.id !== draftId);
    setDrafts(newDrafts);
    localStorage.setItem('post_drafts', JSON.stringify(newDrafts));
    showToast('Draft deleted.');
  };

  // Mock createPost (for testing)
  const mockCreatePost = async (userId, content, media) => {
    console.log('MOCK: Creating post...');
    const newPost = {
      id: Date.now(),
      userId, author: currentUser.name || currentUser.email?.split('@')[0] || 'User',
      handle: `@${currentUser.email?.split('@')[0] || 'user'}`, avatar: currentUser.email?.charAt(0).toUpperCase() || 'U',
      content, likes: 0, comments: 0, reposts: 0, shares: 0, liked: false,
      time: new Date().toLocaleString(), badge: 'Just now', media: media.map(m => ({ url: m.url, type: m.type })),
    };
    setPosts(prev => [newPost, ...prev]);
    return { success: true, post: newPost };
  };

  const handlePost = async () => {
    console.log('handlePost clicked! Text:', composerText, 'User:', currentUser); // Debug
    if (!composerText.trim()) {
      showToast('Please enter some text!', 'error');
      return;
    }
    if (!currentUser) {
      showToast('Please log in!', 'error');
      return;
    }
    if (posting) {
      showToast('Posting in progress...', 'info');
      return;
    }
    setPosting(true);
    try {
      let result;
      if (mockMode) {
        result = await mockCreatePost(currentUser.id, composerText, mediaFiles);
      } else {
        result = await createPost(currentUser.id, composerText, mediaFiles);
        console.log('Supabase result:', result);
      }
      if (result.success) {
        setComposerText(''); setMediaFiles([]); setShowComposerModal(false);
        if (!mockMode) await loadPosts();
        showToast('Post created!');
      } else {
        showToast(`Failed: ${result.error || 'Unknown'}`, 'error');
      }
    } catch (error) {
      console.error('Post error:', error);
      showToast(`Error: ${error.message}`, 'error');
    } finally {
      setPosting(false);
    }
  };

  // ... (rest of functions unchanged: schedulePost, openComposerModal, closeComposerModal, resetComposer, handleUnsaved*, handleMediaUpload, removeMedia, toggleLike, togglePostMenu, openPostModal, closePostModal, handleRepost, handleShare, copyPostLink, handleDeletePost, savePost, bookmarkPost, interestedPost, notInterestedPost, formatCount)

  const schedulePost = () => {
    if (!composerText.trim() || !scheduledDate || !scheduledTime) {
      showToast('Fill all fields', 'error');
      return;
    }
    const scheduled = { id: Date.now(), content: composerText, media: mediaFiles, scheduledFor: `${scheduledDate}T${scheduledTime}`, createdAt: new Date().toISOString() };
    try {
      const savedScheduled = localStorage.getItem('scheduled_posts') || '[]';
      const scheduledPosts = JSON.parse(savedScheduled);
      scheduledPosts.push(scheduled);
      localStorage.setItem('scheduled_posts', JSON.stringify(scheduledPosts));
      setComposerText(''); setMediaFiles([]); setScheduledDate(''); setScheduledTime(''); setShowScheduleModal(false); setShowComposerModal(false);
      showToast('Scheduled!');
    } catch (error) {
      console.error('Schedule error:', error);
      showToast('Schedule failed', 'error');
    }
  };

  const openComposerModal = () => {
    console.log('FAB clicked! Opening modal'); // Debug
    if (!currentUser) {
      showToast('Log in to post', 'error');
      return;
    }
    setShowComposerModal(true);
  };

  const closeComposerModal = () => {
    if (composerText.trim()) setShowUnsavedChangesModal(true);
    else resetComposer();
  };

  const resetComposer = () => {
    setComposerText(''); setMediaFiles([]); setShowComposerModal(false);
  };

  const handleUnsavedSave = () => { saveDraft(); resetComposer(); setShowUnsavedChangesModal(false); };
  const handleUnsavedDiscard = () => { resetComposer(); setShowUnsavedChangesModal(false); };
  const handleUnsavedCancel = () => setShowUnsavedChangesModal(false);

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    const newMedia = files.map(file => ({ file, url: URL.createObjectURL(file), type: file.type.startsWith('image') ? 'image' : 'video' }));
    setMediaFiles(prev => [...prev, ...newMedia]);
  };

  const removeMedia = (index) => setMediaFiles(prev => prev.filter((_, i) => i !== index));

  const toggleLike = async (postId, isLiked) => {
    if (!currentUser) { showToast('Log in to like', 'error'); return; }
    try {
      const result = isLiked ? await unlikePost(currentUser.id, postId) : await likePost(currentUser.id, postId);
      if (result.success) {
        await loadPosts();
        showToast(isLiked ? 'Unliked' : 'Liked');
      } else showToast('Like failed', 'error');
    } catch (error) {
      console.error('Like error:', error);
      showToast('Like error', 'error');
    }
  };

  const togglePostMenu = (postId, event) => {
    event.stopPropagation();
    console.log('Menu toggled for post:', postId); // Debug
    setPostMenuOpen(postMenuOpen === postId ? null : postId);
  };

  const openPostModal = (post) => {
    console.log('Comment modal opened for post:', post.id); // Debug
    setSelectedPost(post);
  };

  const closePostModal = () => setSelectedPost(null);

  const handleRepost = async (postId) => {
    try {
      const result = await incrementRepostCount(postId);
      if (result.success) {
        showToast('Reposted!');
        await loadPosts();
      } else showToast('Repost failed', 'error');
    } catch (error) {
      console.error('Repost error:', error);
      showToast('Repost error', 'error');
    }
  };

  const handleShare = async (postId) => {
    try {
      const result = await incrementShareCount(postId);
      if (result.success) {
        const link = `${window.location.origin}/post/${postId}`;
        await navigator.clipboard.writeText(link);
        showToast('Link copied!');
        await loadPosts();
      } else showToast('Share failed', 'error');
    } catch (error) {
      console.error('Share error:', error);
      showToast('Copy failed', 'error');
    }
  };

  const copyPostLink = async (postId) => {
    const link = `${window.location.origin}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(link);
      showToast('Link copied!');
      setPostMenuOpen(null);
    } catch (error) {
      console.error('Copy error:', error);
      showToast('Copy failed', 'error');
    }
  };

  const handleDeletePost = async (postId) => {
    confirmAction('Delete Post?', 'This cannot be undone.', async () => {
      try {
        const result = await deletePost(postId);
        if (result.success) {
          setPostMenuOpen(null);
          await loadPosts();
          showToast('Deleted!');
        } else showToast('Delete failed', 'error');
      } catch (error) {
        console.error('Delete error:', error);
        showToast('Delete error', 'error');
      }
    });
  };

  const savePost = () => { showToast('Saved!'); setPostMenuOpen(null); };
  const bookmarkPost = () => { showToast('Bookmarked!'); setPostMenuOpen(null); };
  const interestedPost = () => { showToast("Interested!"); setPostMenuOpen(null); };
  const notInterestedPost = () => { showToast('Hidden.'); setPostMenuOpen(null); };

  const formatCount = (count) => count >= 1000 ? `${(count / 1000).toFixed(1)}K` : count;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (postMenuOpen && !event.target.closest('.social-post-menu')) setPostMenuOpen(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [postMenuOpen]);

  if (loading) {
    return (
      <div className="social-feeds-section active">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="social-feeds-section active">
      <div className="trending-content-container">
        <div className="feeds-contents">
          <div className="social-posts-feed">
            {posts.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-newspaper"></i>
                <h3>No posts yet</h3>
                <p>Share something!</p>
              </div>
            ) : (
              posts.map(post => (
                <div key={post.id} className="social-post">
                  <div className="social-post-header">
                    <div className="social-user-avatar">{post.avatar}</div>
                    <div className="social-user-info">
                      <div className="social-user-name">{post.author}</div>
                      <div className="social-user-handle">{post.handle} • {post.badge}</div>
                    </div>
                    <div className="social-post-time">{post.time}</div>
                    <div className="social-post-menu-btn" onClick={(e) => togglePostMenu(post.id, e)}>
                      <i className="fas fa-ellipsis-h"></i>
                      {postMenuOpen === post.id && (
                        <div className="social-post-menu show">
                          <div className="social-menu-item" onClick={() => copyPostLink(post.id)}>
                            <i className="fas fa-link"></i> Copy Link
                          </div>
                          {post.userId === currentUser?.id ? (
                            <>
                              <div className="social-menu-item" onClick={() => { alert('Edit soon!'); setPostMenuOpen(null); }}>
                                <i className="fas fa-edit"></i> Edit
                              </div>
                              <div className="social-menu-item danger" onClick={() => handleDeletePost(post.id)}>
                                <i className="fas fa-trash"></i> Delete
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="social-menu-item" onClick={interestedPost}>
                                <i className="fas fa-heart"></i> Interested
                              </div>
                              <div className="social-menu-item" onClick={notInterestedPost}>
                                <i className="fas fa-eye-slash"></i> Not Interested
                              </div>
                              <div className="social-menu-item" onClick={savePost}>
                                <i className="fas fa-save"></i> Save
                              </div>
                              <div className="social-menu-item" onClick={bookmarkPost}>
                                <i className="fas fa-bookmark"></i> Bookmark
                              </div>
                              <div className="social-menu-item" onClick={() => { handleShare(post.id); setPostMenuOpen(null); }}>
                                <i className="fas fa-share"></i> Share
                              </div>
                              <div className="social-menu-item" onClick={() => { showToast('Reported!'); setPostMenuOpen(null); }}>
                                <i className="fas fa-flag"></i> Report
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="social-post-content">
                    <div className="social-post-text">{post.content}</div>
                    {post.media && post.media.length > 0 && (
                      <div className="post-media-container">
                        {post.media.map((media, index) => (
                          <div key={index} className="post-media-item">
                            {media.type === 'image' ? (
                              <img src={media.url} alt="Media" className="post-media-image" />
                            ) : (
                              <video src={media.url} controls className="post-media-video" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="social-post-reactions">
                    <div className="social-reaction-buttons">
                      <button className={`social-reaction-btn ${post.liked ? 'active' : ''}`} onClick={() => toggleLike(post.id, post.liked)}>
                        <i className="bx bx-like"></i> <span>{formatCount(post.likes)}</span>
                      </button>
                      <button className="social-reaction-btn" onClick={() => openPostModal(post)}>
                        <i className="bx bx-comment"></i> <span>{formatCount(post.comments)}</span>
                      </button>
                      <button className="social-reaction-btn" onClick={() => handleRepost(post.id)}>
                        <i className="bx bx-repeat"></i> <span>{formatCount(post.reposts)}</span>
                      </button>
                      <button className="social-reaction-btn" onClick={() => handleShare(post.id)}>
                        <i className="bx bx-share-alt"></i> <span>{formatCount(post.shares)}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        {/* Trending unchanged */}
        <div className="social-trending-panel">
          <div className="social-trending-header">
            <i className="bx bx-trending-up"></i> <span>Trending</span>
          </div>
          <div className="social-trending-items">
            <div className="social-trending-item">
              <div className="social-trending-rank">1</div>
              <div className="social-trending-content">
                <div className="social-trending-topic">#MONToTheMoon</div>
                <div className="social-trending-desc">24.7K posts</div>
              </div>
            </div>
            <div className="social-trending-item">
              <div className="social-trending-rank">2</div>
              <div className="social-trending-content">
                <div className="social-trending-topic">#DeFiRevolution</div>
                <div className="social-trending-desc">18.3K posts</div>
              </div>
            </div>
            <div className="social-trending-item">
              <div className="social-trending-rank">3</div>
              <div className="social-trending-content">
                <div className="social-trending-topic">#BlockchainFuture</div>
                <div className="social-trending-desc">12.1K posts</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* FAB */}
      <button className="fab-button" onClick={openComposerModal} disabled={!currentUser} title="Create Post">
        <svg className="fab-icon" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8.8 7.2H5.6V3.9c0-.4-.3-.8-.8-.8s-.7.4-.7.8v3.3H.8c-.4 0-.8.3-.8.8s.3.8.8.8h3.3v3.3c0 .4.3.8.8.8s.8-.3.8-.8V8.7H9c.4 0 .8-.3.8-.8s-.5-.7-1-.7zm15-4.9v-.1h-.1c-.1 0-9.2 1.2-14.4 11.7-3.8 7.6-3.6 9.9-3.3 9.9.3.1 3.4-6.5 6.7-9.2 5.2-1.1 6.6-3.6 6.6-3.6s-1.5.2-2.1.2c-.8 0-1.4-.2-1.7-.3 1.3-1.2 2.4-1.5 3.5-1.7.9-.2 1.8-.4 3-1.2 2.2-1.6 1.9-5.5 1.8-5.7z"/>
        </svg>
      </button>
      {/* Toasts */}
      <div className="toasts">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.message}
            <button onClick={() => removeToast(toast.id)}>&times;</button>
          </div>
        ))}
      </div>
      {/* Composer Modal */}
      {showComposerModal && (
        <div className="composer-modal-overlay" onClick={closeComposerModal}>
          <div className="composer-modal" onClick={(e) => e.stopPropagation()}>
            <div className="composer-modal-header">
              <h3>Create Post</h3>
              <button className="modal-close-btn" onClick={closeComposerModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="composer-modal-body">
              <div className="composer-user-info">
                <div className="composer-avatar">{currentUser?.email?.charAt(0).toUpperCase() || 'U'}</div>
                <div className="composer-user-details">
                  <div className="composer-username">{currentUser?.name || currentUser?.email?.split('@')[0] || 'User'}</div>
                  <div className="composer-visibility"><i className="fas fa-globe"></i> Public</div>
                </div>
              </div>
              <textarea
                className="composer-textarea"
                placeholder="What's happening?"
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                maxLength={500}
                autoFocus
              />
              <div className={`composer-char-count ${charCount > 450 ? 'warning' : ''}`}>{charCount}/500</div>
              {mediaFiles.length > 0 && (
                <div className="composer-media-preview">
                  {mediaFiles.map((media, index) => (
                    <div key={index} className="media-preview-item">
                      {media.type === 'image' ? <img src={media.url} alt="Preview" /> : <video src={media.url} controls />}
                      <button className="media-remove-btn" onClick={() => removeMedia(index)}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="composer-tools">
                <input type="file" id="media-upload" accept="image/*,video/*" multiple onChange={handleMediaUpload} />
                <label htmlFor="media-upload" className="composer-tool-btn"><i className="fas fa-image"></i></label>
                <button className="composer-tool-btn"><i className="fas fa-video"></i></button>
                <button className="composer-tool-btn"><i className="fas fa-smile"></i></button>
                <button className="composer-tool-btn"><i className="fas fa-poll"></i></button>
                <button className="composer-tool-btn" onClick={() => setShowScheduleModal(true)}><i className="fas fa-calendar"></i></button>
              </div>
            </div>
            <div className="composer-modal-footer">
              <button className="btn-draft" onClick={saveDraft} disabled={!composerText.trim()}>
                <i className="fas fa-save"></i> Draft
              </button>
              <button className="btn-drafts" onClick={() => setShowDraftModal(true)}>
                <i className="fas fa-folder"></i> Drafts ({drafts.length})
              </button>
              <button className="btn-post" onClick={handlePost} disabled={!composerText.trim() || posting || !currentUser}>
                {posting ? <><i className="fas fa-spinner fa-spin"></i> Posting...</> : <><i className="fas fa-paper-plane"></i> Post</>}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Other Modals: Unsaved, Confirm, Drafts, Schedule - unchanged JSX, but add onClick={(e) => e.stopPropagation()} for all to prevent bubble */}
      {showUnsavedChangesModal && (
        <div className="unsaved-overlay" onClick={handleUnsavedCancel}>
          <div className="unsaved-modal" onClick={(e) => e.stopPropagation()}>
            <div className="unsaved-header">
              <i className="fas fa-exclamation-triangle"></i> <h3>Unsaved Changes</h3>
            </div>
            <div className="unsaved-body">
              <p>Save as draft before closing?</p>
            </div>
            <div className="unsaved-footer">
              <button onClick={handleUnsavedCancel}>Cancel</button>
              <button onClick={handleUnsavedDiscard}>Discard</button>
              <button onClick={handleUnsavedSave}>Save Draft</button>
            </div>
          </div>
        </div>
      )}
      {showConfirm.show && (
        <div className="confirm-overlay" onClick={handleCancel}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-header"><h3>{showConfirm.title}</h3></div>
            <div className="confirm-body"><p>{showConfirm.message}</p></div>
            <div className="confirm-footer">
              <button onClick={handleCancel}>Cancel</button>
              <button className="confirm-yes" onClick={handleConfirm}>Confirm</button>
            </div>
          </div>
        </div>
      )}
      {showDraftModal && (
        <div className="drafts-overlay" onClick={() => setShowDraftModal(false)}>
          <div className="drafts-modal" onClick={(e) => e.stopPropagation()}>
            <div className="drafts-header">
              <h3>Drafts ({drafts.length})</h3>
              <button onClick={() => setShowDraftModal(false)}><i className="fas fa-times"></i></button>
            </div>
            <div className="drafts-list">
              {drafts.length === 0 ? (
                <div className="no-drafts"><i className="fas fa-folder-open"></i><p>No drafts</p></div>
              ) : (
                drafts.map(draft => (
                  <div key={draft.id} className="draft-item">
                    <div className="draft-content">
                      <p>{draft.content}</p>
                      <small>{new Date(draft.createdAt).toLocaleString()}</small>
                    </div>
                    <div className="draft-actions">
                      <button onClick={() => loadDraft(draft)}><i className="fas fa-edit"></i> Load</button>
                      <button className="delete" onClick={() => deleteDraft(draft.id)}><i className="fas fa-trash"></i></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {showScheduleModal && (
        <div className="schedule-overlay" onClick={() => setShowScheduleModal(false)}>
          <div className="schedule-modal" onClick={(e) => e.stopPropagation()}>
            <div className="schedule-header">
              <h3>Schedule Post</h3>
              <button onClick={() => setShowScheduleModal(false)}><i className="fas fa-times"></i></button>
            </div>
            <div className="schedule-body">
              <div className="schedule-field">
                <label>Date</label>
                <input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="schedule-field">
                <label>Time</label>
                <input type="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
              </div>
              <button className="btn-schedule" onClick={schedulePost}><i className="fas fa-clock"></i> Schedule</button>
            </div>
          </div>
        </div>
      )}
      {/* PostModal - Full with showToast integrated */}
      {selectedPost && <PostModal post={selectedPost} onClose={closePostModal} onToggleLike={toggleLike} currentUser={currentUser} formatCount={formatCount} showToast={showToast} />}
    </div>
  );
};

// PostModal Component (complete)
const PostModal = ({ post, onClose, onToggleLike, currentUser, formatCount, showToast }) => {
  const [commentsTree, setCommentsTree] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadComments = async () => {
      try {
        const result = await getComments(post.id);
        if (result.success) {
          const flatComments = result.comments || [];
          setCommentsTree(buildCommentTree(flatComments));
        } else setCommentsTree([]);
      } catch (error) {
        console.error('Comments error:', error);
        setCommentsTree([]);
      } finally {
        setLoading(false);
      }
    };
    loadComments();
  }, [post.id]);

  const buildCommentTree = (flatComments) => {
    const commentMap = new Map();
    flatComments.forEach(c => commentMap.set(c.id, { ...c, replies: [] }));
    const tree = [];
    flatComments.forEach(c => {
      const commentObj = commentMap.get(c.id);
      if (c.parentId) {
        const parent = commentMap.get(c.parentId);
        if (parent) parent.replies.push(commentObj);
      } else tree.push(commentObj);
    });
    return tree;
  };

  const submitComment = async (parentId = null) => {
    const textToPost = parentId ? replyText : commentText;
    if (!textToPost.trim() || !currentUser) {
      showToast('Log in to comment', 'error');
      return;
    }
    try {
      const newCommentObj = {
        id: Date.now(), userId: currentUser.id, content: textToPost, author: currentUser.name || currentUser.email?.split('@')[0] || 'User',
        handle: `@${currentUser.email?.split('@')[0] || 'user'}`, avatar: currentUser.email?.charAt(0).toUpperCase() || 'U',
        likes: 0, liked: false, time: 'Just now', parentId, replies: [],
      };
      if (parentId === null) {
        setCommentsTree(prev => [newCommentObj, ...prev]);
        setCommentText('');
      } else {
        setCommentsTree(prev => addReplyToTree(prev, parentId, newCommentObj));
        setReplyText(''); setReplyingTo(null);
      }
      const result = await createComment(currentUser.id, post.id, textToPost, parentId);
      if (!result.success) {
        const freshResult = await getComments(post.id);
        if (freshResult.success) setCommentsTree(buildCommentTree(freshResult.comments || []));
        showToast('Comment failed', 'error');
      } else {
        showToast(parentId === null ? 'Commented!' : 'Replied!');
      }
    } catch (error) {
      console.error('Comment error:', error);
      const freshResult = await getComments(post.id);
      if (freshResult.success) setCommentsTree(buildCommentTree(freshResult.comments || []));
      showToast('Comment error', 'error');
    }
  };

  const addReplyToTree = (tree, parentId, newReply) => tree.map(comment => {
    if (comment.id === parentId) return { ...comment, replies: [...comment.replies, newReply] };
    if (comment.replies.length > 0) return { ...comment, replies: addReplyToTree(comment.replies, parentId, newReply) };
    return comment;
  });

  const toggleCommentLike = async (commentId) => {
    setCommentsTree(prev => toggleLikeInTree(prev, commentId));
    try {
      const result = await likeComment(currentUser.id, commentId);
      if (!result.success) {
        const freshResult = await getComments(post.id);
        if (freshResult.success) setCommentsTree(buildCommentTree(freshResult.comments || []));
      }
    } catch (error) {
      console.error('Comment like error:', error);
      const freshResult = await getComments(post.id);
      if (freshResult.success) setCommentsTree(buildCommentTree(freshResult.comments || []));
    }
  };

  const toggleLikeInTree = (tree, commentId) => tree.map(comment => {
    if (comment.id === commentId) return { ...comment, liked: !comment.liked, likes: comment.liked ? comment.likes - 1 : comment.likes + 1 };
    if (comment.replies.length > 0) return { ...comment, replies: toggleLikeInTree(comment.replies, commentId) };
    return comment;
  });

  const Comment = ({ comment, level = 0 }) => {
    const isReplying = replyingTo === comment.id;
    return (
      <div className={`social-comment ${level > 0 ? 'reply' : ''}`} style={{ marginLeft: `${level * 40}px` }}>
        <div className="social-comment-avatar">{comment.avatar}</div>
        <div className="social-comment-content">
          <div className="social-comment-header">
            <span className="social-comment-author">{comment.author}</span>
            <span className="social-comment-handle">{comment.handle}</span>
            <span className="social-comment-time">{comment.time}</span>
          </div>
          <div className="social-comment-text">{comment.content}</div>
          <div className="social-comment-actions">
            <button className={`social-comment-like ${comment.liked ? 'active' : ''}`} onClick={() => toggleCommentLike(comment.id)}>
              <i className="fas fa-heart"></i> <span>{formatCount(comment.likes)}</span>
            </button>
            <button className="social-comment-reply" onClick={() => setReplyingTo(isReplying ? null : comment.id)}>Reply</button>
          </div>
          {isReplying && (
            <div className="reply-form">
              <div className="reply-input-group">
                <div className="reply-avatar">{currentUser?.email?.charAt(0).toUpperCase() || 'U'}</div>
                <input type="text" className="reply-input" placeholder={`Replying to ${comment.author}...`} value={replyText} onChange={(e) => setReplyText(e.target.value)} autoFocus />
                <button className="reply-submit" onClick={() => submitComment(comment.id)} disabled={!replyText.trim()}>Reply</button>
              </div>
            </div>
          )}
          {comment.replies?.length > 0 && (
            <div className="replies-container">
              {comment.replies.map(reply => <Comment key={reply.id} comment={reply} level={level + 1} />)}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="social-post-modal active" onClick={onClose}>
      <div className="social-post-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="social-modal-close-btn" onClick={onClose}>✕</button>
        <div className="social-modal-post">
          <div className="social-post-header">
            <div className="social-user-avatar">{post.avatar}</div>
            <div className="social-user-info">
              <div className="social-user-name">{post.author}</div>
              <div className="social-user-handle">{post.handle}</div>
            </div>
            <div className="social-post-time">{post.time}</div>
          </div>
          <div className="social-post-content">
            <div className="social-post-text">{post.content}</div>
            {post.media && post.media.length > 0 && (
              <div className="post-media-container">
                {post.media.map((media, index) => (
                  <div key={index} className="post-media-item">
                    {media.type === 'image' ? <img src={media.url} alt="Media" className="post-media-image" /> : <video src={media.url} controls className="post-media-video" />}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="social-post-reactions">
            <div className="social-reaction-buttons">
              <button className={`social-reaction-btn ${post.liked ? 'active' : ''}`} onClick={() => onToggleLike(post.id, post.liked)}>
                <i className="bx bx-like"></i> <span>{formatCount(post.likes)}</span>
              </button>
              <button className="social-reaction-btn">
                <i className="bx bx-comment"></i> <span>{formatCount(post.comments + commentsTree.length)}</span>
              </button>
            </div>
          </div>
        </div>
        <div className="social-modal-comments">
          <div className="social-comments-container">
            <div className="social-comment-input">
              <div className="social-comment-avatar">{currentUser?.email?.charAt(0).toUpperCase() || 'U'}</div>
              <textarea className="social-comment-textarea" placeholder="Add comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
              <button className="social-comment-submit" onClick={() => submitComment()} disabled={!currentUser || !commentText.trim()}>Post</button>
            </div>
            {loading ? (
              <div className="loading-comments"><i className="fas fa-spinner fa-spin"></i></div>
            ) : commentsTree.length === 0 ? (
              <div className="empty-comments"><p>No comments</p></div>
            ) : (
              <div className="social-comments-list">
                {commentsTree.map(comment => <Comment key={comment.id} comment={comment} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedsTab;