import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://oojnsjlwaarxcirliaix.supabase.co';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9vam5zamx3YWFyeGNpcmxpYWl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQxMzc3NzIsImV4cCI6MjA4OTcxMzc3Mn0.ieNqJJg4rSrNuYCKeAF9thZgs6iE5RhVQrjvnBIjZq0';

/** Singleton Supabase client for server components and API routes */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/** Create a new client instance (for browser/client components) */
export function createBrowserClient() {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
