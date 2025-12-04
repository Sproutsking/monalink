// ============================================================================
// PAGES/SOCIAL/TABS/TRENDINGTAB.JSX
// ============================================================================

import React, { useState } from 'react';

const TrendingTab = () => {
  const [activeFilter, setActiveFilter] = useState('all');

  const trendingHashtags = [
    { rank: 1, topic: '#MONToTheMoon', posts: '24.7K', change: '+1,247%', category: 'crypto' },
    { rank: 2, topic: '#DeFiRevolution', posts: '18.3K', change: '+987%', category: 'defi' },
    { rank: 3, topic: '#BlockchainFuture', posts: '12.1K', change: '+654%', category: 'crypto' },
    { rank: 4, topic: '#NFTArt', posts: '9.8K', change: '+543%', category: 'nft' },
    { rank: 5, topic: '#Web3Gaming', posts: '8.5K', change: '+432%', category: 'nft' },
    { rank: 6, topic: '#CryptoNews', posts: '7.2K', change: '+321%', category: 'crypto' },
    { rank: 7, topic: '#SmartContracts', posts: '6.4K', change: '+289%', category: 'defi' },
    { rank: 8, topic: '#Metaverse', posts: '5.9K', change: '+245%', category: 'nft' },
  ];

  const platformTrending = {
    twitter: [
      { rank: 1, topic: '#MONToTheMoon', posts: '24.7K', change: '+1,247%' },
      { rank: 2, topic: '#DeFiRevolution', posts: '18.3K', change: '+987%' },
      { rank: 3, topic: '#BlockchainFuture', posts: '12.1K', change: '+654%' },
    ],
    facebook: [
      { rank: 1, topic: '#CryptoInvesting', posts: '21.4K', change: '+1,156%' },
      { rank: 2, topic: '#MONToTheMoon', posts: '19.8K', change: '+1,034%' },
      { rank: 3, topic: '#DeFiForAll', posts: '15.2K', change: '+876%' },
    ],
    instagram: [
      { rank: 1, topic: '#NFTArt', posts: '32.1K', change: '+1,567%' },
      { rank: 2, topic: '#CryptoLife', posts: '27.5K', change: '+1,345%' },
      { rank: 3, topic: '#BlockchainArt', posts: '22.8K', change: '+1,123%' },
    ]
  };

  const filteredHashtags = activeFilter === 'all' 
    ? trendingHashtags 
    : trendingHashtags.filter(item => item.category === activeFilter);

  return (
    <div className="social-trending-full active" data-content="social-trending">
      <div className="trending-layout">
        {/* Main Trending Content */}
        <div className="trending-main">
          <div className="social-trending-grid">
            <div className="social-trending-card">
              <div className="social-trending-card-header">
                <i className="fas fa-hashtag"></i>
                <span>Trending Hashtags</span>
              </div>
              <div className="social-trending-tabs">
                <button 
                  className={`social-trending-tab ${activeFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('all')}
                >
                  All
                </button>
                <button 
                  className={`social-trending-tab ${activeFilter === 'crypto' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('crypto')}
                >
                  Crypto
                </button>
                <button 
                  className={`social-trending-tab ${activeFilter === 'defi' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('defi')}
                >
                  DeFi
                </button>
                <button 
                  className={`social-trending-tab ${activeFilter === 'nft' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('nft')}
                >
                  NFTs
                </button>
              </div>
              <div className="social-trending-list-full">
                {filteredHashtags.map(item => (
                  <div key={item.rank} className="social-trending-item-full">
                    <div className="social-trending-rank">{item.rank}</div>
                    <div className="social-trending-content">
                      <div className="social-trending-topic">{item.topic}</div>
                      <div className="social-trending-desc">{item.posts} posts</div>
                    </div>
                    <div className="social-trending-stats">
                      <div className="social-trending-change">{item.change}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Platform Trending Sidebar */}
        <div className="trending-sidebar">
          {/* Twitter/X Trending */}
          <div className="platform-trending-card">
            <div className="social-trending-header">
              <div className="platform-icon twitter">
                <i className="fab fa-x-twitter"></i>
              </div>
              <span className="social-trending-title">X Trending</span>
            </div>
            <div className="social-trending-items">
              {platformTrending.twitter.map(item => (
                <div key={item.rank} className="social-trending-item">
                  <div className="social-trending-rank">{item.rank}</div>
                  <div className="social-trending-content">
                    <div className="social-trending-topic">{item.topic}</div>
                    <div className="social-trending-desc">{item.posts} posts</div>
                  </div>
                  <div className="social-trending-stats">
                    <div className="social-trending-count">{item.posts}</div>
                    <div className="social-trending-change">{item.change}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Facebook Trending */}
          <div className="platform-trending-card">
            <div className="social-trending-header">
              <div className="platform-icon facebook">
                <i className="fab fa-facebook-f"></i>
              </div>
              <span className="social-trending-title">Facebook Trending</span>
            </div>
            <div className="social-trending-items">
              {platformTrending.facebook.map(item => (
                <div key={item.rank} className="social-trending-item">
                  <div className="social-trending-rank">{item.rank}</div>
                  <div className="social-trending-content">
                    <div className="social-trending-topic">{item.topic}</div>
                    <div className="social-trending-desc">{item.posts} posts</div>
                  </div>
                  <div className="social-trending-stats">
                    <div className="social-trending-count">{item.posts}</div>
                    <div className="social-trending-change">{item.change}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instagram Trending */}
          <div className="platform-trending-card">
            <div className="social-trending-header">
              <div className="platform-icon instagram">
                <i className="fab fa-instagram"></i>
              </div>
              <span className="social-trending-title">Instagram Trending</span>
            </div>
            <div className="social-trending-items">
              {platformTrending.instagram.map(item => (
                <div key={item.rank} className="social-trending-item">
                  <div className="social-trending-rank">{item.rank}</div>
                  <div className="social-trending-content">
                    <div className="social-trending-topic">{item.topic}</div>
                    <div className="social-trending-desc">{item.posts} posts</div>
                  </div>
                  <div className="social-trending-stats">
                    <div className="social-trending-count">{item.posts}</div>
                    <div className="social-trending-change">{item.change}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="trending-footer-container">
              <div className="privacy trending-footer">Privacy</div>
              <div className="support trending-footer">Support</div>
              <div className="policy trending-footer">Policy</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrendingTab;