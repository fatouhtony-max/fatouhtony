// حذف عضو من الجهة. مدير الجهة أو المدير العام فقط (تُفرض الصلاحية في remove_member عبر RLS).
// بعد إزالة العضوية: إن كان طالباً مُضافاً بالاسم (بريد داخلي) ولم يَعُد عضواً في أي جهة،
// يُحذف حسابه نهائياً بمفتاح الخدمة، فتُحرَّر بياناته (محاولات، نقاط، كروت) ويخلي مكانه في الباقة.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { cors, fail, json, readJson } from '../_shared/http.ts';

const URL_ = Deno.env.get('SUPABASE_URL');
const STUDENT_DOMAIN = 'students.fatouhtony.workers.dev';
const admin = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail('method_not_allowed', 'POST only', 405);

  const auth = req.headers.get('Authorization') ?? '';
  const caller = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: who } = await caller.auth.getUser();
  if (!who?.user) return fail('unauthorized', 'سجّل الدخول أولاً.', 401);

  const b = await readJson(req);
  const tenantId = b?.tenant_id;
  const userId = b?.user_id;
  if (!tenantId || !userId) return fail('invalid_input', 'بيانات ناقصة.');

  // remove_member تتحقق من الصلاحية (مدير الجهة أو المدير العام) وتحذف داخل الجهة
  const { data, error } = await caller.rpc('remove_member', { p_tenant: tenantId, p_user: userId });
  if (error) {
    if (/only the tenant admin|42501/i.test(error.message)) return fail('forbidden', 'لا تملك صلاحية حذف الأعضاء.', 403);
    if (/not a member|P0002/i.test(error.message)) return fail('not_member', 'هذا العضو ليس في الجهة.', 404);
    if (/yourself/i.test(error.message)) return fail('self', 'لا يمكنك حذف نفسك.', 400);
    return fail('remove_failed', 'تعذّر الحذف.', 500);
  }

  // طالب بالاسم فقط بلا جهات أخرى: احذف الحساب نهائياً (cascade يمسح الملف والمحاولات والكروت)
  if (data && data.remaining === 0 && String(data.email || '').endsWith('@' + STUDENT_DOMAIN)) {
    await admin.auth.admin.deleteUser(userId).catch(() => null);
    return json({ ok: true, deleted_account: true });
  }
  return json({ ok: true, deleted_account: false });
});
