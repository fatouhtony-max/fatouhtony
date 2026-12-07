// تسجيل معلم جديد ببريد وكلمة مرور، بدون أي رسالة بريد (فلا انتظار ولا حدّ رسائل).
// ينشئ الحساب مؤكَّداً، ثم يدخل المتصفح مباشرة بـ signInWithPassword.
// لا يغيّر حساباً موجوداً أبداً: لو البريد مسجّل يرد بأن يستخدم «دخول».
import { createClient } from 'npm:@supabase/supabase-js@2';
import { cors, fail, json, readJson } from '../_shared/http.ts';

const admin = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail('method_not_allowed', 'POST only', 405);

  const b = await readJson(req);
  const email = String(b?.email ?? '').trim().toLowerCase();
  const password = String(b?.password ?? '');
  const fullName = String(b?.full_name ?? '').trim();
  if (!EMAIL.test(email) || email.endsWith('@students.fatouhtony.workers.dev')) return fail('invalid_input', 'اكتب بريداً إلكترونياً صحيحاً.');
  if (fullName.length < 2 || fullName.length > 80) return fail('invalid_input', 'اكتب اسمك (حرفان على الأقل).');
  if (password.length < 8 || password.length > 72) return fail('weak_password', 'كلمة المرور ٨ أحرف على الأقل.');

  const { error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { full_name: fullName },
  });
  if (error) {
    if (/already|exists|registered/i.test(error.message)) {
      return fail('exists', 'هذا البريد مسجّل من قبل. اختر «دخول»، أو «دخول برمز على البريد» إن لم تضع كلمة مرور.', 409);
    }
    if (/password/i.test(error.message)) return fail('weak_password', 'كلمة المرور ضعيفة، اختر أقوى.');
    return fail('create_failed', 'تعذّر إنشاء الحساب.', 500);
  }
  return json({ ok: true });
});
