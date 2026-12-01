import { createClient } from "@supabase/supabase-js";

// These are public browser credentials, not server secrets.
// RLS on public.nova_contact_messages limits anonymous visitors to INSERT only.
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL?.trim() ||
  "https://nnodsqnqsqrmzcycrmpr.supabase.co";
const publishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  "sb_publishable_5mpySLijuYl4HS5RMx14Wg_FfV_9ggN";

export const isSupabaseConfigured = Boolean(supabaseUrl && publishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    })
  : null;
