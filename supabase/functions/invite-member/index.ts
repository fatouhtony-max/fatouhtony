// إضافة عضو لجهة (طالب، معلم، مشرف، مدير جهة، ولي أمر) بالاسم والبريد فقط.
// - يتحقق من هوية المستدعي بجلسته، وصلاحيته تُفرض بقواعد RLS نفسها:
//   إضافة العضوية تتم بجلسة المستدعي، فلا يستطيع أحد تجاوز صلاحياته.
// - مفتاح الخدمة يُستخدم فقط لإنشاء حساب الدخول إن لم يكن موجوداً.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { cors, fail, json, readJson } from '../_shared/http.ts';

const URL_ = Deno.env.get('SUPABASE_URL');
const admin = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const ROLES = ['tenant_admin', 'supervisor', 'teacher', 'student', 'guardian'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// نطاق البريد الداخلي للطلاب المضافين بالاسم فقط (لا تُرسل إليه رسائل أبداً)
const STUDENT_DOMAIN = 'students.fatouhtony.workers.dev';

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
  let email = String(b?.email ?? '').trim().toLowerCase();
  const fullName = String(b?.full_name ?? '').trim();
  const role = String(b?.role ?? '');
  const studentId = b?.student_id ?? null; // لولي الأمر: الطالب المرتبط به
  // الطالب يُضاف بالاسم فقط: بريد داخلي لا يُرسل إليه شيء، ويدخل بالكود التعريفي
  const noEmail = role === 'student' && !email;
  if (noEmail) email = `s-${crypto.randomUUID().slice(0, 12)}@${STUDENT_DOMAIN}`;
  if (!tenantId || !EMAIL.test(email) || fullName.length < 2 || !ROLES.includes(role)) {
    return fail('invalid_input', 'اكتب الاسم والبريد الإلكتروني الصحيح والدور.');
  }

  // فحص مبدئي للصلاحية قبل إنشاء أي حساب (الحماية النهائية في RLS)
  const allowed = await caller.rpc('has_role', {
    t: tenantId,
    roles: role === 'student' ? ['tenant_admin', 'teacher'] : ['tenant_admin'],
  });
  const superAdmin = await caller.rpc('is_super_admin');
  if (!allowed.data && !superAdmin.data) return fail('forbidden', 'ليست لديك صلاحية إضافة هذا الدور.', 403);

  // حد عدد الطلاب في باقة الجهة
  if (role === 'student') {
    const { data: t } = await admin.from('tenants').select('max_students').eq('id', tenantId).single();
    const { count } = await admin.from('memberships').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId).eq('role', 'student').eq('status', 'active');
    if (t && count !== null && count >= t.max_students) {
      return fail('plan_limit', 'وصلت الجهة للحد الأقصى من الطلاب في باقتها.', 409);
    }
  }

  // إيجاد الحساب أو إنشاؤه
  let userId;
  const { data: existing } = noEmail ? { data: null } : await admin.from('profiles').select('id, full_name').eq('email', email).maybeSingle();
  if (existing) {
    userId = existing.id;
    if (!existing.full_name) await admin.from('profiles').update({ full_name: fullName }).eq('id', userId);
  } else {
    const { data: created, error } = await admin.auth.admin.createUser({
      email, email_confirm: true, user_metadata: { full_name: fullName },
    });
    if (error || !created?.user) return fail('create_failed', 'تعذّر إنشاء الحساب.', 500);
    userId = created.user.id;
  }

  // العضوية بجلسة المستدعي: RLS وسجل العمليات يعملان كالمعتاد
  // (insert وليس upsert: المعلم يملك صلاحية الإضافة فقط، والعضو الموجود مسبقاً لا يُعدّ خطأ)
  const { error: merr } = await caller.from('memberships')
    .insert({ tenant_id: tenantId, user_id: userId, role, status: 'active' });
  if (merr && merr.code !== '23505') return fail('forbidden', 'ليست لديك صلاحية إضافة هذا الدور.', 403);

  if (role === 'guardian' && studentId) {
    const { error: gerr } = await caller.from('guardians')
      .insert({ tenant_id: tenantId, guardian_id: userId, student_id: studentId });
    if (gerr && gerr.code !== '23505') return fail('guardian_link_failed', 'أُضيف ولي الأمر لكن تعذّر ربطه بالطالب.', 207);
  }

  return json({ user_id: userId, role, existed: merr?.code === '23505' });
});
