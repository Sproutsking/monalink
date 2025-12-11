import React, { useState, useEffect, useRef } from 'react';
import { getTrendingHashtags } from '../../../services/postService';
import { getXTrends } from '../../../services/trendService';

const TrendingTab = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeXFilter, setActiveXFilter] = useState('all');
  const [internalTrends, setInternalTrends] = useState([]);
  const [xTrends, setXTrends] = useState([]);
  const [loadingInternal, setLoadingInternal] = useState(true);
  const [loadingX, setLoadingX] = useState(true);

  const internalFilterRef = useRef(null);
  const xFilterRef = useRef(null);

  const formatCount = (count) => {
    if (!count || count === 0) return '0';
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const categorizeTopic = (topic) => {
    const lower = topic.toLowerCase();

    const cryptoKeywords = [
      'btc','bitcoin','eth','ethereum','sol','solana','ada','xrp','doge','shib','avax','matic','dot','link',
      'near','hbar','xlm','vet','fil','mana','sand','enj','chz','gala','axie','crypto','coin','token',
      'airdrop','pump','moon','100x','gem','staking','farm','lending','dex','uniswap','pancake','sushi',
      'curve','aave','compound','maker','defi','web3','blockchain','wallet','ledger','phantom','opensea',
      'blur','magiceden','nft','collectible','pfp','ape','punk','doodle','metaverse','decentraland','sandbox'
    ];

    if (lower.includes('nft') || lower.includes('opensea') || lower.includes('collectible')) return 'nft';
    if (lower.includes('defi') || lower.includes('yield') || lower.includes('farm') || lower.includes('lending')) return 'defi';
    if (cryptoKeywords.some(k => lower.includes(k))) return 'crypto';
    return 'others';
  };

  const loadInternalTrends = async () => {
    setLoadingInternal(true);
    try {
      const result = await getTrendingHashtags(20, 24);
      if (result.success && result.trending) {
        const enhanced = result.trending.map((t, i) => ({
          rank: i + 1,
          topic: t.hashtag,
          posts: formatCount(t.posts_count),
          change: '',
          category: categorizeTopic(t.hashtag)
        }));
        setInternalTrends(enhanced);
      }
    } catch (err) { console.error(err); }
    finally { setLoadingInternal(false); }
  };

  const loadXTrendsData = async () => {
    setLoadingX(true);
    try {
      const result = await getXTrends(20);
      if (result.success && result.trends.length > 0) {
        const enhanced = result.trends.map((t, i) => ({
          rank: i + 1,
          topic: t.topic,
          posts: t.posts,
          change: t.change,
          category: categorizeTopic(t.topic)
        }));
        setXTrends(enhanced);
      } else {
        setXTrends([]);
      }
    } catch (err) {
      console.error('X trends error:', err);
      setXTrends([]);
    } finally {
      setLoadingX(false);
    }
  };

  useEffect(() => {
    loadInternalTrends();
    loadXTrendsData();
    const interval = setInterval(loadXTrendsData, 8 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // FIXED: Both filteredInternal and filteredX are properly defined
  const filteredInternal = activeFilter === 'all'
    ? internalTrends
    : activeFilter === 'others'
      ? internalTrends.filter(t => t.category === 'others')
      : internalTrends.filter(t => t.category === activeFilter);

  const getFilteredX = () => {
    if (xTrends.length === 0) return [];
    if (activeXFilter === 'all') return xTrends;
    if (activeXFilter === 'others') return xTrends.filter(t => t.category === 'others');
    return xTrends.filter(t => t.category === activeXFilter);
  };

  const filteredX = getFilteredX();

  const filters = ['all', 'crypto', 'defi', 'nft', 'others'];

  return (
    <div className="social-trending-full active" data-content="social-trending">
      <div className="trending-layout">

        {/* MAIN: YOUR PLATFORM */}
        <div className="trending-main">
          <div className="social-trending-grid">
            <div className="social-trending-card">
              <div className="social-trending-card-header">
                <i className="fas fa-hashtag"></i>
                <span>Trending Hashtags</span>
              </div>

              <div className="social-trending-tabs" ref={internalFilterRef} style={{ overflowX: 'auto', whiteSpace: 'nowrap', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                <style jsx>{`.social-trending-tabs::-webkit-scrollbar { display: none; }`}</style>
                {filters.map(f => (
                  <button
                    key={f}
                    className={`social-trending-tab ${activeFilter === f ? 'active' : ''}`}
                    onClick={() => setActiveFilter(f)}
                    style={{ display: 'inline-block', marginRight: '8px' }}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>

              <div className="social-trending-list-full">
                {loadingInternal ? (
                  <div className="loading-state"><div className="spinner"></div><p>Loading trends...</p></div>
                ) : filteredInternal.length === 0 ? (
                  <div className="empty-state-glass"><p>No trends in this category yet</p></div>
                ) : (
                  filteredInternal.map(item => (
                    <div key={item.rank} className="social-trending-item-full">
                      <div className="social-trending-rank">{item.rank}</div>
                      <div className="social-trending-content">
                        <div className="social-trending-topic">{item.topic}</div>
                        <div className="social-trending-desc">{item.posts} posts</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* X TRENDS SIDEBAR */}
        <div className="trending-sidebar">
          <div className="platform-trending-card">
            <div className="social-trending-header">
              <div className="platform-icon twitter"><i className="fab fa-x-twitter"></i></div>
              <span className="social-trending-title">Trending on X</span>
            </div>

            <div className="social-trending-tabs" ref={xFilterRef} style={{ overflowX: 'auto', whiteSpace: 'nowrap', scrollbarWidth: 'none', msOverflowStyle: 'none', marginBottom: '12px', padding: '0 12px' }}>
              <style jsx>{`.social-trending-tabs::-webkit-scrollbar { display: none; }`}</style>
              {filters.map(f => (
                <button
                  key={f}
                  className={`social-trending-tab ${activeXFilter === f ? 'active' : ''}`}
                  onClick={() => setActiveXFilter(f)}
                  style={{ display: 'inline-block', marginRight: '8px' }}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            <div className="social-trending-items">
              {loadingX ? (
                Array(6).fill().map((_, i) => (
                  <div key={i} className="social-trending-item">
                    <div className="social-trending-rank">{i + 1}</div>
                    <div className="social-trending-content">
                      <div className="social-trending-topic skeleton-text"></div>
                      <div className="social-trending-desc skeleton-text"></div>
                    </div>
                  </div>
                ))
              ) : filteredX.length === 0 ? (
                <div className="empty-state-glass">
                  <p>
                    {activeXFilter === 'all' 
                      ? 'No live trends available right now' 
                      : activeXFilter === 'others'
                        ? 'No non-crypto trends right now'
                        : `No ${activeXFilter} trends spiking on X`
                    }
                  </p>
                  <button onClick={loadXTrendsData} style={{ marginTop: '10px', background: 'none', border: '1px solid var(--glass-border)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>
                    <i className="fas fa-sync-alt"></i> Refresh Live
                  </button>
                </div>
              ) : (
                filteredX.map(item => (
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
                ))
              )}
            </div>
          </div>

          <div className="trending-footer-container">
            <div className="privacy trending-footer">Privacy</div>
            <div className="support trending-footer">Support</div>
            <div className="policy trending-footer">Policy</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrendingTab;