// ============================================================================
// PAGES/AUTH/COMPONENTS/SIGNINFORM.JSX
// Sign In Form Component
// ============================================================================

import React, { useState } from 'react';

const SignInForm = ({ onSubmit, onGoogleSignIn, loading, onSwitchToSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(email, password, rememberMe);
    }
  };

  const handleForgotPassword = () => {
    alert('Password reset feature coming soon!');
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-form-header">
        <h3>Welcome Back!</h3>
        <p>Sign in to continue to your account</p>
      </div>

      <div className="form-field">
        <label htmlFor="email">
          <i className="fas fa-envelope"></i>
          Email Address
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors({ ...errors, email: '' });
          }}
          placeholder="your@email.com"
          disabled={loading}
          className={errors.email ? 'error' : ''}
        />
        {errors.email && (
          <span className="field-error">{errors.email}</span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="password">
          <i className="fas fa-lock"></i>
          Password
        </label>
        <div className="password-input-wrapper">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors({ ...errors, password: '' });
            }}
            placeholder="Enter your password"
            disabled={loading}
            className={errors.password ? 'error' : ''}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex="-1"
          >
            <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
          </button>
        </div>
        {errors.password && (
          <span className="field-error">{errors.password}</span>
        )}
      </div>

      <div className="form-options">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={loading}
          />
          <span>Remember me</span>
        </label>
        <button
          type="button"
          className="forgot-password-btn"
          onClick={handleForgotPassword}
          disabled={loading}
        >
          Forgot Password?
        </button>
      </div>

      <button
        type="submit"
        className="auth-submit-btn"
        disabled={loading}
      >
        {loading ? (
          <>
            <i className="fas fa-spinner fa-spin"></i>
            Signing In...
          </>
        ) : (
          <>
            <i className="fas fa-sign-in-alt"></i>
            Sign In
          </>
        )}
      </button>

      <div className="auth-divider">
        <span>or continue with</span>
      </div>

      <button
        type="button"
        className="google-signin-btn"
        onClick={onGoogleSignIn}
        disabled={loading}
      >
        <i className="fab fa-google"></i>
        Sign in with Google
      </button>

      <div className="auth-switch">
        <p>
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToSignUp}
            disabled={loading}
          >
            Sign Up
          </button>
        </p>
      </div>
    </form>
  );
};

export default SignInForm;