// ============================================================================
// PAGES/AUTH/AUTHPAGE.JSX
// Authentication Page - REAL Supabase Integration
// ============================================================================

import React, { useState } from 'react';
import SignInForm from './components/SignInForm';
import SignUpForm from './components/SignUpForm';
import { supabase } from '../../config/supabase';

const AuthPage = ({ onAuthSuccess }) => {
  const [activeForm, setActiveForm] = useState('signin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ============================================================================
  // SIGN IN - REAL SUPABASE
  // ============================================================================
  const handleSignIn = async (email, password) => {
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Check if email is verified
      if (data.user && !data.user.email_confirmed_at) {
        await supabase.auth.signOut();
        setError('Please verify your email before signing in. Check your inbox!');
        setLoading(false);
        return;
      }

      onAuthSuccess(data.user);
    } catch (err) {
      console.error('Sign in error:', err);
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // SIGN UP - REAL SUPABASE
  // ============================================================================
  const handleSignUp = async (userData) => {
    setLoading(true);
    setError('');

    try {
      // Create user in Supabase
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            username: userData.username,
            display_name: userData.displayName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;

      // Check if email confirmation is required
      if (data.user && !data.session) {
        alert('Account created! Please check your email to verify your account before signing in.');
        setActiveForm('signin');
        setLoading(false);
        return;
      }

      // If email confirmation is disabled, log them in immediately
      if (data.user && data.session) {
        onAuthSuccess(data.user);
      }
    } catch (err) {
      console.error('Sign up error:', err);
      
      // Handle specific errors
      if (err.message.includes('already registered')) {
        setError('This email is already registered. Please sign in instead.');
      } else if (err.message.includes('Password')) {
        setError('Password must be at least 8 characters');
      } else {
        setError(err.message || 'Failed to create account');
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // GOOGLE SIGN IN
  // ============================================================================
  const handleGoogleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;
    } catch (err) {
      console.error('Google sign in error:', err);
      setError('Google sign in failed. Please try again.');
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