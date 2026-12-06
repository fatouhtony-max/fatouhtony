-- =====================================================================
-- Migration 0002: دعم التطبيق
--  - جدول الأقسام (عام للقراءة)
--  - أعمدة الاختبار: الدرس المرتبط، نص القراءة، التصحيح الصارم
--  - درجات عشرية (التوصيل يعطي درجة جزئية كما في المنصة الحالية)
--  - تصحيح مطابق للمنصة الحالية: mcq, tf, fill (+alts), order (+alts), match
--  - دوال الواجهة: tenant_public و my_memberships
-- =====================================================================

-- ---------------------------------------------------------------- الأقسام
create table public.sections (
  id          text primary key,
  title       text not null,
  description text not null default '',
  color       text not null default '#0B1F5C',
  icon        text not null default 'book',
  sort        integer not null default 0
);
alter table public.sections enable row level security;
create policy sections_select on public.sections for select using (true);
create policy sections_write on public.sections for all
  using (public.is_super_admin()) with check (public.is_super_admin());

-- ---------------------------------------------------------------- الاختبارات
alter table public.quizzes
  add column lesson_id uuid references public.lessons (id) on delete set null,
  add column passage   text,
  add column strict_grading boolean not null default false;

-- مفتاح المحتوى المركزي المستورد من المنصة الحالية (لإعادة الاستيراد دون تكرار)
create unique index lessons_central_legacy_uq on public.lessons (legacy_id) where tenant_id is null;
create unique index quizzes_central_legacy_uq on public.quizzes (legacy_id) where tenant_id is null;

alter table public.attempts alter column score type numeric(6, 1);

-- ---------------------------------------------------------------- التطبيع
-- مطابق لدالة norm في المنصة الحالية: حذف التشكيل والتطويل وعلامات الترقيم،
-- وتوحيد الهمزات والألف المقصورة إلا في الاختبار الصارم
drop function if exists public.norm_ar(text);
create or replace function public.norm_ar(s text, strict boolean default false)
returns text language sql immutable as $$
  with a as (
    select btrim(regexp_replace(
             regexp_replace(
               regexp_replace(coalesce(s, ''), '[ً-ٰـ]', '', 'g'),
               '[«»"''.,،؛:!؟?]', ' ', 'g'),
             '\s+', ' ', 'g')) as v
  )
  select case when strict then v else translate(v, 'أإآى', 'اااي') end from a;
$$;

-- ---------------------------------------------------------------- التصحيح
drop function if exists public.submit_attempt(uuid, uuid, jsonb);

create or replace function public.grade_question(q jsonb, ans jsonb, strict boolean)
returns jsonb language plpgsql immutable as $$
declare
  ok    boolean := false;
  pts   numeric := 0;
  right_ text := '';
  v     text;
  k     integer;
  n     integer;
  hits  integer := 0;
  cand  jsonb;
begin
  case q ->> 't'
    when 'mcq' then
      ok := jsonb_typeof(ans) = 'number' and ans::text = (q -> 'a')::text;
      right_ := q -> 'o' ->> ((q ->> 'a')::int);
    when 'tf' then
      ok := jsonb_typeof(ans) = 'boolean' and ans = (q -> 'a');
      right_ := case when (q ->> 'a')::boolean then 'صح' else 'خطأ' end;
    when 'fill' then
      v := public.norm_ar(case when jsonb_typeof(ans) = 'string' then ans #>> '{}' end, strict);
      ok := v <> '' and exists (
        select 1 from jsonb_array_elements(jsonb_build_array(q -> 'a') || coalesce(q -> 'alts', '[]'::jsonb)) c
        where public.norm_ar(c #>> '{}', strict) = v);
      right_ := q ->> 'a';
    when 'order' then
      -- الإجابة: مصفوفة فهارس داخل w بالترتيب الذي اختاره الطالب
      if jsonb_typeof(ans) = 'array' then
        select public.norm_ar(string_agg(q -> 'w' ->> (e #>> '{}')::int, ' ' order by o), false)
          into v
          from jsonb_array_elements(ans) with ordinality as x(e, o)
         where jsonb_typeof(e) = 'number';
        for cand in select value from jsonb_array_elements(jsonb_build_array(q -> 'w') || coalesce(q -> 'alts', '[]'::jsonb)) loop
          if public.norm_ar((select string_agg(w #>> '{}', ' ' order by o) from jsonb_array_elements(cand) with ordinality as y(w, o)), false) = v then
            ok := true;
          end if;
        end loop;
      end if;
      right_ := (select string_agg(w #>> '{}', ' ' order by o) from jsonb_array_elements(q -> 'w') with ordinality as y(w, o));
    when 'match' then
      -- الإجابة: كائن {"0": "...", "1": "..."} أو مصفوفة بنفس ترتيب الأزواج؛ درجة جزئية
      n := jsonb_array_length(q -> 'p');
      for k in 0 .. n - 1 loop
        v := case jsonb_typeof(ans)
               when 'object' then ans ->> k::text
               when 'array' then ans ->> k
             end;
        -- مقارنة النص كما هو أولاً، ثم بعد التطبيع إن بقي منه شيء
        -- (خيارات مثل «ـَ» و«ـُ» تصبح فارغة بعد حذف التشكيل فلا تُقارن بالتطبيع)
        if v is not null and (
             btrim(v) = btrim(q -> 'p' -> k ->> 1)
             or (public.norm_ar(v, false) <> ''
                 and public.norm_ar(v, false) = public.norm_ar(q -> 'p' -> k ->> 1, false))) then
          hits := hits + 1;
        end if;
      end loop;
      pts := case when n > 0 then hits::numeric / n else 0 end;
      ok := n > 0 and hits = n;
      right_ := (select string_agg((p ->> 0) || ' ← ' || btrim(p ->> 1), '، ' order by o)
                   from jsonb_array_elements(q -> 'p') with ordinality as z(p, o));
    else
      null;
  end case;
  if (q ->> 't') <> 'match' then
    pts := case when ok then 1 else 0 end;
  end if;
  return jsonb_build_object('ok', ok, 'pts', pts, 'right', right_);
end;
$$;

create or replace function public.submit_attempt(p_tenant uuid, p_quiz uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  qz     public.quizzes;
  q      jsonb;
  i      integer := 0;
  r      jsonb;
  per    jsonb := '[]'::jsonb;
  score  numeric := 0;
  total  integer;
  att_id uuid;
begin
  if not public.has_role(p_tenant, array['student']::public.member_role[]) then
    raise exception 'not a student of this tenant' using errcode = '42501';
  end if;
  select * into qz from public.quizzes
   where id = p_quiz and (tenant_id is null or tenant_id = p_tenant) and not hidden;
  if not found then
    raise exception 'quiz not found' using errcode = 'P0002';
  end if;
  if jsonb_typeof(p_answers) <> 'array' then
    raise exception 'answers must be an array' using errcode = '22023';
  end if;

  total := jsonb_array_length(qz.questions);
  for q in select value from jsonb_array_elements(qz.questions) loop
    r := public.grade_question(q, coalesce(p_answers -> i, 'null'::jsonb), qz.strict_grading);
    score := score + (r ->> 'pts')::numeric;
    per := per || jsonb_build_array(jsonb_build_object('ok', r -> 'ok', 'right', r -> 'right'));
    i := i + 1;
  end loop;
  score := round(score, 1);

  insert into public.attempts (tenant_id, student_id, quiz_id, answers, score, total)
  values (p_tenant, auth.uid(), p_quiz, p_answers, score, total)
  returning id into att_id;

  if total > 0 and score > 0 then
    insert into public.points_ledger (tenant_id, student_id, amount, reason)
    values (p_tenant, auth.uid(), round(qz.points * score / total)::int, 'quiz:' || p_quiz);
  end if;

  return jsonb_build_object(
    'id', att_id, 'score', score, 'total', total,
    'pct', case when total > 0 then round(score * 100 / total) else 0 end,
    'per', per);
end;
$$;
revoke all on function public.submit_attempt(uuid, uuid, jsonb) from public;
grant execute on function public.submit_attempt(uuid, uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------- دوال الواجهة
-- بيانات الجهة العامة لصفحة الدخول (الاسم والشعار والثيم فقط، للجهات النشطة)
create or replace function public.tenant_public(p_slug text)
returns table (id uuid, slug text, name text, logo_path text, theme text)
language sql stable security definer set search_path = public as $$
  select t.id, t.slug, t.name, t.logo_path, t.theme
  from public.tenants t
  where t.slug = lower(p_slug) and t.status = 'active';
$$;
grant execute on function public.tenant_public(text) to anon, authenticated;

-- جهات المستخدم الحالي وأدواره فيها
create or replace function public.my_memberships()
returns table (tenant_id uuid, slug text, name text, theme text, roles public.member_role[])
language sql stable security definer set search_path = public as $$
  select t.id, t.slug, t.name, t.theme, array_agg(m.role order by m.role)
  from public.memberships m
  join public.tenants t on t.id = m.tenant_id
  where m.user_id = auth.uid() and m.status = 'active' and t.status = 'active'
  group by t.id, t.slug, t.name, t.theme
  order by t.name;
$$;
grant execute on function public.my_memberships() to authenticated;

-- Supabase تمنح anon حق تنفيذ الدوال افتراضياً: نسحبه من دوال المستخدمين المسجّلين
revoke execute on function public.submit_attempt(uuid, uuid, jsonb) from anon;
revoke execute on function public.platform_stats() from anon;
revoke execute on function public.tenant_leaderboard(uuid, integer) from anon;
revoke execute on function public.my_memberships() from public, anon;
