
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function initializeSupabaseClient(): SupabaseClient | null {
  if (supabaseUrl && supabaseAnonKey) {
    return createClient(supabaseUrl, supabaseAnonKey);
  }
  
  console.warn(
    '\nSupabase environment variables are missing. ' +
    'The app will not be able to connect to the database. ' +
    'Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env file.\n'
  );
  return null;
}

// This will be null if the environment variables are not set.
export const supabase: SupabaseClient | null = initializeSupabaseClient();
