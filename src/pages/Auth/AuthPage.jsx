// ============================================================================
// PAGES/AUTH/AUTHPAGE.JSX
// Authentication Page - Sign In & Sign Up
// ============================================================================

import React, { useState } from 'react';
import SignInForm from './components/SignInForm';
import SignUpForm from './components/SignUpForm';

const AuthPage = ({ onAuthSuccess }) => {
  const [activeForm, setActiveForm] = useState('signin'); // 'signin' or 'signup'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ============================================================================
  // AUTHENTICATION HANDLERS
  // ============================================================================

  const handleSignIn = async (email, password) => {
    setLoading(true);
    setError('');

    try {
      // TODO: Replace with Supabase authentication
      // const { data, error } = await supabase.auth.signInWithPassword({
      //   email: email,
      //   password: password,
      // });
      // 
      // if (error) throw error;
      // 
      // // Store user session
      // localStorage.setItem('token', data.session.access_token);
      // localStorage.setItem('user', JSON.stringify(data.user));
      // 
      // onAuthSuccess(data.user);

      // MOCK SIGN IN - Remove when connecting to Supabase
      setTimeout(() => {
        const mockUser = {
          id: 'user_12345',
          email: email,
          username: email.split('@')[0],
        };
        localStorage.setItem('user', JSON.stringify(mockUser));
        onAuthSuccess(mockUser);
        setLoading(false);
      }, 1500);

    } catch (err) {
      setError(err.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  const handleSignUp = async (userData) => {
    setLoading(true);
    setError('');

    try {
      // TODO: Replace with Supabase authentication + EmailJS
      // 
      // Step 1: Create user in Supabase
      // const { data, error } = await supabase.auth.signUp({
      //   email: userData.email,
      //   password: userData.password,
      //   options: {
      //     data: {
      //       username: userData.username,
      //       display_name: userData.displayName,
      //     }
      //   }
      // });
      // 
      // if (error) throw error;
      // 
      // Step 2: Send welcome email using EmailJS
      // await emailjs.send(
      //   'YOUR_SERVICE_ID',
      //   'YOUR_TEMPLATE_ID',
      //   {
      //     to_email: userData.email,
      //     to_name: userData.displayName,
      //     from_name: 'Your App Name',
      //   },
      //   'YOUR_PUBLIC_KEY'
      // );
      // 
      // Store session
      // localStorage.setItem('token', data.session.access_token);
      // localStorage.setItem('user', JSON.stringify(data.user));
      // 
      // onAuthSuccess(data.user);

      // MOCK SIGN UP - Remove when connecting to Supabase
      setTimeout(() => {
        const mockUser = {
          id: 'user_' + Date.now(),
          email: userData.email,
          username: userData.username,
          displayName: userData.displayName,
        };
        localStorage.setItem('user', JSON.stringify(mockUser));
        onAuthSuccess(mockUser);
        setLoading(false);
      }, 1500);

    } catch (err) {
      setError(err.message || 'Failed to create account');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      // TODO: Implement Google OAuth with Supabase
      // const { data, error } = await supabase.auth.signInWithOAuth({
      //   provider: 'google',
      // });
      // 
      // if (error) throw error;

      alert('Google Sign In - Coming Soon!');
    } catch (err) {
      setError('Google sign in failed');
    }
  };

  const switchToSignUp = () => {
    setActiveForm('signup');
    setError('');
  };

  const switchToSignIn = () => {
    setActiveForm('signin');
    setError('');
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="auth-page">
      {/* Background Effects */}
      <div className="auth-background">
        <div className="auth-gradient-orb orb-1"></div>
        <div className="auth-gradient-orb orb-2"></div>
        <div className="auth-gradient-orb orb-3"></div>
      </div>

      {/* Auth Container */}
      <div className="auth-container">
        {/* Left Side - Branding */}
        <div className="auth-branding">
          <div className="auth-branding-content">
            <div className="auth-logo">
              <i className="fas fa-globe"></i>
              <h1>MonadSocial</h1>
            </div>
            <h2>Connect, Share, Explore</h2>
            <p>
              Join the next generation social platform built on blockchain technology.
              Experience decentralized social networking like never before.
            </p>
            <div className="auth-features">
              <div className="feature-item">
                <i className="fas fa-shield-alt"></i>
                <span>Secure & Private</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-users"></i>
                <span>Global Community</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-wallet"></i>
                <span>Crypto Integrated</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Forms */}
        <div className="auth-forms">
          <div className="auth-forms-container">
            {/* Tab Switcher */}
            <div className="auth-tabs">
              <button
                className={`auth-tab ${activeForm === 'signin' ? 'active' : ''}`}
                onClick={switchToSignIn}
              >
                Sign In
              </button>
              <button
                className={`auth-tab ${activeForm === 'signup' ? 'active' : ''}`}
                onClick={switchToSignUp}
              >
                Sign Up
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="auth-error">
                <i className="fas fa-exclamation-circle"></i>
                {error}
              </div>
            )}

            {/* Forms */}
            {activeForm === 'signin' ? (
              <SignInForm
                onSubmit={handleSignIn}
                onGoogleSignIn={handleGoogleSignIn}
                loading={loading}
                onSwitchToSignUp={switchToSignUp}
              />
            ) : (
              <SignUpForm
                onSubmit={handleSignUp}
                onGoogleSignIn={handleGoogleSignIn}
                loading={loading}
                onSwitchToSignIn={switchToSignIn}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;