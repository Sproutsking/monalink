// ============================================================================
// SERVICES/AUTHSERVICE.JS - COMPLETE & SECURE
// Authentication Service with Email Verification & Security
// ============================================================================

import { supabase } from '../config/supabase';

// ============================================================================
// SIGN UP WITH EMAIL VERIFICATION
// ============================================================================
export const signUp = async (userData) => {
  try {
    // Validate input
    if (!userData.email || !userData.password || !userData.username) {
      throw new Error('Email, password, and username are required');
    }

    // Check password strength
    if (userData.password.length < 8) {
      throw new Error('Password must be at least 8 characters long');
    }

    // Check if username is already taken
    const { data: existingUsername } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', userData.username)
      .single();

    if (existingUsername) {
      throw new Error('Username already taken');
    }

    // Create auth user with email confirmation required
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          username: userData.username,
          display_name: userData.displayName || userData.username,
        }
      }
    });

    if (error) throw error;

    // Check if email confirmation is required
    if (data.user && !data.session) {
      return { 
        success: true, 
        user: data.user,
        requiresEmailConfirmation: true,
        message: 'Please check your email to verify your account'
      };
    }

    return { 
      success: true, 
      user: data.user, 
      session: data.session,
      message: 'Account created successfully'
    };
  } catch (error) {
    console.error('Sign up error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// SIGN IN WITH SECURITY CHECKS
// ============================================================================
export const signIn = async (email, password) => {
  try {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Check if email is verified
    if (data.user && !data.user.email_confirmed_at) {
      await supabase.auth.signOut();
      throw new Error('Please verify your email before signing in');
    }

    // Log successful sign in
    await logSecurityEvent(data.user.id, 'sign_in', 'success');

    return { 
      success: true, 
      user: data.user, 
      session: data.session,
      message: 'Signed in successfully'
    };
  } catch (error) {
    console.error('Sign in error:', error);
    
    // Log failed sign in attempt
    if (email) {
      await logSecurityEvent(null, 'sign_in', 'failed', { email });
    }
    
    return { success: false, error: error.message };
  }
};

// ============================================================================
// SIGN OUT
// ============================================================================
export const signOut = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    // Log sign out
    if (user) {
      await logSecurityEvent(user.id, 'sign_out', 'success');
    }

    return { success: true, message: 'Signed out successfully' };
  } catch (error) {
    console.error('Sign out error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// GET CURRENT USER WITH PROFILE DATA
// ============================================================================
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    
    if (!user) {
      return { success: false, user: null };
    }

    // Fetch complete profile data
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.warn('Profile not found, using basic user data');
      return { 
        success: true, 
        user: {
          id: user.id,
          email: user.email,
          username: user.user_metadata?.username || user.email?.split('@')[0],
          display_name: user.user_metadata?.display_name || user.email?.split('@')[0]
        }
      };
    }

    return { 
      success: true, 
      user: {
        ...user,
        ...profile
      }
    };
  } catch (error) {
    console.error('Get current user error:', error);
    return { success: false, user: null, error: error.message };
  }
};

// ============================================================================
// GET CURRENT SESSION
// ============================================================================
export const getCurrentSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return { success: true, session };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// REFRESH SESSION
// ============================================================================
export const refreshSession = async () => {
  try {
    const { data, error } = await supabase.auth.refreshSession();
    if (error) throw error;
    return { success: true, session: data.session };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// RESEND VERIFICATION EMAIL
// ============================================================================
export const resendVerificationEmail = async (email) => {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });

    if (error) throw error;
    return { success: true, message: 'Verification email sent' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ============================================================================
// PASSWORD RESET REQUEST
// ============================================================================
export const resetPasswordRequest = async (email) => {
  try {
    if (!email) {
      throw new Error('Email is required');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    
    if (error) throw error;

    // Log password reset request
    await logSecurityEvent(null, 'password_reset_request', 'success', { email });

    return { success: true, message: 'Password reset email sent. Please check your inbox.' };
  } catch (error) {
    console.error('Password reset error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPDATE PASSWORD
// ============================================================================
export const updatePassword = async (newPassword) => {
  try {
    if (!newPassword || newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long');
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });
    
    if (error) throw error;

    // Log password change
    if (user) {
      await logSecurityEvent(user.id, 'password_change', 'success');
    }

    return { success: true, message: 'Password updated successfully' };
  } catch (error) {
    console.error('Update password error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// UPDATE EMAIL
// ============================================================================
export const updateEmail = async (newEmail) => {
  try {
    if (!newEmail) {
      throw new Error('Email is required');
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    const { error } = await supabase.auth.updateUser({
      email: newEmail
    });
    
    if (error) throw error;

    // Log email change
    if (user) {
      await logSecurityEvent(user.id, 'email_change', 'success', { new_email: newEmail });
    }

    return { 
      success: true, 
      message: 'Verification email sent to new address. Please confirm to complete the change.' 
    };
  } catch (error) {
    console.error('Update email error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// DELETE ACCOUNT (PERMANENT)
// ============================================================================
export const deleteAccount = async (password) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (!user) {
      throw new Error('No user found');
    }

    // Verify password before deletion
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: password
    });

    if (signInError) {
      throw new Error('Invalid password. Account deletion cancelled.');
    }

    // Log account deletion
    await logSecurityEvent(user.id, 'account_deletion', 'success');

    // Delete profile (cascade will handle related data)
    const { error: deleteError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id);

    if (deleteError) throw deleteError;

    // Sign out
    await supabase.auth.signOut();

    return { success: true, message: 'Account deleted successfully' };
  } catch (error) {
    console.error('Delete account error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================================================
// CHECK SESSION VALIDITY
// ============================================================================
export const checkSessionValidity = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) throw error;
    
    if (!session) {
      return { valid: false, message: 'No active session' };
    }

    // Check if session is expired
    const expiresAt = new Date(session.expires_at * 1000);
    const now = new Date();

    if (expiresAt < now) {
      return { valid: false, message: 'Session expired' };
    }

    return { valid: true, session };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// ============================================================================
// SECURITY EVENT LOGGING (Helper Function)
// ============================================================================
const logSecurityEvent = async (userId, eventType, status, metadata = {}) => {
  try {
    // This would log to a security_events table if you create one
    // For now, just console log in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Security Event:', {
        userId,
        eventType,
        status,
        metadata,
        timestamp: new Date().toISOString()
      });
    }

    // In production, you'd insert into a security_events table:
    /*
    await supabase.from('security_events').insert({
      user_id: userId,
      event_type: eventType,
      status: status,
      metadata: metadata,
      ip_address: await getUserIP(),
      user_agent: navigator.userAgent,
      created_at: new Date().toISOString()
    });
    */
  } catch (error) {
    console.error('Failed to log security event:', error);
  }
};

// ============================================================================
// AUTH STATE CHANGE LISTENER
// ============================================================================
export const onAuthStateChange = (callback) => {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
};


// ============================================================================
// 5. UPDATE YOUR authService.js - ADD LOGOUT FUNCTION
// ============================================================================

// Add this to your authService.js
export const logout = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true, message: 'Logged out successfully' };
  } catch (error) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
};
