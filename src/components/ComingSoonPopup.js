import React from 'react';

const ComingSoonPopup = () => {
  return (
    <div className="coming-soon-popup" id="comingSoonPopup">
      <div className="coming-soon-content">
        <button className="popup-close" onClick={() => document.getElementById('comingSoonPopup')?.classList.remove('active')}>
          <i className="fas fa-times"></i>
        </button>
        <div className="coming-soon-icon">
          <i className="fas fa-rocket"></i>
        </div>
        <h2 className="coming-soon-title">Coming Soon</h2>
        <p className="coming-soon-text">This feature is under development and will be available soon!</p>
        <div className="coming-soon-features">
          <div className="feature-item"><i className="fas fa-check-circle"></i> Advanced Features</div>
          <div className="feature-item"><i className="fas fa-check-circle"></i> Secure & Fast</div>
          <div className="feature-item"><i className="fas fa-check-circle"></i> User-Friendly</div>
        </div>
        <button className="notify-btn">
          <i className="fas fa-bell"></i> Notify Me When Ready
        </button>
      </div>
    </div>
  );
};

export default ComingSoonPopup;