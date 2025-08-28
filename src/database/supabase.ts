import { createClient } from '@supabase/supabase-js';
import dotenv from "dotenv";
dotenv.config();

const supabaseConfig = {
  url: process.env.SUPABASE_URL ?? '',
  anonKey: process.env.SUPABASE_ANON_KEY ?? '',
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
};

// Add debugging to check config
console.log('Supabase Config:', {
  url: supabaseConfig.url,
  hasAnonKey: !!supabaseConfig.anonKey,
  hasServiceRoleKey: !!supabaseConfig.serviceRoleKey,
});

let supabaseInstance;

try {
  // Use service role key for server-side operations with full access
  supabaseInstance = createClient(
    supabaseConfig.url,
    supabaseConfig.serviceRoleKey || supabaseConfig.anonKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  );
  console.log('Supabase initialized successfully');
} catch (error) {
  console.error('Supabase initialization failed:', error);
  throw error;
}

export const supabase = supabaseInstance;