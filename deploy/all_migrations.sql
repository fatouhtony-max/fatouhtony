-- منصة الامتياز: كل ترحيلات قاعدة البيانات بالترتيب (0001 → 0004)
-- الصقه كاملاً في Supabase → SQL Editor → Run مرة واحدة فقط على مشروع فارغ
begin;

-- ===== supabase/migrations/0001_init.sql =====
-- =====================================================================
-- منصة الامتياز — المخطط الأساسي متعدد الجهات (Multi-Tenant)
-- Migration 0001: الجداول، دوال الصلاحيات، قواعد العزل (RLS)، سجل العمليات،
-- تصحيح الاختبارات في الخادم، وسياسات تخزين الملفات.
--
-- مبدأ العزل: كل صف خاص بجهة يحمل tenant_id، وقاعدة البيانات نفسها
-- ترفض قراءة أو كتابة أي صف لا ينتمي لجهات المستخدم، حتى لو أخطأ التطبيق.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- الأنواع
-- ---------------------------------------------------------------------
create type public.member_role as enum
  ('tenant_admin', 'supervisor', 'teacher', 'student', 'guardian');

-- ---------------------------------------------------------------------
-- الجهات والمستخدمون
-- ---------------------------------------------------------------------
create table public.tenants (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  name        text not null check (length(name) between 2 and 120),
  logo_path   text,
  theme       text not null default 'royal',
  status      text not null default 'active' check (status in ('active', 'suspended')),
  plan        text not null default 'free',
  max_students integer not null default 200 check (max_students > 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  full_name      text not null default '',
  email          text,
  is_super_admin boolean not null default false,
  created_at     timestamptz not null default now()
);

create table public.memberships (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  role       public.member_role not null,
  status     text not null default 'active' check (status in ('active', 'disabled')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id, role)
);
create index memberships_user_idx on public.memberships (user_id);
create index memberships_tenant_role_idx on public.memberships (tenant_id, role);

-- ---------------------------------------------------------------------
-- دوال الصلاحيات (security definer حتى لا تدخل في حلقة مع RLS)
-- ---------------------------------------------------------------------
create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select p.is_super_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- هل المستخدم الحالي يملك أحد هذه الأدوار في جهة نشطة؟
create or replace function public.has_role(t uuid, roles public.member_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.memberships m
    join public.tenants tn on tn.id = m.tenant_id
    where m.tenant_id = t
      and m.user_id = auth.uid()
      and m.status = 'active'
      and tn.status = 'active'
      and m.role = any (roles)
  );
$$;

create or replace function public.is_member(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(t, enum_range(null::public.member_role));
$$;

create or replace function public.is_staff(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(t, array['tenant_admin', 'supervisor', 'teacher']::public.member_role[]);
$$;

create or replace function public.can_teach(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(t, array['tenant_admin', 'teacher']::public.member_role[]);
$$;

-- ---------------------------------------------------------------------
-- الفصول وأولياء الأمور
-- ---------------------------------------------------------------------
create table public.classes (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  name       text not null,
  teacher_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index classes_tenant_idx on public.classes (tenant_id);

create table public.class_members (
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  primary key (class_id, student_id)
);
create index class_members_student_idx on public.class_members (student_id);

create table public.guardians (
  tenant_id   uuid not null references public.tenants (id) on delete cascade,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  primary key (tenant_id, guardian_id, student_id)
);
create index guardians_student_idx on public.guardians (student_id);

-- هل المستخدم الحالي هو الطالب نفسه، أو كادر جهته، أو وليّ أمره؟
create or replace function public.can_see_student(t uuid, student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() = student
      or public.is_super_admin()
      or public.is_staff(t)
      or exists (
        select 1 from public.guardians g
        where g.tenant_id = t and g.guardian_id = auth.uid() and g.student_id = student
      );
$$;

-- هل يشترك المستخدم الحالي في جهة مع مستخدم آخر؟ (لعرض الأسماء فقط)
create or replace function public.shares_tenant(other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.memberships a
    join public.memberships b on b.tenant_id = a.tenant_id
    where a.user_id = auth.uid() and a.status = 'active'
      and b.user_id = other
  );
$$;

-- ---------------------------------------------------------------------
-- المحتوى: الدروس والاختبارات (tenant_id فارغ = محتوى مركزي للجميع)
-- ---------------------------------------------------------------------
create table public.lessons (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid references public.tenants (id) on delete cascade,
  legacy_id  text,
  section    text not null,
  title      text not null,
  body       text not null default '',
  content    jsonb not null default '{}'::jsonb,
  hidden     boolean not null default false,
  sort       integer not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_tenant_idx on public.lessons (tenant_id, section, sort);

create table public.quizzes (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid references public.tenants (id) on delete cascade,
  legacy_id  text,
  section    text not null,
  title      text not null,
  questions  jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  points     integer not null default 10 check (points >= 0),
  hidden     boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index quizzes_tenant_idx on public.quizzes (tenant_id, section);

-- ---------------------------------------------------------------------
-- نشاط الطالب
-- ---------------------------------------------------------------------
create table public.attempts (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  quiz_id    uuid not null references public.quizzes (id) on delete cascade,
  answers    jsonb not null default '[]'::jsonb,
  score      integer not null,
  total      integer not null,
  created_at timestamptz not null default now()
);
create index attempts_student_idx on public.attempts (tenant_id, student_id, created_at desc);

create table public.assignments (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  class_id   uuid references public.classes (id) on delete cascade,
  title      text not null,
  body       text not null default '',
  due_on     date,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index assignments_tenant_idx on public.assignments (tenant_id, due_on);

create table public.submissions (
  id            uuid primary key default gen_random_uuid(),
  tenant_id     uuid not null references public.tenants (id) on delete cascade,
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id    uuid not null references public.profiles (id) on delete cascade,
  body          text not null default '',
  file_path     text,
  grade         numeric(5, 2),
  feedback      text,
  submitted_at  timestamptz not null default now(),
  graded_at     timestamptz,
  unique (assignment_id, student_id)
);
create index submissions_student_idx on public.submissions (tenant_id, student_id);

create table public.progress (
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id  uuid not null references public.lessons (id) on delete cascade,
  done       boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

-- النقاط سجلّ إضافة فقط: لا يكتب فيه الطالب أبداً
create table public.points_ledger (
  id         bigint generated always as identity primary key,
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  amount     integer not null,
  reason     text not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index points_student_idx on public.points_ledger (tenant_id, student_id);

create table public.hifz_records (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  surah      smallint not null check (surah between 1 and 114),
  from_ayah  smallint not null check (from_ayah >= 1),
  to_ayah    smallint not null check (to_ayah >= from_ayah),
  grade      text,
  note       text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index hifz_student_idx on public.hifz_records (tenant_id, student_id);

-- ---------------------------------------------------------------------
-- التواصل
-- ---------------------------------------------------------------------
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  class_id   uuid references public.classes (id) on delete cascade,
  title      text not null,
  body       text not null default '',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index announcements_tenant_idx on public.announcements (tenant_id, created_at desc);

create table public.messages (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  sender_id    uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  body         text not null check (length(body) between 1 and 4000),
  read_at      timestamptz,
  created_at   timestamptz not null default now()
);
create index messages_recipient_idx on public.messages (recipient_id, created_at desc);

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  kind       text not null,
  title      text not null,
  body       text not null default '',
  link       text,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- السبورة والبث
-- ---------------------------------------------------------------------
create table public.boards (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  class_id   uuid references public.classes (id) on delete cascade,
  lesson_id  uuid references public.lessons (id) on delete set null,
  title      text not null default '',
  strokes    jsonb not null default '[]'::jsonb,
  created_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.live_sessions (
  id             uuid primary key default gen_random_uuid(),
  tenant_id      uuid not null references public.tenants (id) on delete cascade,
  class_id       uuid references public.classes (id) on delete cascade,
  target_student uuid references public.profiles (id) on delete cascade,
  state          jsonb not null default '{}'::jsonb,
  active         boolean not null default true,
  started_by     uuid references public.profiles (id) on delete set null,
  updated_at     timestamptz not null default now()
);
create index live_tenant_idx on public.live_sessions (tenant_id) where active;

-- ---------------------------------------------------------------------
-- كروت الدخول بالباركود (يُخزَّن بصمة الرمز فقط، والخام يظهر مرة واحدة عند الإنشاء)
-- ---------------------------------------------------------------------
create table public.login_cards (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  token_hash text not null unique,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index login_cards_student_idx on public.login_cards (student_id) where revoked_at is null;

-- ---------------------------------------------------------------------
-- الملفات، سجل العمليات، مفاتيح API
-- ---------------------------------------------------------------------
create table public.files (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  path       text not null unique,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  mime       text,
  owner_id   uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index files_tenant_idx on public.files (tenant_id);

create table public.audit_log (
  id         bigint generated always as identity primary key,
  tenant_id  uuid,
  actor_id   uuid,
  action     text not null,
  table_name text not null,
  record_id  text,
  before     jsonb,
  after      jsonb,
  at         timestamptz not null default now()
);
create index audit_tenant_idx on public.audit_log (tenant_id, at desc);

create table public.api_keys (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  name         text not null,
  key_prefix   text not null,
  key_hash     text not null unique,
  scopes       text[] not null default array['read'],
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at   timestamptz
);

-- =====================================================================
-- المشغّلات (Triggers)
-- =====================================================================

-- إنشاء ملف شخصي تلقائياً لكل حساب جديد
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- تحديث updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger tenants_touch before update on public.tenants
  for each row execute function public.touch_updated_at();
create trigger lessons_touch before update on public.lessons
  for each row execute function public.touch_updated_at();
create trigger quizzes_touch before update on public.quizzes
  for each row execute function public.touch_updated_at();
create trigger boards_touch before update on public.boards
  for each row execute function public.touch_updated_at();
create trigger live_touch before update on public.live_sessions
  for each row execute function public.touch_updated_at();

-- حماية الحقول الحساسة من التعديل المباشر
create or replace function public.guard_profile()
returns trigger language plpgsql as $$
begin
  -- auth.uid() فارغ = سياق الخادم (محرر SQL أو مفتاح الخدمة)، و RLS يمنع الزوار أصلاً
  if auth.uid() is not null and not public.is_super_admin() then
    new.is_super_admin := old.is_super_admin;
    new.id := old.id;
  end if;
  return new;
end;
$$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile();

create or replace function public.guard_tenant()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_super_admin() then
    new.status := old.status;
    new.plan := old.plan;
    new.max_students := old.max_students;
    new.slug := old.slug;
  end if;
  return new;
end;
$$;
create trigger tenants_guard before update on public.tenants
  for each row execute function public.guard_tenant();

-- الطالب لا يغيّر درجة واجبه ولا ملاحظة المعلم، ولا يعدّل بعد التصحيح
create or replace function public.guard_submission()
returns trigger language plpgsql as $$
begin
  if auth.uid() is null or public.can_teach(new.tenant_id) or public.is_super_admin() then
    if new.grade is distinct from old.grade then
      new.graded_at := now();
    end if;
    return new;
  end if;
  if old.grade is not null then
    raise exception 'submission already graded';
  end if;
  new.grade := old.grade;
  new.feedback := old.feedback;
  new.graded_at := old.graded_at;
  new.student_id := old.student_id;
  new.assignment_id := old.assignment_id;
  new.tenant_id := old.tenant_id;
  new.submitted_at := now();
  return new;
end;
$$;
create trigger submissions_guard before update on public.submissions
  for each row execute function public.guard_submission();

-- الرسالة: المستقبل يغيّر read_at فقط
create or replace function public.guard_message()
returns trigger language plpgsql as $$
begin
  if auth.uid() = old.recipient_id and auth.uid() <> old.sender_id then
    new.body := old.body;
    new.sender_id := old.sender_id;
    new.recipient_id := old.recipient_id;
    new.tenant_id := old.tenant_id;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;
create trigger messages_guard before update on public.messages
  for each row execute function public.guard_message();

-- سجل العمليات: يُكتب تلقائياً، ولا يُعدَّل ولا يُحذف
create or replace function public.audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rec jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into public.audit_log (tenant_id, actor_id, action, table_name, record_id, before, after)
  values (
    case when tg_table_name = 'tenants' then (rec ->> 'id')::uuid else (rec ->> 'tenant_id')::uuid end,
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    coalesce(rec ->> 'id', rec ->> 'student_id'),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'tenants', 'memberships', 'classes', 'class_members', 'guardians', 'lessons', 'quizzes',
    'assignments', 'submissions', 'points_ledger', 'hifz_records', 'announcements',
    'login_cards', 'api_keys', 'files'
  ] loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I
         for each row execute function public.audit()', t || '_audit', t);
  end loop;
end $$;

-- =====================================================================
-- تصحيح الاختبار في الخادم + منح النقاط (الطالب لا يرسل درجته)
-- أنواع الأسئلة كما في المنصة الحالية:
--   mcq: {"t":"mcq","a":<index>}  tf: {"t":"tf","a":true|false}
--   fill: {"t":"fill","a":"<text>"} match: {"t":"match","p":[[left,right],...]}
-- إجابة match = مصفوفة العناصر اليمنى بترتيب العناصر اليسرى.
-- =====================================================================
create or replace function public.norm_ar(s text)
returns text language sql immutable as $$
  select regexp_replace(
           translate(btrim(coalesce(s, '')), 'أإآىة', 'اااىه'),
           '[ً-ْـ\s]+', '', 'g');
$$;

create or replace function public.submit_attempt(p_tenant uuid, p_quiz uuid, p_answers jsonb)
returns public.attempts language plpgsql security definer set search_path = public as $$
declare
  qz      public.quizzes;
  q       jsonb;
  ans     jsonb;
  i       integer := 0;
  correct integer := 0;
  total   integer;
  result  public.attempts;
  expected jsonb;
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
    ans := p_answers -> i;
    if ans is not null and ans <> 'null'::jsonb then
      case q ->> 't'
        when 'mcq' then
          if jsonb_typeof(ans) = 'number' and ans::text = (q -> 'a')::text then correct := correct + 1; end if;
        when 'tf' then
          if jsonb_typeof(ans) = 'boolean' and ans = (q -> 'a') then correct := correct + 1; end if;
        when 'fill' then
          if public.norm_ar(ans #>> '{}') = public.norm_ar(q ->> 'a') then correct := correct + 1; end if;
        when 'match' then
          select coalesce(jsonb_agg(p -> 1 order by o), '[]'::jsonb) into expected
            from jsonb_array_elements(q -> 'p') with ordinality as x(p, o);
          if ans = expected then correct := correct + 1; end if;
        else null;
      end case;
    end if;
    i := i + 1;
  end loop;

  insert into public.attempts (tenant_id, student_id, quiz_id, answers, score, total)
  values (p_tenant, auth.uid(), p_quiz, p_answers, correct, total)
  returning * into result;

  if total > 0 and correct > 0 then
    insert into public.points_ledger (tenant_id, student_id, amount, reason)
    values (p_tenant, auth.uid(), round(qz.points * correct::numeric / total)::int, 'quiz:' || p_quiz);
  end if;
  return result;
end;
$$;

-- لوحة الشرف: الاسم ومجموع النقاط فقط، لأعضاء الجهة
create or replace function public.tenant_leaderboard(p_tenant uuid, p_limit integer default 20)
returns table (student_id uuid, full_name text, points bigint)
language sql stable security definer set search_path = public as $$
  select pl.student_id, pr.full_name, sum(pl.amount)::bigint as points
  from public.points_ledger pl
  join public.profiles pr on pr.id = pl.student_id
  where pl.tenant_id = p_tenant and (public.is_member(p_tenant) or public.is_super_admin())
  group by pl.student_id, pr.full_name
  order by points desc
  limit least(greatest(p_limit, 1), 100);
$$;

-- إحصاءات لوحة المدير العام
create or replace function public.platform_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_super_admin() then
    raise exception 'super admin only' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'tenants_total',     (select count(*) from public.tenants),
    'tenants_active',    (select count(*) from public.tenants where status = 'active'),
    'tenants_suspended', (select count(*) from public.tenants where status = 'suspended'),
    'users_total',       (select count(*) from public.profiles),
    'students_total',    (select count(distinct user_id) from public.memberships where role = 'student'),
    'storage_bytes',     (select coalesce(sum(size_bytes), 0) from public.files),
    'db_bytes',          pg_database_size(current_database())
  );
end;
$$;

-- =====================================================================
-- قواعد العزل (Row-Level Security)
-- =====================================================================
alter table public.tenants        enable row level security;
alter table public.profiles       enable row level security;
alter table public.memberships    enable row level security;
alter table public.classes        enable row level security;
alter table public.class_members  enable row level security;
alter table public.guardians      enable row level security;
alter table public.lessons        enable row level security;
alter table public.quizzes        enable row level security;
alter table public.attempts       enable row level security;
alter table public.assignments    enable row level security;
alter table public.submissions    enable row level security;
alter table public.progress       enable row level security;
alter table public.points_ledger  enable row level security;
alter table public.hifz_records   enable row level security;
alter table public.announcements  enable row level security;
alter table public.messages       enable row level security;
alter table public.notifications  enable row level security;
alter table public.boards         enable row level security;
alter table public.live_sessions  enable row level security;
alter table public.login_cards    enable row level security;
alter table public.files          enable row level security;
alter table public.audit_log      enable row level security;
alter table public.api_keys       enable row level security;

-- الجهات
create policy tenants_select on public.tenants for select
  using (public.is_super_admin() or public.is_member(id));
create policy tenants_insert on public.tenants for insert
  with check (public.is_super_admin());
create policy tenants_update on public.tenants for update
  using (public.is_super_admin() or public.has_role(id, array['tenant_admin']::public.member_role[]));
create policy tenants_delete on public.tenants for delete
  using (public.is_super_admin());

-- الملفات الشخصية
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_super_admin() or public.shares_tenant(id));
create policy profiles_update on public.profiles for update
  using (id = auth.uid() or public.is_super_admin());

-- العضويات: مدير الجهة يدير الكل، والمعلم يضيف طلاباً فقط
create policy memberships_select on public.memberships for select
  using (user_id = auth.uid() or public.is_super_admin() or public.is_staff(tenant_id));
create policy memberships_insert on public.memberships for insert
  with check (
    public.is_super_admin()
    or public.has_role(tenant_id, array['tenant_admin']::public.member_role[])
    or (role = 'student' and public.has_role(tenant_id, array['teacher']::public.member_role[]))
  );
create policy memberships_update on public.memberships for update
  using (public.is_super_admin() or public.has_role(tenant_id, array['tenant_admin']::public.member_role[]));
create policy memberships_delete on public.memberships for delete
  using (public.is_super_admin() or public.has_role(tenant_id, array['tenant_admin']::public.member_role[]));

-- الفصول
create policy classes_select on public.classes for select
  using (public.is_super_admin() or public.is_member(tenant_id));
create policy classes_write on public.classes for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

create policy class_members_select on public.class_members for select
  using (public.is_super_admin() or public.is_staff(tenant_id) or student_id = auth.uid());
create policy class_members_write on public.class_members for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

create policy guardians_select on public.guardians for select
  using (public.is_super_admin() or public.is_staff(tenant_id) or guardian_id = auth.uid());
create policy guardians_write on public.guardians for all
  using (public.is_super_admin() or public.has_role(tenant_id, array['tenant_admin']::public.member_role[]))
  with check (public.is_super_admin() or public.has_role(tenant_id, array['tenant_admin']::public.member_role[]));

-- الدروس والاختبارات: المركزية يقرؤها كل مسجّل، والمخفية للكادر فقط
create policy lessons_select on public.lessons for select
  using (
    public.is_super_admin()
    or (tenant_id is null and (not hidden) and auth.uid() is not null)
    or (tenant_id is not null and public.is_member(tenant_id) and (not hidden or public.is_staff(tenant_id)))
  );
create policy lessons_write on public.lessons for all
  using (case when tenant_id is null then public.is_super_admin() else public.is_super_admin() or public.can_teach(tenant_id) end)
  with check (case when tenant_id is null then public.is_super_admin() else public.is_super_admin() or public.can_teach(tenant_id) end);

create policy quizzes_select on public.quizzes for select
  using (
    public.is_super_admin()
    or (tenant_id is null and (not hidden) and auth.uid() is not null)
    or (tenant_id is not null and public.is_member(tenant_id) and (not hidden or public.is_staff(tenant_id)))
  );
create policy quizzes_write on public.quizzes for all
  using (case when tenant_id is null then public.is_super_admin() else public.is_super_admin() or public.can_teach(tenant_id) end)
  with check (case when tenant_id is null then public.is_super_admin() else public.is_super_admin() or public.can_teach(tenant_id) end);

-- المحاولات: تُنشأ عبر submit_attempt فقط (لا سياسة insert)
create policy attempts_select on public.attempts for select
  using (public.can_see_student(tenant_id, student_id));
create policy attempts_delete on public.attempts for delete
  using (public.is_super_admin() or public.can_teach(tenant_id));

-- الواجبات
create policy assignments_select on public.assignments for select
  using (
    public.is_super_admin() or public.is_staff(tenant_id)
    or (public.is_member(tenant_id) and (
          class_id is null
          or exists (select 1 from public.class_members cm where cm.class_id = assignments.class_id and cm.student_id = auth.uid())
          or exists (select 1 from public.class_members cm join public.guardians g on g.student_id = cm.student_id
                     where cm.class_id = assignments.class_id and g.guardian_id = auth.uid())))
  );
create policy assignments_write on public.assignments for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

-- التسليمات: الطالب يسلّم ويعدّل حلّه قبل التصحيح، والمعلم يصحّح
create policy submissions_select on public.submissions for select
  using (public.can_see_student(tenant_id, student_id));
create policy submissions_insert on public.submissions for insert
  with check (
    student_id = auth.uid()
    and public.has_role(tenant_id, array['student']::public.member_role[])
    and grade is null and feedback is null
    and exists (select 1 from public.assignments a where a.id = assignment_id and a.tenant_id = submissions.tenant_id)
  );
create policy submissions_update on public.submissions for update
  using (student_id = auth.uid() or public.is_super_admin() or public.can_teach(tenant_id));

-- التقدّم في الدروس: الطالب يسجّل تقدّمه
create policy progress_select on public.progress for select
  using (public.can_see_student(tenant_id, student_id));
create policy progress_write on public.progress for all
  using (student_id = auth.uid() and public.has_role(tenant_id, array['student']::public.member_role[]))
  with check (student_id = auth.uid() and public.has_role(tenant_id, array['student']::public.member_role[]));

-- النقاط: يمنحها الكادر فقط
create policy points_select on public.points_ledger for select
  using (public.can_see_student(tenant_id, student_id));
create policy points_insert on public.points_ledger for insert
  with check (public.is_super_admin() or public.can_teach(tenant_id));

-- التحفيظ
create policy hifz_select on public.hifz_records for select
  using (public.can_see_student(tenant_id, student_id));
create policy hifz_write on public.hifz_records for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

-- الإعلانات
create policy announcements_select on public.announcements for select
  using (public.is_super_admin() or public.is_member(tenant_id));
create policy announcements_write on public.announcements for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

-- الرسائل: بين أعضاء الجهة نفسها فقط
create policy messages_select on public.messages for select
  using (sender_id = auth.uid() or recipient_id = auth.uid() or public.is_super_admin());
create policy messages_insert on public.messages for insert
  with check (
    sender_id = auth.uid()
    and public.is_member(tenant_id)
    and exists (select 1 from public.memberships m
                where m.tenant_id = messages.tenant_id and m.user_id = recipient_id and m.status = 'active')
  );
create policy messages_update on public.messages for update
  using (recipient_id = auth.uid() or sender_id = auth.uid());

-- الإشعارات: كل مستخدم يرى إشعاراته، والكادر يرسل لأعضاء جهته
create policy notifications_select on public.notifications for select
  using (user_id = auth.uid() or public.is_super_admin());
create policy notifications_insert on public.notifications for insert
  with check (
    (public.is_super_admin() or public.can_teach(tenant_id))
    and exists (select 1 from public.memberships m where m.tenant_id = notifications.tenant_id and m.user_id = notifications.user_id)
  );
create policy notifications_update on public.notifications for update
  using (user_id = auth.uid());

-- السبورة والبث: الكادر يكتب، وأعضاء الجهة يشاهدون (الحصة الخاصة لطالبها فقط)
create policy boards_select on public.boards for select
  using (public.is_super_admin() or public.is_member(tenant_id));
create policy boards_write on public.boards for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

create policy live_select on public.live_sessions for select
  using (
    public.is_super_admin() or public.is_staff(tenant_id)
    or (public.is_member(tenant_id) and (target_student is null or target_student = auth.uid()))
  );
create policy live_write on public.live_sessions for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

-- كروت الدخول: الكادر فقط (التحقق من الرمز يتم في دالة خادم بمفتاح الخدمة)
create policy login_cards_select on public.login_cards for select
  using (public.is_super_admin() or public.can_teach(tenant_id));
create policy login_cards_write on public.login_cards for all
  using (public.is_super_admin() or public.can_teach(tenant_id))
  with check (public.is_super_admin() or public.can_teach(tenant_id));

-- الملفات
create policy files_select on public.files for select
  using (public.is_super_admin() or public.is_member(tenant_id));
create policy files_insert on public.files for insert
  with check (owner_id = auth.uid() and public.is_member(tenant_id));
create policy files_delete on public.files for delete
  using (owner_id = auth.uid() or public.is_super_admin() or public.can_teach(tenant_id));

-- سجل العمليات: قراءة فقط، والكتابة من المشغّل وحده
create policy audit_select on public.audit_log for select
  using (
    public.is_super_admin()
    or (tenant_id is not null and public.has_role(tenant_id, array['tenant_admin']::public.member_role[]))
  );
revoke insert, update, delete, truncate on public.audit_log from anon, authenticated;

-- مفاتيح API: مدير الجهة فقط
create policy api_keys_select on public.api_keys for select
  using (public.is_super_admin() or public.has_role(tenant_id, array['tenant_admin']::public.member_role[]));
create policy api_keys_write on public.api_keys for all
  using (public.has_role(tenant_id, array['tenant_admin']::public.member_role[]))
  with check (public.has_role(tenant_id, array['tenant_admin']::public.member_role[]));

-- الصلاحيات العامة على الدوال
revoke all on function public.submit_attempt(uuid, uuid, jsonb) from public;
grant execute on function public.submit_attempt(uuid, uuid, jsonb) to authenticated;
revoke all on function public.platform_stats() from public;
grant execute on function public.platform_stats() to authenticated;
revoke all on function public.tenant_leaderboard(uuid, integer) from public;
grant execute on function public.tenant_leaderboard(uuid, integer) to authenticated;

-- =====================================================================
-- تخزين الملفات: الحاوية tenant-files، والمسار يبدأ بمعرّف الجهة
--   <tenant_id>/<أي مسار>
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('tenant-files', 'tenant-files', false)
on conflict (id) do nothing;

create policy tenant_files_read on storage.objects for select
  using (bucket_id = 'tenant-files'
         and public.is_member(((storage.foldername(name))[1])::uuid));
create policy tenant_files_insert on storage.objects for insert
  with check (bucket_id = 'tenant-files'
              and public.is_member(((storage.foldername(name))[1])::uuid));
create policy tenant_files_delete on storage.objects for delete
  using (bucket_id = 'tenant-files'
         and (owner = auth.uid() or public.can_teach(((storage.foldername(name))[1])::uuid)));

-- ===== supabase/migrations/0002_app_support.sql =====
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

-- ===== supabase/migrations/0003_seed_central_content.sql =====
-- مُولَّد آلياً من legacy/index.html بواسطة scripts/extract-legacy-content.mjs — لا تعدّله يدوياً
-- المحتوى المركزي: tenant_id فارغ، يقرؤه كل المسجّلين ويعدّله المدير العام فقط
begin;
insert into public.sections (id, title, description, color, icon, sort) values
  ('found', 'التأسيس من الصفر', 'الحروف الهجائية والحركات والمدود والتنوين خطوة بخطوة.', '#1D3FA8', 'abc', 0),
  ('read', 'تعلّم القراءة', 'قراءة سليمة معبّرة، وتهجئة المقاطع، وفهم ما نقرأ.', '#0f7b5f', 'book', 1),
  ('write', 'الكتابة والخط', 'رسم الحروف بخط النسخ والرقعة، وكتابة الكلمات بوضوح وجمال.', '#6d3fb0', 'pen', 2),
  ('spell', 'الإملاء', 'التاء المربوطة والمفتوحة، والهمزات، واللام الشمسية والقمرية.', '#b42323', 'check', 3),
  ('gram', 'القواعد النحوية', 'الاسم والفعل والحرف، والجملة الاسمية والفعلية.', '#a16207', 'tree', 4),
  ('expr', 'التعبير', 'بناء الجملة المفيدة، ثم الفقرة، ثم الموضوع المتكامل.', '#0e7490', 'chat', 5),
  ('review', 'المراجعات والاختبارات', 'اختبارات تفاعلية بتصحيح فوري وتغذية راجعة لكل سؤال.', '#0B1F5C', 'star', 6),
  ('quran', 'تحفيظ القرآن الكريم', 'حفظ ومراجعة برسم مصحف المدينة المنورة، مع اختبارات للحفظ ومتابعة التسميع والورد.', '#0f5132', 'quran', 7),
  ('hw', 'الواجبات المنزلية', 'واجبات يتابعها المعلم ويصححها مع ملاحظات لكل طالب.', '#9d174d', 'home', 8)
on conflict (id) do update set title = excluded.title, description = excluded.description, color = excluded.color, icon = excluded.icon, sort = excluded.sort;
insert into public.lessons (tenant_id, legacy_id, section, title, body, sort) values
  (null, 'b-l1', 'found', 'الحروف الهجائية العربية', 'حروف لغتنا العربية ثمانية وعشرون حرفاً، تبدأ بالألف وتنتهي بالياء: أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن هـ و ي.
نتعلم كل حرف باسمه وصوته وشكله. فحرف الباء اسمه «باء» وصوته «بَ»، وله نقطة واحدة من أسفل.
بعض الحروف تتشابه في شكلها وتختلف في نقاطها: ب ت ث — ج ح خ — د ذ — ر ز — س ش — ص ض — ط ظ — ع غ.
انتبه للنقاط: الباء نقطة من أسفل، والتاء نقطتان من فوق، والثاء ثلاث نقاط من فوق، والياء نقطتان من أسفل.
كلمات للتدريب: أَرْنَب – بَطَّة – تُفَّاحَة – ثَعْلَب – جَمَل – حِصَان – خَرُوف – دُبّ – ذُرَة – رُمَّان – زَرَافَة – سَمَكَة – شَمْس – صَقْر.
وكلمات أخرى: ضِفْدَع – طَائِرَة – ظَرْف – عِنَب – غَزَال – فِيل – قَلَم – كِتَاب – لَيْمُون – مَوْز – نَحْلَة – هُدْهُد – وَرْدَة – يَد.
تمرين: اقرأ الحروف بصوت عالٍ، ثم اكتب في كراستك الحروف التي فوقها نقاط، ثم الحروف التي تحتها نقاط.
ترتيب الحروف في مجموعات يسهّل حفظها: (أ ب ت ث) – (ج ح خ) – (د ذ ر ز) – (س ش ص ض) – (ط ظ ع غ) – (ف ق ك ل) – (م ن هـ و ي).
حروف بلا نقاط: ا ح د ر س ص ط ع ك ل م هـ و. وحروف لها نقطة واحدة: ب ج خ ذ ز ض ظ غ ف ن. ونقطتان: ت ق ي. وثلاث نقاط: ث ش.
حروف تُنطق من الحلق: ء هـ ع ح غ خ. وحروف تُنطق من الشفتين: ب م و ف.
حروف متقاربة في الصوت يجب أن نفرّق بينها: س وص (سَيْف – صَيْف)، ت وط (تِين – طِين)، د وض (دَرْس – ضِرْس)، ذ وز وظ (ذَهَب – زَهْرَة – ظِلّ)، ك وق (كَلْب – قَلْب)، هـ وح (هَرَم – حَرَم).
لكل حرف اسم نكتبه بحروف: أَلِف – بَاء – تَاء – ثَاء – جِيم – حَاء – خَاء – دَال – ذَال – رَاء – زَاي – سِين – شِين – صَاد – ضَاد – طَاء – ظَاء – عَيْن – غَيْن – فَاء – قَاف – كَاف – لَام – مِيم – نُون – هَاء – وَاو – يَاء.
حرف الضاد لا يوجد في لغات كثيرة غير العربية، ولذلك تُسمّى العربية «لغة الضاد».
تمرين إضافي: رتّب الحروف ترتيباً هجائياً: ك – ب – س – أ – م – ع، ثم اكتب كلمة تبدأ بكل حرف منها.', 0),
  (null, 'b-l2', 'found', 'الحركات القصيرة: الفتحة والضمة والكسرة', 'الحركات علامات صغيرة نضعها على الحرف لننطقه نطقاً صحيحاً.
الفتحة (ـَ) خطّ صغير فوق الحرف: بَ تَ ثَ. الضمة (ـُ) واو صغيرة فوق الحرف: بُ تُ ثُ. الكسرة (ـِ) خطّ صغير تحت الحرف: بِ تِ ثِ.
أما السكون (ـْ) فدائرة صغيرة تعني أن الحرف ساكن بلا حركة، مثل اللام في «قَلْبٌ».
الحركة تغيّر صوت الحرف: بَ صوت مفتوح، وبُ صوت مضموم، وبِ صوت مكسور. جرّب: سَ سُ سِ — كَ كُ كِ — مَ مُ مِ.
كلمات كل حروفها مفتوحة: كَتَبَ – ذَهَبَ – جَلَسَ – فَتَحَ – رَسَمَ – سَأَلَ.
كلمات فيها ضمة: كُتُبٌ – رُسُلٌ – مُدُنٌ – طُرُقٌ. وكلمات فيها كسرة: عِنَبٌ – إِبِلٌ – شَرِبَ – فَرِحَ.
كلمات فيها سكون: قَلْبٌ – بَحْرٌ – شَمْسٌ – نَهْرٌ.
تمرين: اقرأ: كَتَبَ – دَرَسَ – كُتُبٌ – عِنَبٌ، ثم ضع الحركة المناسبة على حروف كلمة «قلم».
الشدّة (ـّ) تعني أن الحرف مكرر مرتين: الأول ساكن والثاني متحرك. «مَدَّ» أصلها مَدْدَ، و«عَلَّمَ» أصلها عَلْلَمَ.
تأتي الشدّة مع الحركات الثلاث: رَبَّ (شدّة وفتحة) – يَرُدُّ (شدّة وضمة) – مُعَلِّم (شدّة وكسرة).
كلمات فيها شدّة للتدريب: سُكَّر – تُفَّاح – قِطَّة – جَدَّة – مُدَرِّس – كُرَّاسَة.
الحركة الواحدة تغيّر معنى الكلمة كلها: كَتَبَ (فعل كتابة) و كُتُب (جمع كتاب) – عِلْم (معرفة) و عَلَم (راية) – حَبّ (بذور) و حُبّ (محبة).
قراءة الحرف مع الحركات الثلاث ثم السكون تقوّي النطق: بَ بُ بِ بْ – دَ دُ دِ دْ – قَ قُ قِ قْ – لَ لُ لِ لْ.
انتبه: لا يبدأ الكلام العربي بحرف ساكن أبداً، ولا يقف القارئ على حرف متحرك في آخر الجملة بل يُسكّنه.
تمرين إضافي: اقرأ وفرّق في المعنى: عَلَمٌ – عِلْمٌ / حَبٌّ – حُبٌّ، ثم ضع الشدّة على الحرف المناسب في: سكر – مدرس – قطة.', 1),
  (null, 'b-l3', 'found', 'المدود: الألف والواو والياء', 'المدّ هو إطالة الصوت بالحرف. حرف المدّ ساكن، ونمدّ الصوت به بمقدار حركتين.
المد بالألف يأتي بعد حرف مفتوح: بَا – تَا. والمد بالواو يأتي بعد حرف مضموم: بُو – نُور. والمد بالياء يأتي بعد حرف مكسور: بِي – فِيل.
كلمات فيها مدّ بالألف: بَاب – نَار – سَاق – قَال – كِتَاب – بَاع.
كلمات فيها مدّ بالواو: تُوت – نُور – سُور – يَقُول – حُوت – فُول.
كلمات فيها مدّ بالياء: فِيل – دِيك – عِيد – كَبِير – جَمِيل – رِيش.
فرّق بين المدّ والحركة القصيرة: بَ (قصير) ← بَا (طويل)، بُ ← بُو، بِ ← بِي.
تمرين: اقرأ الكلمات ومُدّ صوتك: بَاب – تُوت – فِيل – سُور – كِتَاب، ثم استخرج حرف المدّ من: سَمَاء – صَغِير – يَطِير – يَعُود.
قاعدة المدّ الذهبية: الألف لا يسبقها إلا فتحة، والواو المدّية لا يسبقها إلا ضمة، والياء المدّية لا يسبقها إلا كسرة.
قد يجتمع في الكلمة الواحدة أكثر من مدّ: صَابُون (ألف وواو) – فَانُوس (ألف وواو) – بَسَاتِين (ألف وياء) – عَصَافِير (ألف وياء) – مَوَاعِيد (ألف وياء).
الواو والياء ليستا مدّاً دائماً: إذا جاءت الواو أو الياء ساكنة بعد فتح فهي «لين» وليست مدّاً: يَوْم – بَيْت – خَوْف – زَيْت.
وإذا كانت الواو أو الياء متحركة فهي حرف عادي لا مدّ فيه: وَلَد – يَد – وَرَق – يَمِين.
مدّ الألف قد يُكتب ألفاً قصيرة في بعض الكلمات: هٰذَا – ذٰلِكَ – لٰكِنْ – الرَّحْمٰن، فنقرؤها بالمدّ وإن لم تظهر الألف كاملة.
كلمات للقراءة السريعة: سَاعَة – طَاوُوس – قَامُوس – مِفْتَاح – صَنَادِيق – زَيْتُون – مَدَارِس – تَلَامِيذ.
تمرين إضافي: صنّف الكلمات إلى (مدّ) و(لين): نُور – بَيْت – فِيل – يَوْم – بَاب – خَوْف.', 2),
  (null, 'b-l4', 'found', 'التنوين بأنواعه', 'التنوين نون ساكنة نسمعها في آخر الاسم ولا نكتبها. تنوين الفتح (ـً): كتاباً. تنوين الضم (ـٌ): كتابٌ. تنوين الكسر (ـٍ): كتابٍ.
تنوين الفتح يُكتب غالباً مع ألف زائدة: قلماً – بيتاً – ولداً، إلا مع التاء المربوطة فلا نزيد ألفاً: شجرةً – مدرسةً.
أمثلة بالأنواع الثلاثة: وَلَدٌ – وَلَدًا – وَلَدٍ / بَابٌ – بَابًا – بَابٍ / شَجَرَةٌ – شَجَرَةً – شَجَرَةٍ.
التنوين علامة من علامات الاسم، ولا يجتمع مع «ال»: نقول «كتابٌ» أو «الكتابُ»، ولا نقول «الكتابٌ».
تمرين: نوّن الكلمات بالحركات الثلاث: قلم – بيت – شجرة – سمكة – باب – نهر.
التنوين يُنطق نوناً ساكنة: «كِتَابٌ» نقرؤها كِتَابُنْ، و«كِتَابًا» كِتَابَنْ، و«كِتَابٍ» كِتَابِنْ.
عند الوقوف في آخر الكلام يسقط تنوين الضم والكسر فنسكّن الحرف: «هذا كتابٌ» نقف «كتابْ». أما تنوين الفتح فنقف عليه بألف: «قرأتُ كتاباً» نقف «كتابا».
لا يدخل التنوين على الفعل ولا على الحرف، فهو خاص بالأسماء؛ لذلك نعرف به الاسم من غيره.
تنوين الفتح لا تُزاد معه ألف أيضاً بعد همزة قبلها ألف: سَمَاءً – مَاءً – بِنَاءً.
الفرق بين التنوين والنون الأصلية: النون الأصلية تُكتب وتبقى دائماً (حِصَان – لَوْن – زَمَن)، والتنوين يُسمع فقط ويختفي مع «ال».
جمل للتدريب: في الحديقةِ شجرةٌ كبيرةٌ – رأيتُ عصفوراً جميلاً – جلستُ على كرسيٍّ مريحٍ.
تمرين إضافي: استخرج من الجمل السابقة كلمة منوّنة بالضم، وأخرى بالفتح، وثالثة بالكسر.', 3),
  (null, 'b-l5', 'read', 'قراءة المقاطع والكلمات', 'نقرأ الكلمة مقطعاً مقطعاً ثم نجمعها: «مَـ / دْ / رَ / سَـ / ةٌ» = مَدْرَسَةٌ.
ابدأ بالكلمات القصيرة ثم الطويلة، وأشِر بإصبعك تحت كل مقطع وأنت تقرأ.
كلمات من مقطعين أو ثلاثة: قَـ / لَمٌ = قَلَمٌ – سَـ / مَـ / كٌ = سَمَكٌ – قَـ / مَـ / رٌ = قَمَرٌ – كِـ / تَا / بٌ = كِتَابٌ.
كلمات أطول: شَـ / جَـ / رَ / ةٌ = شَجَرَةٌ – حَـ / دِيـ / قَـ / ةٌ = حَدِيقَةٌ – مُـ / عَلْـ / لِـ / مٌ = مُعَلِّمٌ.
بعد أن تقرأ الكلمة مقطّعة، اقرأها مرة ثانية متصلة بسرعة مناسبة دون توقف.
تمرين: اقرأ مقطّعاً ثم متصلاً: سَمَكٌ – حَدِيقَةٌ – مُعَلِّمٌ – مَكْتَبَةٌ – طَائِرَةٌ – مِلْعَقَةٌ.
المقطع نوعان: مقطع قصير (حرف متحرك): بَ – مُ – سِ، ومقطع طويل (حرف متحرك بعده مدّ أو ساكن): بَا – مُو – سِي – بَلْ – مِنْ.
التصفيق مع كل مقطع يساعد على عدّها: قَـ / لَـ / مٌ (ثلاث تصفيقات)، فَـ / رَا / شَـ / ةٌ (أربع تصفيقات).
الحرف المشدد يُقسم على مقطعين: مُـ / عَلْ / لِـ / مٌ – سُكْ / كَـ / رٌ – تُفْ / فَا / حٌ.
كلمات للتدريب المتدرّج: بَابٌ – سَاعَةٌ – مِفْتَاحٌ – مُسْتَشْفَى – بُرْتُقَالَةٌ – مُهَنْدِسُونَ.
نقرأ بعدها جملاً قصيرة: هذا بابٌ كبيرٌ – في الحقيبةِ قلمٌ وكتابٌ – السماءُ زرقاءُ صافيةٌ.
كلما تدرّبت أكثر قلّ تقطيعك، حتى تقرأ الكلمة الطويلة دفعة واحدة كما يقرأ الكبار.
تمرين إضافي: قسّم إلى مقاطع ثم اقرأ متصلاً: بُرْتُقَالَةٌ – مُسْتَشْفَى – سُكَّرٌ – فَرَاشَةٌ.', 4),
  (null, 'b-l6', 'read', 'القراءة المعبّرة والفهم', 'القارئ الماهر لا يقرأ الكلمات فقط، بل يفهم معناها ويُغيّر نبرة صوته مع علامات الترقيم.
النقطة (.) نتوقف عندها. والفاصلة (،) وقفة قصيرة. وعلامة الاستفهام (؟) نرفع عندها الصوت قليلاً كأننا نسأل. وعلامة التعجب (!) نقرأ معها بإعجاب أو دهشة.
بعد القراءة اسأل نفسك: من؟ ماذا؟ أين؟ متى؟ لماذا؟
قصة للتدريب: ذهبَ سالمٌ إلى السوقِ مع أبيه يومَ الجمعةِ، واشترى كتاباً جميلاً عن الحيواناتِ. وفي البيتِ قرأَه بصوتٍ مسموعٍ، فقال أبوه: أحسنتَ يا سالم!
أسئلة الفهم: مع من ذهب سالم؟ متى ذهب؟ ماذا اشترى؟ كيف قرأ الكتاب؟ ماذا قال أبوه؟
تمرين: اقرأ القصة مرتين؛ مرة بصوت هادئ، ومرة بصوت معبّر يظهر فيه السؤال والتعجب.
علامات أخرى تهمّ القارئ: النقطتان (:) تأتي قبل القول أو التعداد، وعلامتا التنصيص «» نضع بينهما الكلام المنقول كما قيل.
نوعا الفهم: فهم مباشر جوابه مكتوب في النص (ماذا اشترى سالم؟)، وفهم عميق نستنتجه بأنفسنا (لماذا فرح الأب؟ لأن ابنه يحب القراءة).
قصة ثانية للتدريب: كانت النملةُ تعملُ طوالَ الصيفِ، تجمعُ الحبوبَ وتخزّنُها في بيتِها. وكان الجندبُ يغنّي ويلعبُ ويضحكُ منها. فلمّا جاءَ الشتاءُ جاعَ الجندبُ، وطرقَ بابَ النملةِ يطلبُ طعاماً، فقالت له: ماذا كنتَ تفعلُ في الصيفِ؟
أسئلة الفهم: ماذا كانت النملة تفعل في الصيف؟ ماذا كان الجندب يفعل؟ ماذا حدث في الشتاء؟ ما العبرة من القصة؟
كلمات جديدة: تُخزّن = تحفظ لوقت الحاجة، طرقَ = دقّ، الجندب = حشرة تقفز وتصدر صوتاً.
العبرة: من يعمل اليوم يجد غداً، والتخطيط للمستقبل من صفات العقلاء.
تمرين إضافي: اقرأ سؤال النملة الأخير بنبرة استفهام، ثم اكتب نهاية جديدة للقصة في ثلاث جمل.', 5),
  (null, 'b-l7', 'write', 'رسم الحروف بخط النسخ', 'خط النسخ هو الخط الذي نقرأ به الكتب، وهو واضح وسهل. نمسك القلم برفق، ونبدأ الحرف من بدايته الصحيحة، ونلتزم بالسطر.
حروف تنزل تحت السطر: ج ح خ ع غ م ي ر ز و ق ن.
حروف تُكتب فوق السطر ولا تنزل تحته: ب ت ث ط ظ ف ك.
نصائح للكتابة الجميلة: اجلس معتدلاً، واجعل الورقة مائلة قليلاً، واترك مسافة مناسبة بين الكلمات، ولا تضغط بالقلم بقوة.
كلمات للتدريب على السطر: نَحْلَة – جَمَل – عِنَب – زَرَافَة – قَمَر – وَرْدَة.
تمرين: اكتب كل حرف ثلاث مرات على السطر، ثم اكتب الكلمات السابقة مرتين.
في خط النسخ نتخيّل ثلاثة خطوط: خطاً علوياً تصل إليه الألف واللام والطاء والكاف، وخط الأساس الذي تجلس عليه الحروف، وخطاً سفلياً تنزل إليه الحروف النازلة.
الألف في النسخ خط مستقيم من أعلى إلى أسفل، وطولها مقياس لباقي الحروف.
النقاط في خط النسخ صغيرة مربعة مائلة قليلاً، والنقطتان توضعان جنباً إلى جنب، والثلاث نقاط على شكل مثلث.
ترتيب كتابة الكلمة: نكتب الحروف المتصلة أولاً من اليمين إلى اليسار دون رفع القلم، ثم نضع النقاط، ثم الحركات في النهاية.
أخطاء شائعة نتجنّبها: نسيان النقاط، والحرف الكبير جداً بجوار حرف صغير، والميل عن السطر، والمسافات غير المتساوية.
حروف تتشابه في رسمها وتختلف في نقاطها، فنرسم شكلها مرة واحدة ونغيّر النقاط: ب ت ث ن – ج ح خ – ع غ – ف ق.
تمرين إضافي: اكتب جملة «العلمُ نورٌ» ثلاث مرات على السطر، مع الاهتمام بالمسافات والنقاط.', 6),
  (null, 'b-l8', 'write', 'أشكال الحرف في أول الكلمة ووسطها وآخرها', 'الحرف العربي يتغير شكله حسب موقعه: العين مثلاً: عـ (عَلَم) – ـعـ (شَعْر) – ـع (شَمْع) – ع منفصلة (رَبِيع).
والباء: بـ (بَيْت) – ـبـ (كَبِير) – ـب (كَلْب) – ب منفصلة (بَاب).
والهاء: هـ (هِلَال) – ـهـ (فَهْد) – ـه (وَجْه) – ه منفصلة (مِيَاه).
والكاف: كـ (كَلْب) – ـكـ (مَكْتَب) – ـك (سَمَك) – ك منفصلة (مَلَاك).
حروف لا تتصل بما بعدها: ا د ذ ر ز و، لذلك يأتي بعدها الحرف في شكل أول الكلمة: دَار – زَيْت – وَرْد.
تمرين: اكتب كلمات فيها حرف الهاء في أول الكلمة ووسطها وآخرها، وكلمات فيها حرف العين بأشكاله الأربعة.
الجيم: جـ (جَمَل) – ـجـ (نَجْمَة) – ـج (ثَلْج) – ج منفصلة (دَرَج).
الميم: مـ (مَوْز) – ـمـ (سَمَكَة) – ـم (قَلَم) – م منفصلة (يَوْم).
الياء: يـ (يَد) – ـيـ (بَيْت) – ـي (كُرْسِي) – ي منفصلة (رَأْي).
الغين: غـ (غَزَال) – ـغـ (صَغِير) – ـغ (صَمْغ) – غ منفصلة (فَرَاغ).
الحرف المنفصل في آخر الكلمة يأتي بعد حرف لا يتصل بما بعده: يَوْم (الميم بعد الواو) – دَرَج (الجيم بعد الراء).
لاحظ: الكاف في آخر الكلمة لها همزة صغيرة في بطنها (سَمَك)، أما في أولها ووسطها فشكلها مختلف (كتاب – مكتب).
تمرين إضافي: اكتب حرف الميم وحرف الياء بأشكالهما الأربعة، مع كلمة لكل شكل.', 7),
  (null, 'b-l9', 'spell', 'التاء المربوطة والتاء المفتوحة', 'التاء المربوطة (ة – ـة) تُنطق هاءً عند الوقوف: شجرة، مدرسة، فاطمة.
التاء المفتوحة (ت – ـت) تُنطق تاءً دائماً: بنت، بيت، كتبتْ، بنات.
القاعدة الذهبية: قف على الكلمة؛ إن نطقتها هاءً فهي مربوطة، وإن بقيت تاءً فهي مفتوحة.
أمثلة على التاء المربوطة: مَدِينَة – سَيَّارَة – حَدِيقَة – مُعَلِّمَة – شَجَرَة – طَاوِلَة.
أمثلة على التاء المفتوحة: بَيْت – زَيْت – صَوْت – مُعَلِّمَات – كَتَبَتْ – قَرَأَتْ.
تذكّر: التاء في آخر الفعل مفتوحة دائماً (ذهبَتْ – لعبَتْ)، وتاء جمع المؤنث السالم مفتوحة (طالبات – زهرات).
تمرين: ضع (ة) أو (ت) مكان الفراغ: حديقـ… – بنـ… – سيار… – ذهبـ… البنتُ.
التاء المربوطة لا تأتي إلا في آخر الأسماء، ولا تأتي في آخر الأفعال أبداً.
الفرق بين التاء المربوطة والهاء: الهاء تبقى هاءً عند الوصل (وجهُه جميل)، والتاء المربوطة تُنطق تاءً عند الوصل (شجرةُ الحديقة).
إذا أضفنا ضميراً إلى كلمة فيها تاء مربوطة صارت مفتوحة: شجرة ← شجرتي، مدرسة ← مدرستنا، سيارة ← سيارتهم.
كلمات فيها تاء مفتوحة أصلية من بنية الكلمة: صَوْت – وَقْت – بَيْت – سَبْت – نَبَات – أَمْوَات.
كلمات تنتهي بهاء أصلية وليست تاءً: وَجْه – فَوَاكِه – اِنْتَبِه – مِيَاه – شِبْه.
جمل للتدريب: ذهبَتْ فاطمةُ إلى المدرسةِ – في الحديقةِ زهراتٌ ملوّنةٌ – كتبَتِ المعلمةُ الدرسَ على السبورةِ.
تمرين إضافي: أضف ياء المتكلم ولاحظ التغيير: حقيبة – غرفة – لعبة – مدرسة.', 8),
  (null, 'b-l10', 'spell', 'اللام الشمسية واللام القمرية', 'اللام القمرية تُكتب وتُنطق: القَمَر، الكِتَاب، البَاب.
اللام الشمسية تُكتب ولا تُنطق، ويُشدَّد الحرف بعدها: الشَّمْس، النُّور، الدَّرْس.
الحروف الشمسية أربعة عشر: ت ث د ذ ر ز س ش ص ض ط ظ ل ن.
والحروف القمرية أربعة عشر، تجمعها عبارة «ابغِ حجّك وخَفْ عقيمه»: أ ب غ ح ج ك و خ ف ع ق ي م هـ.
أمثلة شمسية: التُّفَّاح – الرَّجُل – الزَّهْرَة – السَّمَاء – الطَّائِرَة – النَّهْر. وأمثلة قمرية: الأَرْض – البَيْت – الجَبَل – الحِصَان – الفِيل – المَدْرَسَة.
تمرين: صنّف: السماء – الولد – الطائرة – الأرض – الزهرة – الجبل – الشمس – القلم.
في اللام الشمسية نشدّد الحرف الذي بعد اللام، وفي اللام القمرية نضع على اللام سكوناً: الشَّمْس – الْقَمَر.
«ال» حرف يدخل على الاسم فيجعله معرفة: كتاب (أي كتاب) ← الكتاب (كتاب معيّن نعرفه).
عند الوصل مع كلمة قبلها تسقط همزة الوصل في النطق: «ذهبَ الولدُ» نقرأ «ذهبَلْوَلَدُ».
كلمات شمسية: الثَّعْلَب – الذَّهَب – الصَّبَاح – الضَّوْء – الظِّلّ – اللَّيْل. وكلمات قمرية: العَيْن – الغَزَال – الخُبْز – الكُرَة – الوَرْدَة – الهِلَال.
سر التسمية: نطقنا كلمة «الشمس» فاختفت اللام فسُمّيت شمسية، ونطقنا كلمة «القمر» فظهرت اللام فسُمّيت قمرية.
انتبه في الإملاء: اللام الشمسية تُكتب دائماً وإن لم تُنطق، فلا نكتب «اشمس» بل «الشمس».
تمرين إضافي: أدخل «ال» على الكلمات واقرأها: ليمون – ذئب – كرسي – ضفدع – عصفور – صقر.', 9),
  (null, 'b-l11', 'spell', 'الهمزة في أول الكلمة', 'همزة القطع تُكتب وتُنطق دائماً: أَكَلَ، أُمّ، إِسْلام. تُكتب فوق الألف إذا كانت مفتوحة أو مضمومة، وتحتها إذا كانت مكسورة.
همزة الوصل تُنطق في أول الكلام فقط ولا تُكتب: اِسْم، اِبْن، اسْتَمَعَ.
أمثلة على همزة القطع: أَحْمَد – أَرْنَب – أُخْت – أُسْرَة – إِبْرَة – إِنْسَان.
أمثلة على همزة الوصل: اِمْرَأَة – اِثْنَان – اِنْتَصَرَ – اِسْتَمَعَ – اُكْتُبْ.
طريقة سهلة للتمييز: ضع حرف الواو قبل الكلمة؛ إن نطقت الهمزة فهي قطع (وأَكَلَ)، وإن اختفت فهي وصل (واسْمُ).
تمرين: صنّف الهمزة: أُمّ – اِبْن – إِسْلَام – اِسْتَمَعَ – أَرْنَب – اِثْنَان.
همزة الوصل تأتي في كلمات محفوظة: اسم – ابن – ابنة – امرأة – اثنان – اثنتان، وفي «ال» التعريف.
وتأتي همزة الوصل في أمر الفعل الثلاثي: اُكْتُبْ – اِجْلِسْ – اِفْتَحْ، وفي ماضي وأمر الخماسي والسداسي: اِنْطَلَقَ – اِسْتَخْرَجَ.
همزة القطع في الأفعال: ماضي الرباعي وأمره (أَكْرَمَ – أَكْرِمْ)، والمضارع المبدوء بالهمزة (أَكْتُبُ – أَلْعَبُ).
وهمزة القطع في كل الأسماء ما عدا الأسماء العشرة المحفوظة: أَب – أُمّ – أَسَد – إِبْرِيق – أَمَل – أُذُن.
الحروف (أَنْ – إِنْ – إِلَى – أَوْ) همزتها قطع، وتُكتب الهمزة عليها.
جمل للتدريب: إِنَّ العلمَ نورٌ – اِجْلِسْ يا أحمدُ في مكانِكَ – أَكْرَمَ الأبُ ابنَه.
تمرين إضافي: استخرج من الجمل السابقة همزات القطع وهمزات الوصل، وعلّل لكل واحدة.', 10),
  (null, 'b-l12', 'gram', 'أقسام الكلام: الاسم والفعل والحرف', 'الكلمة في العربية ثلاثة أقسام: اسم وفعل وحرف.
الاسم: يدل على إنسان أو حيوان أو نبات أو شيء: محمد، قطّة، وردة، قلم.
الفعل: يدل على حدث مرتبط بزمن: كتبَ، يكتبُ، اكتبْ.
الحرف: لا يتضح معناه إلا مع غيره: في، من، على، إلى.
من علامات الاسم: يقبل «ال» (القلم)، والتنوين (قلمٌ)، ويأتي بعد حرف الجر (في البيتِ).
ومن علامات الفعل: يقبل «قد» (قد نجحَ)، و«السين» (سيذهبُ)، وتاء الفاعل (كتبْتُ).
تمرين: صنّف الكلمات: شجرة – لعبَ – إلى – سيارة – يقرأُ – عن – بابٌ – اشربْ.
أنواع الاسم: اسم إنسان (معلم – فاطمة)، اسم حيوان (أسد – عصفور)، اسم نبات (نخلة – قمح)، اسم جماد (باب – حجر)، اسم مكان (مدرسة – سوق)، اسم زمان (صباح – شتاء).
الضمائر أسماء أيضاً: أنا – نحن – أنتَ – أنتِ – هو – هي – هم. وأسماء الإشارة أسماء: هذا – هذه – ذلك – هؤلاء.
علامات أخرى للفعل: الفعل المضارع يبدأ بأحد حروف «أنيت»: أكتبُ – نكتبُ – يكتبُ – تكتبُ. وفعل الأمر يدل على طلب: اقرأْ – اسمعْ.
الحروف أنواع منها: حروف الجر (من – إلى – عن – على – في – الباء – اللام)، وحروف العطف (و – ف – ثم – أو)، وحروف الاستفهام (هل – الهمزة).
نصيحة: إذا قبلت الكلمة «ال» فهي اسم، وإذا صلح قبلها «قد» أو «سوف» فهي فعل، وإذا لم تقبل هذا ولا ذاك فهي حرف غالباً.
جملة للتحليل: «ذهبَ أحمدُ إلى السوقِ»: ذهبَ (فعل) – أحمدُ (اسم) – إلى (حرف) – السوقِ (اسم).
تمرين إضافي: حلّل الجملة إلى اسم وفعل وحرف: «يجلسُ الطالبُ على الكرسيِّ».', 11),
  (null, 'b-l13', 'gram', 'الجملة الاسمية: المبتدأ والخبر', 'الجملة الاسمية تبدأ باسم. الاسم الأول هو المبتدأ، وما يُكمل المعنى هو الخبر، وكلاهما مرفوع.
مثال: «العِلْمُ نورٌ» العلمُ: مبتدأ، نورٌ: خبر.
أمثلة أخرى: السماءُ صافيةٌ – الشمسُ مشرقةٌ – الحديقةُ جميلةٌ – الطالبُ مجتهدٌ – الماءُ باردٌ.
سؤال يساعدك: المبتدأ هو ما نتحدث عنه، والخبر هو ما نقوله عنه. «الطالبُ مجتهدٌ»: نتحدث عن الطالب، ونقول عنه إنه مجتهد.
تمرين: كوّن ثلاث جمل اسمية عن مدرستك، وضع خطاً تحت المبتدأ وخطين تحت الخبر.
علامة رفع المبتدأ والخبر في الاسم المفرد الضمة: الولدُ نشيطٌ – البنتُ نشيطةٌ.
في المثنى علامة الرفع الألف: الولدانِ نشيطانِ – البنتانِ نشيطتانِ.
في جمع المذكر السالم علامة الرفع الواو: المعلمونَ مخلصونَ – اللاعبونَ فائزونَ.
يطابق الخبر المبتدأ في العدد والجنس: الطالبُ مجتهدٌ – الطالبةُ مجتهدةٌ – الطالبانِ مجتهدانِ – الطالباتُ مجتهداتٌ.
قد يأتي المبتدأ ضميراً: «أنا طالبٌ» – «نحنُ متعاونونَ» – «هي معلمةٌ».
وقد يأتي اسم إشارة: «هذا كتابٌ مفيدٌ» – «هذه حديقةٌ واسعةٌ».
تمرين إضافي: حوّل جملة «الطالبُ مجتهدٌ» إلى المثنى والجمع والمؤنث، واضبط آخر كل كلمة.', 12),
  (null, 'b-l14', 'gram', 'الجملة الفعلية: الفعل والفاعل', 'الجملة الفعلية تبدأ بفعل، ثم الفاعل الذي قام بالفعل، وهو مرفوع.
مثال: «كتبَ الطالبُ الدرسَ» كتب: فعل، الطالبُ: فاعل، الدرسَ: مفعول به منصوب.
الفعل ثلاثة أنواع: ماضٍ حدث وانتهى (كتبَ)، ومضارع يحدث الآن (يكتبُ)، وأمر نطلب به (اكتبْ).
أمثلة: قرأَ محمدٌ القصةَ – يلعبُ الطفلُ بالكرةِ – شربَتِ القطةُ الحليبَ – يرسمُ أحمدُ شجرةً.
لتعرف الفاعل اسأل: من الذي فعل؟ «قرأ محمدٌ القصةَ»: من الذي قرأ؟ محمد، إذن هو الفاعل.
تمرين: حوّل الجملة الاسمية إلى فعلية: «الطفلُ ينامُ» ← «ينامُ الطفلُ».
علامة رفع الفاعل المفرد الضمة (فازَ اللاعبُ)، والمثنى الألف (فازَ اللاعبانِ)، وجمع المذكر السالم الواو (فازَ اللاعبونَ).
إذا كان الفاعل مؤنثاً أضفنا للفعل الماضي تاء التأنيث الساكنة: قرأَتْ مريمُ – نجحَتِ الطالبةُ. وفي المضارع نبدأ بالتاء: تقرأُ مريمُ.
الفعل يبقى مفرداً وإن كان الفاعل مثنى أو جمعاً: ذهبَ الطالبُ – ذهبَ الطالبانِ – ذهبَ الطلابُ.
المفعول به هو من وقع عليه الفعل، وهو منصوب: أكلَ الولدُ التفاحةَ – سقى الفلاحُ الزرعَ.
لتعرف المفعول به اسأل: ماذا؟ أو مَن؟ بعد الفعل والفاعل: أكلَ الولدُ ماذا؟ التفاحةَ.
قد يكون الفاعل ضميراً متصلاً بالفعل: كتبْتُ الدرسَ (التاء فاعل) – لعبْنا في الحديقةِ (نا فاعل).
تمرين إضافي: استخرج الفعل والفاعل والمفعول به: «رسمَتْ فاطمةُ وردةً» – «يقرأُ الطلابُ القصةَ».', 13),
  (null, 'b-l15', 'expr', 'الجملة المفيدة', 'الجملة المفيدة كلام تام يفهمه السامع: «الجوُّ جميلٌ اليوم».
لتكتب جملة جميلة: اختر كلمات صحيحة، ورتّبها ترتيباً سليماً، وأضف وصفاً: «الحديقةُ الواسعةُ مليئةٌ بالأزهارِ الملوّنةِ».
نستطيع أن نكبّر الجملة خطوة بخطوة: ذهبَ الولدُ ← ذهبَ الولدُ الصغيرُ ← ذهبَ الولدُ الصغيرُ إلى المدرسةِ ← ذهبَ الولدُ الصغيرُ إلى المدرسةِ صباحاً.
أضفنا صفة (الصغير)، ومكاناً (إلى المدرسة)، وزماناً (صباحاً).
تمرين: كبّر هذه الجمل بإضافة صفة ومكان وزمان: لعبَ الطفلُ – طارَ العصفورُ – قرأَتْ مريمُ.
الجملة لا تكون مفيدة إذا نقص منها شيء: «ذهبَ إلى» جملة ناقصة، و«ذهبَ أحمدُ إلى البيتِ» جملة مفيدة.
ترتيب الكلمات مهم: «الكتابَ قرأَ أحمدُ» غير مألوفة، والأفصح والأسهل: «قرأَ أحمدُ الكتابَ».
أدوات الربط تجعل الجمل أجمل: و (للجمع) – ثم (للترتيب مع مهلة) – لكنّ (للاستدراك) – لأنّ (للتعليل).
أمثلة: استيقظتُ مبكراً ثم صلّيتُ الفجرَ – الجوُّ باردٌ لكنّ الشمسَ مشرقةٌ – أحبُّ القراءةَ لأنّها تزيدُ معرفتي.
نستطيع وصف الشيء بالحواس: لونه (الوردة الحمراء) – صوته (العصفور المغرّد) – ملمسه (الصوف الناعم) – رائحته (الياسمين العطر).
تجنّب تكرار الكلمة نفسها في الجملة، واستبدلها بضمير: «رأيتُ القطةَ فأطعمتُها» بدل «فأطعمتُ القطةَ».
تمرين إضافي: صل الجملتين بأداة ربط مناسبة: «ذاكرتُ دروسي» و«نجحتُ بتفوقٍ».', 14),
  (null, 'b-l16', 'expr', 'كتابة الفقرة', 'الفقرة مجموعة جمل تدور حول فكرة واحدة: جملة رئيسية في البداية، ثم جمل توضّحها بالأمثلة، ثم جملة ختامية.
خطوات كتابة الفقرة: اختر الفكرة ← اكتب الجملة الرئيسية ← أضف ثلاث جمل توضيحية ← اختم بجملة تلخّص شعورك أو رأيك.
مثال: «أمي نبعُ الحنانِ في بيتنا. تسهرُ على راحتنا، وتعدُّ لنا الطعام اللذيذ، وتساعدني في دروسي كل مساء. أحبُّكِ يا أمي.»
راجع فقرتك: هل كل الجمل عن الفكرة نفسها؟ هل استخدمت علامات الترقيم؟ هل كتبت الكلمات بإملاء صحيح؟
تمرين: اكتب فقرة من خمس جمل عن «أمّي»، وفقرة أخرى عن «مدرستي».
قبل الكتابة اجمع أفكارك في خريطة صغيرة: اكتب الموضوع في الوسط، وحوله الأفكار والكلمات التي تخطر في بالك.
بداية الفقرة يجب أن تجذب القارئ، مثل سؤال: «هل تخيّلتَ يوماً مدرسةً بلا معلم؟» أو وصف: «في صباحٍ مشرقٍ…».
نترك مسافة صغيرة في أول سطر الفقرة، ونستخدم الفاصلة بين الجمل المترابطة، والنقطة في نهاية الفكرة.
مثال ثانٍ عن «مدرستي»: «مدرستي بيتي الثاني. فيها فصولٌ واسعةٌ نظيفةٌ، ومكتبةٌ مليئةٌ بالكتبِ المفيدةِ، وملعبٌ نلعبُ فيه وقتَ الفسحةِ. أحبُّ مدرستي وأحافظُ عليها.»
كلمات تساعدك على الترتيب: أولاً – ثانياً – بعد ذلك – وأخيراً.
بعد الكتابة اقرأ فقرتك بصوت مسموع؛ فالأذن تكتشف الأخطاء التي لا تراها العين.
تمرين إضافي: اكتب فقرة عن «يوم ممطر» تبدأ بسؤال، وتستخدم فيها كلمتي «أولاً» و«أخيراً».', 15),
  (null, 'b-l17', 'review', 'كيف تستعد للاختبار؟', 'راجع الدروس بانتظام كل يوم قليلاً، وحُلّ الاختبارات التفاعلية أكثر من مرة حتى تصل إلى الدرجة الكاملة.
اقرأ السؤال كاملاً قبل الإجابة، وراجع إجاباتك قبل التسليم، ثم اقرأ التغذية الراجعة لتتعلم من أخطائك.
اصنع لنفسك جدولاً صغيراً: يوم للحروف والحركات، ويوم للإملاء، ويوم للقواعد، ويوم للقراءة.
نَمْ مبكراً قبل الاختبار، وتناول فطوراً جيداً، واطمئن؛ فالاختبار فرصة لتعرف ما تعلّمته.
إذا لم تعرف إجابة سؤال، انتقل للسؤال التالي ثم عُد إليه في النهاية.
استخدم بطاقات المراجعة: اكتب القاعدة على وجه البطاقة ومثالاً على ظهرها، واختبر نفسك بها.
علّم غيرك ما تعلّمته؛ اشرح الدرس لأخيك أو صديقك، فالشرح أقوى طرق التثبيت.
ركّز على أخطائك السابقة: افتح نتائج الاختبارات في لوحتك، وراجع الأسئلة التي أخطأت فيها.
وزّع وقت الاختبار: اقرأ كل الأسئلة أولاً، وابدأ بالأسهل، واترك دقائق في النهاية للمراجعة.
في أسئلة الاختيار من متعدد: احذف الإجابات الخاطئة الواضحة أولاً، ثم اختر من الباقي.
في أسئلة الإملاء: اكتب الكلمة على ورقة جانبية بأكثر من شكل، واختر الشكل الذي تراه صحيحاً.
تذكّر: النقاط والأوسمة في المنصة تكافئ اجتهادك، وكل محاولة جديدة تقرّبك من الدرجة الكاملة.', 16),
  (null, 'b-l18', 'hw', 'كيف تحل واجبك المنزلي؟', 'افتح قسم «الواجبات» في لوحتك، واقرأ المطلوب جيداً، ثم اكتب إجابتك وسلّمها قبل الموعد المحدد.
يمكنك أن تكتب إجابتك، أو أن تصوّر حلّك من الكراسة بالكاميرا وترفقه مع الواجب.
سيصحح الأستاذ واجبك ويضع لك درجة وملاحظة، وتحصل على نقاط إضافية مع كل واجب متميز.
خطوات الحل: اقرأ المطلوب مرتين ← حلّ في الكراسة أولاً ← راجع الإملاء ← سلّم الواجب ← اقرأ ملاحظة الأستاذ بعد التصحيح.
اختر مكاناً هادئاً جيد الإضاءة، وجهّز أدواتك قبل البدء: الكراسة والقلم والممحاة.
قسّم الواجب الطويل إلى أجزاء صغيرة، وخذ استراحة قصيرة بين كل جزء وآخر.
إذا لم تفهم سؤالاً، راجع الدرس المرتبط به في المنصة، أو أرسل رسالة للأستاذ من قسم «الرسائل».
عند تصوير الحل: صوّر في ضوء جيد، واجعل الصفحة مستوية وواضحة، وتأكد أن اسمك مكتوب عليها.
اكتب بخط واضح ومرتب، واهتم بالإملاء والنقاط وعلامات الترقيم؛ فالترتيب جزء من الدرجة.
الواجب المتأخر يقلّ تقديره، فانظر إلى موعد التسليم في لوحتك وخطّط له من أول يوم.
بعد التصحيح: صحّح أخطاءك في الكراسة، واكتب الكلمة الخاطئة صحيحة ثلاث مرات حتى تثبت.', 17)
on conflict (legacy_id) where tenant_id is null do update set section = excluded.section, title = excluded.title, body = excluded.body, sort = excluded.sort;
insert into public.quizzes (tenant_id, legacy_id, section, title, questions, passage, strict_grading, lesson_id) values
  (null, 'b-q1', 'found', 'اختبار الحروف والحركات', '[{"t":"mcq","q":"ما الحرف الذي يأتي بعد حرف الباء في الترتيب الهجائي؟","o":["الثاء","التاء","الجيم","الحاء"],"a":1},{"t":"mcq","q":"كم عدد حروف الهجاء العربية؟","o":["26 حرفاً","28 حرفاً","29 حرفاً","30 حرفاً"],"a":1},{"t":"tf","q":"كلمة «كَتَبَ» كل حروفها مفتوحة.","a":true},{"t":"match","q":"صِل كل حركة بشكلها:","p":[["الفتحة","ـَ"],["الضمة","ـُ"],["الكسرة","ـِ"],["السكون","ـْ"]]},{"t":"fill","q":"المدّ بالألف يأتي بعد حرف عليه ____ .","a":"فتحة","alts":["الفتحة"]},{"t":"tf","q":"التنوين نون نسمعها ونكتبها في آخر الاسم.","a":false,"why":"التنوين نون ساكنة نسمعها ولا نكتبها."}]'::jsonb, null, false, null),
  (null, 'b-q2', 'read', 'القراءة والفهم: العصفور المجتهد', '[{"t":"mcq","q":"متى خرج العصفور من عشّه؟","o":["في المساء","في الصباح الباكر","في الظهيرة","في الليل"],"a":1},{"t":"tf","q":"شرب العصفور من النهر.","a":false,"why":"شرب من النافورة في الحديقة."},{"t":"mcq","q":"ماذا جمع العصفور؟","o":["حبّات القمح","أوراق الشجر","قطع الخبز","الأزهار"],"a":0},{"t":"fill","q":"قالت الأم: «فمن جدَّ ____».","a":"وجد"},{"t":"mcq","q":"ما مضادّ كلمة «فرحت»؟","o":["سعدت","حزنت","ضحكت","نامت"],"a":1}]'::jsonb, 'خرجَ العصفورُ الصغيرُ من عُشِّه في الصباحِ الباكرِ، فرأى الشمسَ تُشرقُ خلفَ الجبلِ. طارَ إلى الحديقةِ وشربَ من النافورةِ، ثم جمعَ حبّاتِ القمحِ وعادَ بها إلى أمِّه. فرحتِ الأمُّ وقالت: أحسنتَ يا صغيري، فمن جدَّ وجدَ.', false, null),
  (null, 'b-q3', 'spell', 'اختبار الإملاء: التاء واللام والهمزة', '[{"t":"mcq","q":"اختر الكتابة الصحيحة:","o":["مدرسه","مدرسة","مدرست","مدرسا"],"a":1},{"t":"mcq","q":"الكلمة التي تنتهي بتاء مفتوحة هي:","o":["شجرة","بنات","فاطمة","حديقة"],"a":1},{"t":"tf","q":"تُكتب همزة «أَكَلَ» فوق الألف لأنها مفتوحة.","a":true},{"t":"match","q":"صنّف اللام في كل كلمة:","p":[["الشمس","لام شمسية"],["القمر","لام قمرية"],["النور","لام شمسية"]]},{"t":"fill","q":"أكمل بالحرف المناسب (ة أو ت): «ذهبَـ__ البنتُ إلى المدرسة». اكتب الحرف فقط.","a":"ت"},{"t":"mcq","q":"اختر الصحيح: «الأولاد ____ إلى المسجد».","o":["ذهبو","ذهبوا","ذهبُ","ذهبوو"],"a":1}]'::jsonb, null, true, null),
  (null, 'b-q4', 'gram', 'القواعد: أقسام الكلام والجملة', '[{"t":"mcq","q":"كلمة «يلعبُ» هي:","o":["اسم","فعل","حرف"],"a":1},{"t":"match","q":"صِل كل كلمة بنوعها:","p":[["قلمٌ","اسم"],["كتبَ","فعل"],["في","حرف"]]},{"t":"tf","q":"«الشمسُ مشرقةٌ» جملة اسمية.","a":true},{"t":"order","q":"رتّب الكلمات لتكوّن جملة مفيدة:","w":["يقرأُ","الطالبُ","الدرسَ"],"alts":[["الطالبُ","يقرأُ","الدرسَ"]]},{"t":"mcq","q":"المبتدأ في جملة «العلمُ نورٌ» هو:","o":["نورٌ","العلمُ"],"a":1},{"t":"fill","q":"الخبر في جملة «الحديقةُ جميلةٌ» هو ____ .","a":"جميلة"}]'::jsonb, null, false, null),
  (null, 'b-q5', 'expr', 'التعبير: بناء الجمل', '[{"t":"order","q":"رتّب لتكوّن جملة:","w":["أحبُّ","لغتي","العربيةَ"]},{"t":"order","q":"رتّب لتكوّن جملة:","w":["نظّفَ","أحمدُ","غرفتَه","صباحاً"],"alts":[["أحمدُ","نظّفَ","غرفتَه","صباحاً"]]},{"t":"mcq","q":"أفضل جملة رئيسية لفقرة عن الأم:","o":["الأم","أمي هي نبع الحنان في بيتنا.","ذهبت أمي","أمي أمي أمي"],"a":1},{"t":"tf","q":"تبدأ الفقرة الجيدة بجملة رئيسية توضّح فكرتها.","a":true}]'::jsonb, null, false, null),
  (null, 'b-q6', 'review', 'مراجعة شاملة', '[{"t":"mcq","q":"الكلمة التي فيها مدّ بالياء:","o":["باب","فيل","تُوت","قلم"],"a":1},{"t":"tf","q":"الحروف «ا د ذ ر ز و» لا تتصل بما بعدها.","a":true},{"t":"fill","q":"الفعل في جملة «كتبَ الطالبُ الدرسَ» هو ____ .","a":"كتب"},{"t":"mcq","q":"كلمة «السماء» تبدأ بلام:","o":["قمرية","شمسية"],"a":1},{"t":"order","q":"رتّب:","w":["العلمُ","نورٌ"]}]'::jsonb, null, false, null),
  (null, 'b-lq1', 'found', 'اختبار: الحروف الهجائية العربية', '[{"t":"mcq","q":"ما الحرف الأول في الحروف الهجائية؟","o":["الباء","الألف","التاء","الياء"],"a":1},{"t":"mcq","q":"الحرف الذي فوقه ثلاث نقاط هو:","o":["التاء","الثاء","الباء","النون"],"a":1},{"t":"tf","q":"حرف الباء له نقطة واحدة من أسفل.","a":true},{"t":"match","q":"صِل كل حرف بعدد نقاطه:","p":[["ب","نقطة واحدة"],["ت","نقطتان"],["ث","ثلاث نقاط"]]},{"t":"order","q":"رتّب الحروف حسب ترتيبها الهجائي:","w":["أ","ب","ت","ث"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l1')),
  (null, 'b-lq2', 'found', 'اختبار: الحركات القصيرة: الفتحة والضمة والكسرة', '[{"t":"mcq","q":"الحركة التي تُكتب خطاً صغيراً تحت الحرف هي:","o":["الفتحة","الضمة","الكسرة","السكون"],"a":2},{"t":"mcq","q":"الحرف في «بُ» عليه:","o":["فتحة","ضمة","كسرة"],"a":1},{"t":"tf","q":"السكون يعني أن الحرف ساكن بلا حركة.","a":true},{"t":"match","q":"صِل كل حرف بحركته:","p":[["بَ","فتحة"],["بُ","ضمة"],["بِ","كسرة"],["بْ","سكون"]]},{"t":"fill","q":"الحركة التي تُكتب فوق الحرف على شكل واو صغيرة هي ____ .","a":"الضمة","alts":["ضمة"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l2')),
  (null, 'b-lq3', 'found', 'اختبار: المدود: الألف والواو والياء', '[{"t":"mcq","q":"في كلمة «بَاب» مدّ بـ:","o":["الألف","الواو","الياء"],"a":0},{"t":"mcq","q":"الكلمة التي فيها مدّ بالواو هي:","o":["فِيل","نُور","بَاب","قَلَم"],"a":1},{"t":"tf","q":"المدّ بالياء يأتي بعد حرف مكسور.","a":true},{"t":"match","q":"صِل كل كلمة بنوع المدّ فيها:","p":[["فِيل","مدّ بالياء"],["تُوت","مدّ بالواو"],["سَاق","مدّ بالألف"]]},{"t":"fill","q":"المدّ بالواو يأتي بعد حرف عليه ____ .","a":"ضمة","alts":["الضمة"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l3')),
  (null, 'b-lq4', 'found', 'اختبار: التنوين بأنواعه', '[{"t":"mcq","q":"كلمة «كتابٌ» فيها تنوين:","o":["فتح","ضم","كسر"],"a":1},{"t":"tf","q":"التنوين نون ساكنة نسمعها ولا نكتبها.","a":true},{"t":"mcq","q":"الكلمة المنوّنة بتنوين الكسر هي:","o":["قلماً","قلمٌ","قلمٍ"],"a":2},{"t":"match","q":"صِل كل كلمة بنوع التنوين:","p":[["بيتاً","تنوين فتح"],["بيتٌ","تنوين ضم"],["بيتٍ","تنوين كسر"]]},{"t":"tf","q":"التنوين يأتي في آخر الفعل.","a":false,"why":"التنوين علامة من علامات الاسم."}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l4')),
  (null, 'b-lq5', 'read', 'اختبار: قراءة المقاطع والكلمات', '[{"t":"mcq","q":"كم مقطعاً في كلمة «سَمَكٌ» (سَـ / مَـ / كٌ)؟","o":["مقطعان","ثلاثة مقاطع","أربعة مقاطع"],"a":1},{"t":"order","q":"رتّب المقاطع لتكوّن كلمة «حديقة»:","w":["حَـ","ـدِيـ","ـقَةٌ"]},{"t":"mcq","q":"المقطعان «قَـ / لَمٌ» يكوّنان كلمة:","o":["قَلَمٌ","عَلَمٌ","ظُلْمٌ"],"a":0},{"t":"tf","q":"عند القراءة نشير بإصبعنا تحت كل مقطع.","a":true},{"t":"order","q":"رتّب المقاطع لتكوّن كلمة «مكتبة»:","w":["مَكْـ","ـتَـ","ـبَةٌ"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l5')),
  (null, 'b-lq6', 'read', 'اختبار: القراءة المعبّرة والفهم', '[{"t":"mcq","q":"من ذهب مع سالم إلى السوق؟","o":["أمه","أبوه","أخوه"],"a":1},{"t":"mcq","q":"متى ذهب سالم إلى السوق؟","o":["يوم الجمعة","يوم السبت","في المساء"],"a":0},{"t":"mcq","q":"ماذا اشترى سالم؟","o":["قصة عن الفضاء","كتاباً عن الحيوانات","قلماً ملوناً"],"a":1},{"t":"tf","q":"القارئ الماهر يتوقف عند النقطة.","a":true},{"t":"fill","q":"بعد القراءة نسأل: من؟ ماذا؟ أين؟ متى؟ و____؟","a":"لماذا"}]'::jsonb, 'ذهبَ سالمٌ إلى السوقِ مع أبيه يومَ الجمعةِ، واشترى كتاباً جميلاً عن الحيواناتِ. وفي البيتِ قرأَه بصوتٍ مسموعٍ، وتوقّفَ عند كلِّ نقطةٍ، فقال أبوه: أحسنتَ يا سالم!', false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l6')),
  (null, 'b-lq7', 'write', 'اختبار: رسم الحروف بخط النسخ', '[{"t":"tf","q":"خط النسخ هو الخط الذي نقرأ به الكتب.","a":true},{"t":"mcq","q":"من الحروف التي تنزل تحت السطر:","o":["ب","ج","ط","ك"],"a":1},{"t":"mcq","q":"عند الكتابة نمسك القلم:","o":["برفق","بقوة شديدة","بطرف إصبع واحد"],"a":0},{"t":"match","q":"أين يُكتب كل حرف؟","p":[["ع","ينزل تحت السطر"],["ط","فوق السطر"],["ن","ينزل تحت السطر"],["ف","فوق السطر"]]},{"t":"tf","q":"حرف الطاء ينزل تحت السطر.","a":false,"why":"الطاء تُكتب فوق السطر."}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l7')),
  (null, 'b-lq8', 'write', 'اختبار: أشكال الحرف في أول الكلمة ووسطها وآخرها', '[{"t":"mcq","q":"شكل حرف العين في وسط كلمة «شَعْر» هو:","o":["عـ","ـعـ","ـع","ع"],"a":1},{"t":"tf","q":"حرف الدال يتصل بما بعده.","a":false,"why":"الدال من الحروف التي لا تتصل بما بعدها: ا د ذ ر ز و."},{"t":"mcq","q":"أي هذه الحروف لا يتصل بما بعده؟","o":["ب","ر","س","م"],"a":1},{"t":"match","q":"صِل كل كلمة بموقع العين فيها:","p":[["عَلَم","في أول الكلمة"],["شَعْر","في وسط الكلمة"],["شَمْع","في آخر الكلمة"]]},{"t":"fill","q":"الحروف التي لا تتصل بما بعدها: ا، د، ذ، ر، ز، ____ .","a":"و","alts":["الواو"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l8')),
  (null, 'b-lq9', 'spell', 'اختبار: التاء المربوطة والتاء المفتوحة', '[{"t":"mcq","q":"اختر الكلمة المنتهية بتاء مربوطة:","o":["بنت","شجرة","بيت","كتبتْ"],"a":1},{"t":"tf","q":"التاء المربوطة تُنطق هاءً عند الوقوف.","a":true},{"t":"match","q":"صنّف التاء في كل كلمة:","p":[["مدرسة","تاء مربوطة"],["بنات","تاء مفتوحة"],["فاطمة","تاء مربوطة"],["بيت","تاء مفتوحة"]]},{"t":"fill","q":"أكمل بالتاء المناسبة: «حديقـ__ جميلة». اكتب الحرف فقط.","a":"ة"},{"t":"mcq","q":"«كتبَـ__ البنتُ الدرسَ» — الحرف المناسب:","o":["ة","ت","ه"],"a":1}]'::jsonb, null, true, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l9')),
  (null, 'b-lq10', 'spell', 'اختبار: اللام الشمسية واللام القمرية', '[{"t":"mcq","q":"اللام في كلمة «الشَّمْس»:","o":["قمرية","شمسية"],"a":1},{"t":"mcq","q":"اللام في كلمة «القَمَر»:","o":["قمرية","شمسية"],"a":0},{"t":"tf","q":"اللام الشمسية تُكتب ولا تُنطق.","a":true},{"t":"match","q":"صنّف اللام في كل كلمة:","p":[["الكتاب","لام قمرية"],["النور","لام شمسية"],["الباب","لام قمرية"],["الدرس","لام شمسية"]]},{"t":"tf","q":"يُشدَّد الحرف الذي بعد اللام القمرية.","a":false,"why":"الحرف المشدّد يأتي بعد اللام الشمسية."}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l10')),
  (null, 'b-lq11', 'spell', 'اختبار: الهمزة في أول الكلمة', '[{"t":"mcq","q":"اختر الكتابة الصحيحة:","o":["أَكَلَ","اَكَلَ","إِكَلَ"],"a":0},{"t":"mcq","q":"همزة القطع المكسورة تُكتب:","o":["فوق الألف","تحت الألف"],"a":1},{"t":"tf","q":"همزة الوصل تُنطق في أول الكلام فقط ولا تُكتب.","a":true},{"t":"mcq","q":"الكلمة التي تبدأ بهمزة وصل:","o":["أُمّ","اِسْم","أَكَلَ","إِسْلام"],"a":1},{"t":"match","q":"صنّف الهمزة في أول كل كلمة:","p":[["أُمّ","همزة قطع"],["اِبْن","همزة وصل"],["إِسْلام","همزة قطع"],["اسْتَمَعَ","همزة وصل"]]}]'::jsonb, null, true, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l11')),
  (null, 'b-lq12', 'gram', 'اختبار: أقسام الكلام: الاسم والفعل والحرف', '[{"t":"mcq","q":"كلمة «قطّة» هي:","o":["اسم","فعل","حرف"],"a":0},{"t":"mcq","q":"كلمة «يكتبُ» هي:","o":["اسم","فعل","حرف"],"a":1},{"t":"mcq","q":"كلمة «على» هي:","o":["اسم","فعل","حرف"],"a":2},{"t":"match","q":"صِل كل كلمة بنوعها:","p":[["وردة","اسم"],["اكتبْ","فعل"],["من","حرف"]]},{"t":"tf","q":"الفعل يدل على حدث مرتبط بزمن.","a":true}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l12')),
  (null, 'b-lq13', 'gram', 'اختبار: الجملة الاسمية: المبتدأ والخبر', '[{"t":"mcq","q":"الجملة الاسمية تبدأ بـ:","o":["اسم","فعل"],"a":0},{"t":"mcq","q":"المبتدأ في جملة «السماءُ صافيةٌ» هو:","o":["السماءُ","صافيةٌ"],"a":0},{"t":"fill","q":"الخبر في جملة «الشمسُ مشرقةٌ» هو ____ .","a":"مشرقة"},{"t":"tf","q":"المبتدأ والخبر مرفوعان.","a":true},{"t":"order","q":"رتّب لتكوّن جملة اسمية:","w":["المدرسةُ","نظيفةٌ"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l13')),
  (null, 'b-lq14', 'gram', 'اختبار: الجملة الفعلية: الفعل والفاعل', '[{"t":"mcq","q":"الجملة الفعلية تبدأ بـ:","o":["اسم","فعل"],"a":1},{"t":"mcq","q":"الفاعل في جملة «كتبَ الطالبُ الدرسَ» هو:","o":["كتبَ","الطالبُ","الدرسَ"],"a":1},{"t":"mcq","q":"المفعول به في جملة «كتبَ الطالبُ الدرسَ» هو:","o":["كتبَ","الطالبُ","الدرسَ"],"a":2},{"t":"tf","q":"الفاعل مرفوع.","a":true},{"t":"order","q":"رتّب لتكوّن جملة فعلية:","w":["قرأَ","محمدٌ","القصةَ"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l14')),
  (null, 'b-lq15', 'expr', 'اختبار: الجملة المفيدة', '[{"t":"mcq","q":"أي مما يلي جملة مفيدة؟","o":["الجوُّ جميلٌ اليوم","الجوُّ في","جميلٌ اليوم في"],"a":0},{"t":"order","q":"رتّب لتكوّن جملة مفيدة:","w":["الحديقةُ","مليئةٌ","بالأزهارِ"]},{"t":"tf","q":"الجملة المفيدة كلام تام يفهمه السامع.","a":true},{"t":"mcq","q":"اختر الوصف المناسب: «الحديقةُ ____ مليئةٌ بالأزهار»","o":["الواسعةُ","يكتبُ","على"],"a":0},{"t":"order","q":"رتّب لتكوّن جملة مفيدة:","w":["يحبُّ","الطفلُ","أمَّه"],"alts":[["الطفلُ","يحبُّ","أمَّه"]]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l15')),
  (null, 'b-lq16', 'expr', 'اختبار: كتابة الفقرة', '[{"t":"mcq","q":"تبدأ الفقرة الجيدة بـ:","o":["جملة رئيسية","جملة ختامية","مثال"],"a":0},{"t":"tf","q":"الفقرة مجموعة جمل تدور حول أفكار كثيرة مختلفة.","a":false,"why":"الفقرة تدور حول فكرة واحدة."},{"t":"mcq","q":"أين تأتي الجملة الختامية؟","o":["في أول الفقرة","في وسطها","في آخرها"],"a":2},{"t":"order","q":"رتّب جمل الفقرة ترتيباً صحيحاً:","w":["أمي نبعُ الحنانِ في بيتنا.","تسهرُ على راحتنا وتعدُّ لنا الطعام.","أحبُّكِ يا أمي."]},{"t":"fill","q":"الجمل التي تأتي بعد الجملة الرئيسية توضّحها بـ____ .","a":"الأمثلة","alts":["أمثلة"]}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l16')),
  (null, 'b-lq17', 'review', 'اختبار: كيف تستعد للاختبار؟', '[{"t":"tf","q":"الأفضل أن أراجع الدروس كلها في ليلة الاختبار فقط.","a":false,"why":"المراجعة المنتظمة كل يوم أفضل."},{"t":"mcq","q":"قبل أن أجيب عن السؤال يجب أن:","o":["أقرأ السؤال كاملاً","أجيب بسرعة دون قراءة"],"a":0},{"t":"tf","q":"التغذية الراجعة تساعدني على التعلم من أخطائي.","a":true},{"t":"mcq","q":"إذا حصلت على درجة منخفضة:","o":["أراجع الدرس ثم أعيد الاختبار","أترك الدرس"],"a":0}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l17')),
  (null, 'b-lq18', 'hw', 'اختبار: كيف تحل واجبك المنزلي؟', '[{"t":"mcq","q":"أين أجد واجباتي؟","o":["في قسم الواجبات في لوحتي","في الصفحة الرئيسية فقط"],"a":0},{"t":"tf","q":"يجب تسليم الواجب قبل الموعد المحدد.","a":true},{"t":"mcq","q":"من يصحح الواجب ويضع الدرجة؟","o":["الأستاذ","الطالب نفسه"],"a":0},{"t":"tf","q":"يمكنني تصوير حلّي من الكراسة وإرساله مع الواجب.","a":true}]'::jsonb, null, false, (select id from public.lessons where tenant_id is null and legacy_id = 'b-l18'))
on conflict (legacy_id) where tenant_id is null do update set section = excluded.section, title = excluded.title, questions = excluded.questions, passage = excluded.passage, strict_grading = excluded.strict_grading, lesson_id = excluded.lesson_id;
commit;

-- ===== supabase/migrations/0004_quiz_paper.sql =====
-- =====================================================================
-- Migration 0004: إخفاء مفاتيح الإجابات عن الطلاب
-- عمود questions يحوي الإجابات الصحيحة، فلا يُقرأ مباشرة إلا عبر دوال:
--   quiz_paper(quiz, tenant)  ورقة الأسئلة بلا إجابات (لأي عضو في الجهة)
--   quiz_full(quiz)           الاختبار كاملاً للكادر والمدير العام فقط
-- =====================================================================

revoke select on public.quizzes from anon, authenticated;
grant select (id, tenant_id, legacy_id, section, title, points, hidden, lesson_id,
              passage, strict_grading, created_by, created_at, updated_at)
  on public.quizzes to authenticated;

-- ورقة الأسئلة: خيارات الاختيار من متعدد كما هي، وكلمات الترتيب وطرف التوصيل الأيسر مخلوطة
create or replace function public.quiz_paper(p_quiz uuid, p_tenant uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  qz  public.quizzes;
  q   jsonb;
  out jsonb := '[]'::jsonb;
  item jsonb;
begin
  if not (public.is_member(p_tenant) or public.is_super_admin()) then
    raise exception 'not a member of this tenant' using errcode = '42501';
  end if;
  select * into qz from public.quizzes
   where id = p_quiz and (tenant_id is null or tenant_id = p_tenant)
     and (not hidden or public.is_staff(p_tenant) or public.is_super_admin());
  if not found then
    raise exception 'quiz not found' using errcode = 'P0002';
  end if;

  for q in select value from jsonb_array_elements(qz.questions) loop
    item := jsonb_build_object('t', q ->> 't', 'q', q ->> 'q');
    case q ->> 't'
      when 'mcq' then
        item := item || jsonb_build_object('o', q -> 'o');
      when 'order' then
        -- كل كلمة مع فهرسها الأصلي؛ الإجابة = مصفوفة الفهارس بالترتيب الذي يختاره الطالب
        item := item || jsonb_build_object('w', (
          select jsonb_agg(jsonb_build_object('i', o - 1, 'w', w) order by random())
          from jsonb_array_elements(q -> 'w') with ordinality as x(w, o)));
      when 'match' then
        item := item || jsonb_build_object(
          'left',  (select jsonb_agg(p -> 0 order by o) from jsonb_array_elements(q -> 'p') with ordinality as x(p, o)),
          'right', (select jsonb_agg(p -> 1 order by random()) from jsonb_array_elements(q -> 'p') as x(p)));
      else
        null;
    end case;
    out := out || jsonb_build_array(item);
  end loop;

  return jsonb_build_object('id', qz.id, 'title', qz.title, 'section', qz.section,
                            'passage', qz.passage, 'points', qz.points, 'questions', out);
end;
$$;

create or replace function public.quiz_full(p_quiz uuid)
returns setof public.quizzes language sql stable security definer set search_path = public as $$
  select q.* from public.quizzes q
  where q.id = p_quiz
    and (public.is_super_admin()
         or (q.tenant_id is null and exists (
               select 1 from public.memberships m
               where m.user_id = auth.uid() and m.status = 'active'
                 and m.role in ('tenant_admin', 'supervisor', 'teacher')))
         or (q.tenant_id is not null and public.is_staff(q.tenant_id)));
$$;

revoke all on function public.quiz_paper(uuid, uuid) from public, anon;
grant execute on function public.quiz_paper(uuid, uuid) to authenticated;
revoke all on function public.quiz_full(uuid) from public, anon;
grant execute on function public.quiz_full(uuid) to authenticated;

commit;
