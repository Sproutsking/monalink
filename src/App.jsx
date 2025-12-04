import React, { useState, useEffect } from 'react';
import AuthPage from './pages/Auth/AuthPage';
import Sidebar from './components/layout/Sidebar';
import SocialSection from './pages/Social/SocialSection';
import MessagesSection from './pages/Messages/MessagesSection';
import NotificationsSection from './pages/Notifications/NotificationsSection';
import CommunitySection from './pages/Community/CommunitySection';
import AccountSection from './pages/Account/AccountSection';
import ComingSoonPopup from './components/modals/ComingSoonPopup';
import BackgroundEffects from './components/effects/BackgroundEffects';
import { supabase } from './config/supabase';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeSection, setActiveSection] = useState('social');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [comingSoonPopup, setComingSoonPopup] = useState({ 
    show: false, 
    title: '', 
    text: '' 
  });

  useEffect(() => {
    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setCurrentUser(session.user);
        setIsAuthenticated(true);
      } else {
        setCurrentUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setCurrentUser(session.user);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.clear();
      setCurrentUser(null);
      setIsAuthenticated(false);
      setActiveSection('social');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const showSection = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  const showComingSoon = (title, text) => {
    setComingSoonPopup({ show: true, title, text });
  };

  const closeComingSoonPopup = () => {
    setComingSoonPopup({ show: false, title: '', text: '' });
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh', 
        background: '#0a0a0f' 
      }}>
        <div style={{ textAlign: 'center', color: '#c850c8' }}>
          <div className="spinner" style={{ 
            width: '50px', 
            height: '50px', 
            border: '4px solid rgba(200, 80, 200, 0.2)', 
            borderTopColor: '#c850c8', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite', 
            margin: '0 auto 20px' 
          }}></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <>
      <BackgroundEffects />
      <ComingSoonPopup 
        show={comingSoonPopup.show}
        title={comingSoonPopup.title}
        text={comingSoonPopup.text}
        onClose={closeComingSoonPopup}
      />
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`}
        onClick={toggleSidebar}
      />
      <Sidebar 
        activeSection={activeSection}
        sidebarOpen={sidebarOpen}
        onNavigate={showSection}
        onComingSoon={showComingSoon}
        onClose={toggleSidebar}
        onLogout={handleLogout}
        currentUser={currentUser}
      />
      <main className="main-content">
        <SocialSection 
          active={activeSection === 'social'}
          onMenuClick={toggleSidebar}
          onComingSoon={showComingSoon}
          currentUser={currentUser}
        />
        <MessagesSection 
          active={activeSection === 'messages'}
          onMenuClick={toggleSidebar}
          currentUser={currentUser}
        />
        <NotificationsSection 
          active={activeSection === 'notifications'}
          onMenuClick={toggleSidebar}
          currentUser={currentUser}
        />
        <CommunitySection 
          active={activeSection === 'community'}
          onMenuClick={toggleSidebar}
          currentUser={currentUser}
        />
        <AccountSection 
          active={activeSection === 'account'}
          onMenuClick={toggleSidebar}
          currentUser={currentUser}
        />
      </main>
    </>
  );
};

export default App;