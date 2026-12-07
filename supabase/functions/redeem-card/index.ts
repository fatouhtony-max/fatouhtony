// الدخول بكرت الباركود أو بالكود التعريفي: يستقبل الرمز الخام من الرابط، ويطابق بصمته مع login_cards،
// ثم يصدر رابط دخول لمرة واحدة يستخدمه المتصفح عبر verifyOtp({ type: 'magiclink', token_hash }).
// الرمز الخام لا يُخزَّن في القاعدة أبداً.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { cors, fail, json, readJson, sha256Hex } from '../_shared/http.ts';

const admin = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail('method_not_allowed', 'POST only', 405);

  const body = await readJson(req);
  // نوعان: رمز الباركود (32 خانة hex) أو الكود التعريفي الذي يكتبه الطالب (10 خانات، مثل K7M2Q-9TXAB)
  const raw = body && typeof body.token === 'string' ? body.token.trim() : '';
  const code = raw.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  const token = /^[A-Z0-9]{10}$/.test(code) && !/^[a-f0-9]{32}$/i.test(raw) ? code : raw.toLowerCase();
  // رسالة واحدة لكل حالات الرفض حتى لا يُعرف أي جزء كان خاطئاً
  const invalid = () => fail('invalid_card', 'هذا الكرت غير صالح أو أُلغي. اطلب كرتاً جديداً من الأستاذ.', 404);
  if (!/^[a-f0-9]{32}$/.test(token) && !/^[A-Z0-9]{10}$/.test(token)) return invalid();

  const hash = await sha256Hex(token);
  const { data: card, error } = await admin
    .from('login_cards')
    .select('student_id, tenant_id, tenants!inner(slug, status)')
    .eq('token_hash', hash)
    .is('revoked_at', null)
    .maybeSingle();
  if (error) return fail('server_error', 'تعذّر التحقق من الكرت.', 500);
  if (!card || card.tenants.status !== 'active') return invalid();

  const { data: member } = await admin
    .from('memberships')
    .select('id')
    .eq('tenant_id', card.tenant_id)
    .eq('user_id', card.student_id)
    .eq('role', 'student')
    .eq('status', 'active')
    .maybeSingle();
  if (!member) return invalid();

  const { data: u, error: uerr } = await admin.auth.admin.getUserById(card.student_id);
  if (uerr || !u?.user?.email) return invalid();

  const { data: link, error: lerr } = await admin.auth.admin.generateLink({ type: 'magiclink', email: u.user.email });
  if (lerr || !link?.properties?.hashed_token) return fail('server_error', 'تعذّر إنشاء جلسة الدخول.', 500);

  return json({ token_hash: link.properties.hashed_token, slug: card.tenants.slug });
});
