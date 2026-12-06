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
