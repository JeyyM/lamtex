import { createClient } from '@supabase/supabase-js';
import { cachedRestFetch } from '@/src/lib/restReadCache';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    /**
     * Permission rows, the branch list, and the signed-in employee can be
     * reused for a few minutes. Every other read goes to the network.
     * `no-store` stays on that network fetch so the browser HTTP cache
     * cannot keep a copy we are unable to drop.
     */
    fetch: cachedRestFetch,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
