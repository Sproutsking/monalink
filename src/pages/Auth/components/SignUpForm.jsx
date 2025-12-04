// ============================================================================
// PAGES/AUTH/COMPONENTS/SIGNUPFORM.JSX
// Sign Up Form Component
// ============================================================================

import React, { useState } from 'react';

const SignUpForm = ({ onSubmit, onGoogleSignIn, loading, onSwitchToSignIn }) => {
  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    // Clear error for this field when user types
    setErrors({ ...errors, [field]: '' });
  };

  const validateForm = () => {
    const newErrors = {};

    // Display Name validation
    if (!formData.displayName.trim()) {
      newErrors.displayName = 'Display name is required';
    } else if (formData.displayName.length < 2) {
      newErrors.displayName = 'Display name must be at least 2 characters';
    }

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (!/^[a-z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username can only contain lowercase letters, numbers, and underscores';
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }

    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Terms agreement
    if (!agreedToTerms) {
      newErrors.terms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit({
        displayName: formData.displayName.trim(),
        username: formData.username.toLowerCase().trim(),
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
      });
    }
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return { strength: 0, label: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength, label: 'Weak', color: '#ff4444' };
    if (strength <= 3) return { strength, label: 'Medium', color: '#ffaa00' };
    return { strength, label: 'Strong', color: '#00ff88' };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-form-header">
        <h3>Create Account</h3>
        <p>Join our community today</p>
      </div>

      {/* Display Name Field */}
      <div className="form-field">
        <label htmlFor="displayName">
          <i className="fas fa-user"></i>
          Display Name
        </label>
        <input
          id="displayName"
          type="text"
          value={formData.displayName}
          onChange={(e) => handleInputChange('displayName', e.target.value)}
          placeholder="John Doe"
          disabled={loading}
          className={errors.displayName ? 'error' : ''}
          maxLength="50"
        />
        {errors.displayName && (
          <span className="field-error">{errors.displayName}</span>
        )}
      </div>

      {/* Username Field */}
      <div className="form-field">
        <label htmlFor="username">
          <i className="fas fa-at"></i>
          Username
        </label>
        <input
          id="username"
          type="text"
          value={formData.username}
          onChange={(e) => handleInputChange('username', e.target.value.toLowerCase())}
          placeholder="johndoe"
          disabled={loading}
          className={errors.username ? 'error' : ''}
          maxLength="30"
        />
        {errors.username && (
          <span className="field-error">{errors.username}</span>
        )}
        <span className="field-hint">
          Lowercase letters, numbers, and underscores only
        </span>
      </div>

      {/* Email Field */}
      <div className="form-field">
        <label htmlFor="email">
          <i className="fas fa-envelope"></i>
          Email Address
        </label>
        <input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          placeholder="your@email.com"
          disabled={loading}
          className={errors.email ? 'error' : ''}
        />
        {errors.email && (
          <span className="field-error">{errors.email}</span>
        )}
      </div>

      {/* Password Field */}
      <div className="form-field">
        <label htmlFor="password">
          <i className="fas fa-lock"></i>
          Password
        </label>
        <div className="password-input-wrapper">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            placeholder="Create a strong password"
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
        {/* Password Strength Indicator */}
        {formData.password && !errors.password && (
          <div className="password-strength">
            <div className="strength-bar">
              <div
                className="strength-fill"
                style={{
                  width: `${(passwordStrength.strength / 5) * 100}%`,
                  backgroundColor: passwordStrength.color,
                }}
              ></div>
            </div>
            <span style={{ color: passwordStrength.color }}>
              {passwordStrength.label}
            </span>
          </div>
        )}
      </div>

      {/* Confirm Password Field */}
      <div className="form-field">
        <label htmlFor="confirmPassword">
          <i className="fas fa-lock"></i>
          Confirm Password
        </label>
        <div className="password-input-wrapper">
          <input
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
            placeholder="Re-enter your password"
            disabled={loading}
            className={errors.confirmPassword ? 'error' : ''}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            tabIndex="-1"
          >
            <i className={`fas fa-eye${showConfirmPassword ? '-slash' : ''}`}></i>
          </button>
        </div>
        {errors.confirmPassword && (
          <span className="field-error">{errors.confirmPassword}</span>
        )}
      </div>

      {/* Terms Agreement */}
      <div className="form-field">
        <label className="checkbox-label full-width">
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => {
              setAgreedToTerms(e.target.checked);
              setErrors({ ...errors, terms: '' });
            }}
            disabled={loading}
          />
          <span>
            I agree to the{' '}
            <a href="#" onClick={(e) => e.preventDefault()}>
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" onClick={(e) => e.preventDefault()}>
              Privacy Policy
            </a>
          </span>
        </label>
        {errors.terms && (
          <span className="field-error">{errors.terms}</span>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="auth-submit-btn"
        disabled={loading}
      >
        {loading ? (
          <>
            <i className="fas fa-spinner fa-spin"></i>
            Creating Account...
          </>
        ) : (
          <>
            <i className="fas fa-user-plus"></i>
            Create Account
          </>
        )}
      </button>

      {/* Divider */}
      <div className="auth-divider">
        <span>or continue with</span>
      </div>

      {/* Social Sign Up */}
      <button
        type="button"
        className="google-signin-btn"
        onClick={onGoogleSignIn}
        disabled={loading}
      >
        <i className="fab fa-google"></i>
        Sign up with Google
      </button>

      {/* Switch to Sign In */}
      <div className="auth-switch">
        <p>
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToSignIn}
            disabled={loading}
          >
            Sign In
          </button>
        </p>
      </div>
    </form>
  );
};

export default SignUpForm;