// عميل Supabase الوحيد في الواجهة. المفتاح هنا عام، والحماية في قواعد RLS.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { CONFIG } from './config.js';

export const configured = Boolean(CONFIG.url && CONFIG.anonKey);
export const sb = configured
  ? createClient(CONFIG.url, CONFIG.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;

// استدعاء دالة خادم مع رسالة خطأ عربية من الخادم إن وُجدت
export async function callFn(name, body) {
  const { data, error } = await sb.functions.invoke(name, { body });
  if (error) {
    let msg = '';
    try { msg = (await error.context.json()).message; } catch { /* لا شيء */ }
    const e = new Error(msg || error.message);
    e.userMessage = msg;
    throw e;
  }
  return data;
}
