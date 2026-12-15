// lib/supabase.js — the one Supabase client for the website and /admin.
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabase = createClient(SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_KEY);
