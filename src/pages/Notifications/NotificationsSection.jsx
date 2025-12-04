// ============================================================================
// PAGES/NOTIFICATIONS/NOTIFICATIONSSECTION.JSX
// ============================================================================

import React, { useState, useEffect } from 'react';

const NotificationsSection = ({ active, onMenuClick }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const sampleNotifications = [
      {
        id: 1,
        type: 'success',
        icon: 'fas fa-check-circle',
        title: 'Transaction Confirmed',
        text: 'Your transfer of 250 MON has been successfully confirmed.',
        time: '2 hours ago'
      },
      {
        id: 2,
        type: 'info',
        icon: 'fas fa-bell',
        title: 'New Follower',
        text: 'Alice Okafor started following you.',
        time: '5 hours ago'
      },
      {
        id: 3,
        type: 'warning',
        icon: 'fas fa-exclamation-triangle',
        title: 'Price Alert',
        text: 'MON has reached your target price of $2.50',
        time: '1 day ago'
      },
      {
        id: 4,
        type: 'success',
        icon: 'fas fa-star',
        title: 'Achievement Unlocked',
        text: 'You\'ve earned the "Early Adopter" badge!',
        time: '2 days ago'
      },
      {
        id: 5,
        type: 'info',
        icon: 'fas fa-comment',
        title: 'New Comment',
        text: 'Bob Chen commented on your post.',
        time: '3 days ago'
      }
    ];
    setNotifications(sampleNotifications);
  }, []);

  const clearNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  if (!active) return null;

  return (
    <section className="section active" id="notifications">
      <div className="section-header">
        <button className="mobile-menu-btn" onClick={onMenuClick}>
          <i className="fas fa-bars"></i>
        </button>
        <h1 className="section-title"><i className="fas fa-bell"></i> Notifications</h1>
        {notifications.length > 0 && (
          <button 
            className="clear-all-btn"
            onClick={clearAll}
            style={{
              marginLeft: 'auto',
              padding: '10px 20px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--danger)',
              borderRadius: '8px',
              color: 'var(--danger)',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Clear All
          </button>
        )}
      </div>

      <div className="notification-feeds" id="notificationFeeds">
        {notifications.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: 'var(--text-secondary)'
          }}>
            <i className="fas fa-bell-slash" style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}></i>
            <h3 style={{ marginBottom: '8px' }}>No notifications</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          notifications.map(notification => (
            <div key={notification.id} className="notification">
              <div className={`notification-icon ${notification.type}`}>
                <i className={notification.icon}></i>
              </div>
              <div className="notification-content">
                <div className="notification-title">{notification.title}</div>
                <div className="notification-text">{notification.text}</div>
                <div className="notification-time">{notification.time}</div>
              </div>
              <button 
                className="notification-close"
                onClick={() => clearNotification(notification.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  transition: 'all 0.3s'
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default NotificationsSection;