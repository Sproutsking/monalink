// ============================================================================
// COMPONENTS/MODALS/COMINGSOONPOPUP.JSX
// ============================================================================

import React from 'react';

const ComingSoonPopup = ({ show, title, text, onClose }) => {
  if (!show) return null;

  return (
    <div className="coming-soon-popup" id="comingSoonPopup" style={{ display: 'flex' }}>
      <div className="coming-soon-content">
        <button className="popup-close" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>
        <div className="coming-soon-icon">
          <i className="fas fa-rocket"></i>
        </div>
        <h2 className="coming-soon-title">{title || 'Coming Soon'}</h2>
        <p className="coming-soon-text">
          {text || 'This feature is under development and will be available soon!'}
        </p>
        <div className="coming-soon-features">
          <div className="feature-item">
            <i className="fas fa-check-circle"></i>
            <span>Advanced Features</span>
          </div>
          <div className="feature-item">
            <i className="fas fa-check-circle"></i>
            <span>Secure & Fast</span>
          </div>
          <div className="feature-item">
            <i className="fas fa-check-circle"></i>
            <span>User-Friendly</span>
          </div>
        </div>
        <button className="notify-btn" onClick={onClose}>
          <i className="fas fa-bell"></i>
          Notify Me When Ready
        </button>
      </div>
    </div>
  );
};

export default ComingSoonPopup;