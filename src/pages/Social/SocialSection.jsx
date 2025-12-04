// ============================================================================
// PAGES/SOCIAL/SOCIALSECTION.JSX
// ============================================================================

import React, { useState } from 'react';
import FeedsTab from './tabs/FeedsTab';
import LivestreamTab from './tabs/LivestreamTab';
import TrendingTab from './tabs/TrendingTab';

const SocialSection = ({ active, onMenuClick, onComingSoon }) => {
  const [activeTab, setActiveTab] = useState('social-feeds');

  const switchTab = (tab) => {
    setActiveTab(tab);
  };

  const handleLiveClick = () => {
    // Show coming soon popup instead of switching tabs
    if (onComingSoon) {
      onComingSoon(
        'Live Streams', 
        'Watch and host live streams with the community – coming very soon!'
      );
    } else {
      alert('Live Streams - Watch and host live streams with the community – coming very soon!');
    }
  };

  if (!active) return null;

  return (
    <section className="section active" id="social">
      <div className="section-header">
        <button className="mobile-menu-btn" onClick={onMenuClick}>
          <i className="fas fa-bars"></i>
        </button>
        <h1 className="section-title"><i className="fas fa-globe"></i>Social Hub</h1>
      </div>

      <div className="social-platform">
        <div className="social-header">
          <div className="social-nav">
            <button 
              className={`social-nav-tab ${activeTab === 'social-feeds' ? 'active' : ''}`}
              onClick={() => switchTab('social-feeds')}
            >
              <i className="fas fa-rss"></i> Feeds
            </button>

            {/* LIVE BUTTON – Shows coming soon popup, doesn't switch tabs */}
            <button 
              className="social-nav-tab"
              onClick={handleLiveClick}
            >
              <i className="fas fa-video"></i> Live
            </button>

            <button 
              className={`social-nav-tab ${activeTab === 'social-trending' ? 'active' : ''}`}
              onClick={() => switchTab('social-trending')}
            >
              <i className="fas fa-fire"></i> Trending
            </button>
          </div>
        </div>

        <div className="social-main-content">
          <div className="social-content-area">
            {activeTab === 'social-feeds' && <FeedsTab />}
            {/* Removed LivestreamTab render since it's coming soon */}
            {activeTab === 'social-trending' && <TrendingTab />}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialSection;