// ============================================================================
// PAGES/COMMUNITY/COMMUNITYSECTION.JSX
// ============================================================================
import React, { useState, useEffect } from 'react';
import CommunityList from './CommunityList';
import CommunityChat from './CommunityChat';
// Future API Integration Point:
// - Replace localStorage with API calls (e.g., fetch('/api/communities')) for loading/saving.
// - Use auth context for user-specific data (e.g., myCommunities based on user ID).
// - Comments marked with // API: indicate where backend hooks would go.
// Backend Prep: To connect, wrap in AuthProvider, use axios/fetch with token in headers. e.g., fetch('/api/communities', { headers: { Authorization: `Bearer ${token}` } });
const CommunitySection = ({ active, onMenuClick }) => {
  const [activeTab, setActiveTab] = useState('my-communities');
  const [activeCommunity, setActiveCommunity] = useState(null);
  const [communities, setCommunities] = useState([]); // All discoverable communities (API-loaded)
  const [myCommunities, setMyCommunities] = useState([]); // User's joined/created communities
  useEffect(() => {
    // API: Load communities from backend (e.g., fetch('/api/communities/public?limit=20'))
    // For now, empty until backend.
    const savedDiscover = localStorage.getItem('discoverCommunities');
    const savedMy = localStorage.getItem('myCommunities');
    if (savedDiscover) setCommunities(JSON.parse(savedDiscover));
    if (savedMy) setMyCommunities(JSON.parse(savedMy));
  }, []);
  const switchTab = (tab) => {
    setActiveTab(tab);
    setActiveCommunity(null);
  };
  const joinCommunity = (community) => {
    // API: POST to /api/communities/{id}/join, then refetch myCommunities
    if (!myCommunities.find(c => c.id === community.id)) {
      const updatedMy = [...myCommunities, { ...community, joinedAt: new Date().toISOString() }];
      setMyCommunities(updatedMy);
      localStorage.setItem('myCommunities', JSON.stringify(updatedMy));
    }
    setActiveCommunity(community);
  };
  const leaveCommunity = (communityId) => {
    // API: POST to /api/communities/{id}/leave, then refetch
    const updatedMy = myCommunities.filter(c => c.id !== communityId);
    setMyCommunities(updatedMy);
    localStorage.setItem('myCommunities', JSON.stringify(updatedMy));
    setActiveCommunity(null);
  };
  const createCommunity = (newCommunity) => {
    // API: POST to /api/communities with newCommunity, get response with full community object including id
    const community = {
      ...newCommunity,
      id: `comm_${Date.now()}`, // Backend-generated
      creatorId: 'currentUser', // From auth
      createdAt: new Date().toISOString(),
      members: 1,
      online: 1,
      isAdmin: true
    };
    const updatedMy = [community, ...myCommunities];
    const updatedAll = [community, ...communities];
    setMyCommunities(updatedMy);
    if (newCommunity.privacy === 'public') {
      setCommunities(updatedAll);
      localStorage.setItem('discoverCommunities', JSON.stringify(updatedAll));
    }
    localStorage.setItem('myCommunities', JSON.stringify(updatedMy));
    setActiveCommunity(community);
  };
  if (!active) return null;
  return (
    <section className="section active" id="community">
      {!activeCommunity ? (
        <>
          <div className="section-header">
            <button className="mobile-menu-btn" onClick={onMenuClick}>
              <i className="fas fa-bars"></i>
            </button>
            <h1 className="section-title"><i className="fas fa-users"></i> Communities</h1>
          </div>
          <div className="community-tabs">
            <button
              className={`community-tab-btn ${activeTab === 'my-communities' ? 'active' : ''}`}
              onClick={() => switchTab('my-communities')}
            >
              <i className="fas fa-user-friends"></i> My Communities
            </button>
            <button
              className={`community-tab-btn ${activeTab === 'discover' ? 'active' : ''}`}
              onClick={() => switchTab('discover')}
            >
              <i className="fas fa-compass"></i> Discover
            </button>
          </div>
          <CommunityList
            activeTab={activeTab}
            myCommunities={myCommunities}
            communities={communities}
            onJoinCommunity={joinCommunity}
            onCreateCommunity={createCommunity}
          />
        </>
      ) : (
        <CommunityChat
          community={activeCommunity}
          myCommunities={myCommunities}
          onBack={() => setActiveCommunity(null)}
          onLeaveCommunity={leaveCommunity}
          onMenuClick={onMenuClick}
        />
      )}
    </section>
  );
};

export default CommunitySection;