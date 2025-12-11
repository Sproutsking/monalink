import React, { useState, useEffect } from 'react';
import './ShareModal.css';

const ShareModal = ({ show, onClose, post, showToast }) => {
  const [copied, setCopied] = useState(false);
  const [activeOption, setActiveOption] = useState(null);
  const [recentContacts, setRecentContacts] = useState([]);
  
  useEffect(() => {
    if (show) {
      // Load recent contacts from localStorage or API
      const contacts = JSON.parse(localStorage.getItem('recentContacts') || '[]');
      setRecentContacts(contacts.slice(0, 3));
    }
  }, [show]);

  const shareOptions = [
    {
      id: 'copy',
      icon: 'fas fa-link',
      label: 'Copy Link',
      color: '#8b5cf6',
      action: async () => {
        const link = `${window.location.origin}/post/${post.id}`;
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        showToast('Link copied!');
      }
    },
    {
      id: 'twitter',
      icon: 'fab fa-twitter',
      label: 'X',
      color: '#1DA1F2',
      action: () => {
        const text = encodeURIComponent(post.content.slice(0, 200));
        const url = encodeURIComponent(`${window.location.origin}/post/${post.id}`);
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
      }
    },
    {
      id: 'whatsapp',
      icon: 'fab fa-whatsapp',
      label: 'WhatsApp',
      color: '#25D366',
      action: () => {
        const text = encodeURIComponent(`${post.content.slice(0, 100)}... ${window.location.origin}/post/${post.id}`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
      }
    },
    {
      id: 'telegram',
      icon: 'fab fa-telegram',
      label: 'Telegram',
      color: '#0088cc',
      action: () => {
        const url = encodeURIComponent(`${window.location.origin}/post/${post.id}`);
        window.open(`https://t.me/share/url?url=${url}&text=${encodeURIComponent(post.content.slice(0, 100))}`, '_blank');
      }
    },
    {
      id: 'facebook',
      icon: 'fab fa-facebook',
      label: 'Facebook',
      color: '#1877F2',
      action: () => {
        const url = encodeURIComponent(`${window.location.origin}/post/${post.id}`);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
      }
    },
    {
      id: 'email',
      icon: 'fas fa-envelope',
      label: 'Email',
      color: '#EA4335',
      action: () => {
        const subject = encodeURIComponent('Check this out');
        const body = encodeURIComponent(`${post.content}\n\n${window.location.origin}/post/${post.id}`);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
      }
    }
  ];

  if (!show) return null;

  return (
    <div className="share-modal-overlay" onClick={onClose}>
      <div className="share-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="share-modal-header">
          <h3>Share Post</h3>
          <button className="share-close-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Recent Contacts */}
        {recentContacts.length > 0 && (
          <div className="share-recent-section">
            <div className="share-section-label">Send to</div>
            <div className="share-recent-contacts">
              {recentContacts.map((contact) => (
                <button key={contact.id} className="share-contact-btn">
                  <div className="contact-avatar">
                    {contact.avatar ? (
                      <img src={contact.avatar} alt={contact.name} />
                    ) : (
                      <span>{contact.name.charAt(0)}</span>
                    )}
                  </div>
                  <span className="contact-name">{contact.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Share Options */}
        <div className="share-options-section">
          <div className="share-section-label">Share via</div>
          <div className="share-options-grid">
            {shareOptions.map(option => (
              <button
                key={option.id}
                className={`share-option-btn ${activeOption === option.id ? 'active' : ''} ${copied && option.id === 'copy' ? 'copied' : ''}`}
                onClick={() => {
                  setActiveOption(option.id);
                  option.action();
                }}
              >
                <div 
                  className="share-option-icon" 
                  style={{ backgroundColor: option.color }}
                >
                  <i className={option.icon}></i>
                </div>
                <span className="share-option-label">{option.label}</span>
                {option.id === 'copy' && copied && (
                  <i className="fas fa-check copied-check"></i>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Post Preview */}
        <div className="share-preview-section">
          <div className="share-preview-card">
            <div className="preview-user">
              <div className="preview-avatar">
                {post.avatar && post.avatar.startsWith('http') ? (
                  <img src={post.avatar} alt={post.author} />
                ) : (
                  <span>{post.avatar || 'U'}</span>
                )}
              </div>
              <div className="preview-info">
                <span className="preview-name">{post.author}</span>
                <span className="preview-handle">@{post.handle}</span>
              </div>
            </div>
            <div className="preview-text">
              {post.content.slice(0, 150)}
              {post.content.length > 150 && '...'}
            </div>
            {post.media && post.media.length > 0 && (
              <div className="preview-media-badge">
                <i className="fas fa-image"></i>
                <span>{post.media.length} {post.media.length === 1 ? 'photo' : 'photos'}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;