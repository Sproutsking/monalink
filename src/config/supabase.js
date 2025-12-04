// ============================================================================
// SUPABASE CONFIGURATION
// ============================================================================

import { createClient } from '@supabase/supabase-js';

// 🔑 SUPABASE CONFIG (CORRECTLY INSERTED)
const supabaseUrl = 'https://aythscpmvsdegkjelept.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5dGhzY3BtdnNkZWdramVsZXB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1MzcxMjksImV4cCI6MjA4MDExMzEyOX0.0OHHGPdHLDJ0unNZGY_bidKxFHRf1ZEv2_S87YCNA0A';


// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper function to get current user
export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

// Helper function to get user profile
export const getUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  if (error) throw error;
  return data;
};