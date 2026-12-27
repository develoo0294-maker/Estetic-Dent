import "server-only";
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const make = (key?: string) => url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
export const publicClient = () => make(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const adminClient = () => make(process.env.SUPABASE_SERVICE_ROLE_KEY);
