import React, { useState, useEffect } from 'react';
import { logout } from '../../services/authService';
import axios from 'axios';

const Sidebar = ({ activeSection, sidebarOpen, onNavigate, onComingSoon, onClose }) => {

  // ---------------- MENU ITEMS ----------------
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

  // ---------------- HANDLERS ----------------
  const handleClick = (item) => {
    if (item.comingSoon) {
      onComingSoon(item.comingSoon.title, item.comingSoon.text);
    } else {
      onNavigate(item.id);
    }
  };

  const handleLogout = async () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      await logout();
      window.location.replace('/');
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace('/');
    }
  };

  // ---------------- LIVE DATA ----------------
  const [monadData, setMonadData] = useState({
    network: 'MONAD',
    blockHeight: '—',
    gasPrice: '—',
    status: 'Unknown',
  });

  const [tokenData, setTokenData] = useState({
    chain: 'MONAD',
    price: 'TBA',
    mcp: 'TBS',
  });

  const fetchMonadData = async () => {
    try {
      // Replace with actual Monad Explorer API endpoint if available
      const response = await axios.get('https://explorer.monad.xyz/api/status');
      const data = response.data;

      setMonadData({
        network: data.network || 'MONAD',
        blockHeight: data.blockHeight || '—',
        gasPrice: data.gasPrice || '—',
        status: data.status || 'Operational',
      });
    } catch (err) {
      console.error('Failed to fetch Monad data:', err.message);
      setMonadData(prev => ({ ...prev, status: 'Offline' }));
    }
  };

  const fetchTokenData = async () => {
    // Set our project token info
    setTokenData({
      chain: 'MONAD',
      price: 'TBA',
      mcp: 'TBS',
    });
  };

  useEffect(() => {
    fetchMonadData();
    fetchTokenData();
    const interval = setInterval(() => {
      fetchMonadData();
      fetchTokenData();
    }, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, []);

  // ---------------- JSX ----------------
  return (
    <nav className={`sidebar ${sidebarOpen ? 'active' : ''}`} id="sidebar">
      {/* CLOSE BUTTON */}
      <button className="close-btn" onClick={onClose}>
        <i className="fas fa-times"></i>
      </button>

      {/* MENU */}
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

        {/* LOGOUT */}
        <li className="nav-item nav-logout">
          <a
            href="#"
            className="nav-link logout-link"
            onClick={(e) => {
              e.preventDefault();
              handleLogout();
            }}
          >
            <span className="nav-icon">
              <i className="fas fa-sign-out-alt"></i>
            </span>
            <span>Logout</span>
          </a>
        </li>
      </ul>

      {/* ---------------- FOOTER: SPLIT MONAD + TOKEN ---------------- */}
      <div className="sidebar-footer-split">
        {/* Monad Panel */}
        <div className="footer-panel monad-panel">
          <h4>Monad Network</h4>
          <div className="footer-item">
            <span>Network</span>
            <span>{monadData.network}</span>
          </div>
          <div className="footer-item">
            <span>Block Height</span>
            <span>{monadData.blockHeight}</span>
          </div>
          <div className="footer-item">
            <span>Gas Price</span>
            <span>{monadData.gasPrice}</span>
          </div>
          <div className="status-badge">
            <span className={`status-dot ${monadData.status === 'Operational' ? 'online' : 'offline'}`}></span>
            <span>{monadData.status}</span>
          </div>
        </div>

        {/* Token Panel */}
        <div className="footer-panel token-panel">
          <h4>Our Token</h4>
          <div className="footer-item">
            <span>Chain</span>
            <span>{tokenData.chain}</span>
          </div>
          <div className="footer-item">
            <span>Price</span>
            <span>{tokenData.price}</span>
          </div>
          <div className="footer-item">
            <span>MCP</span>
            <span>{tokenData.mcp}</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;
