import React from 'react';

const Sidebar = ({ activeSection, sidebarOpen, onNavigate, onComingSoon, onClose }) => {
  const menuItems = [
    { id: 'social', icon: 'fas fa-globe', label: 'Social' },
    { id: 'messages', icon: 'fas fa-comments', label: 'Messages' },
    { 
      id: 'wallet', 
      icon: 'fas fa-wallet', 
      label: 'Wallet',
      comingSoon: { 
        title: 'Wallet', 
        text: 'Manage your crypto assets, view balances, and make secure transactions.' 
      }
    },
    { 
      id: 'market', 
      icon: 'fas fa-chart-line', 
      label: 'Market',
      comingSoon: { 
        title: 'Market', 
        text: 'Trade cryptocurrencies, view live charts, and analyze market trends.' 
      }
    },
    { id: 'notifications', icon: 'fas fa-bell', label: 'Notifications' },
    { id: 'community', icon: 'fas fa-users', label: 'Community' },
    { id: 'account', icon: 'fas fa-user-circle', label: 'My Account' },
    { 
      id: 'leaderboard', 
      icon: 'fas fa-trophy', 
      label: 'Leaderboard',
      comingSoon: { 
        title: 'Leaderboard', 
        text: 'Compete with others, earn badges, and climb the rankings!' 
      }
    },
  ];

  const handleClick = (item) => {
    if (item.comingSoon) {
      onComingSoon(item.comingSoon.title, item.comingSoon.text);
    } else {
      onNavigate(item.id);
    }
  };

  return (
    <nav className={`sidebar ${sidebarOpen ? 'active' : ''}`} id="sidebar">
      <button className="close-btn" onClick={onClose}>
        <i className="fas fa-times"></i>
      </button>

      <ul className="nav-menu">
        {menuItems.map(item => (
          <li key={item.id} className="nav-item">
            <a 
              href="#" 
              className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                handleClick(item);
              }}
            >
              <span className="nav-icon">
                <i className={item.icon}></i>
              </span>
              <span>{item.label}</span>
            </a>
          </li>
          
        ))}
      </ul>

      <div className="sidebar-footer">
        <h4><i className="fas fa-link"></i> Chain Status</h4>
        <div className="footer-item">
          <span>Network</span>
          <span>MONAD</span>
        </div>
        <div className="footer-item">
          <span>Block Height</span>
          <span>#4,521,847</span>
        </div>
        <div className="footer-item">
          <span>Gas Price</span>
          <span>0.00001 MON</span>
        </div>
        <div className="status-badge">
          <span className="status-dot"></span>
          <span>All Systems Operational</span>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;