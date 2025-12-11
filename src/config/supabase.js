import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://aythscpmvsdegkjelept.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5dGhzY3BtdnNkZWdramVsZXB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1MzcxMjksImV4cCI6MjA4MDExMzEyOX0.0OHHGPdHLDJ0unNZGY_bidKxFHRf1ZEv2_S87YCNA0A';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;