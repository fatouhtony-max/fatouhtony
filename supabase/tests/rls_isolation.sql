-- اختبار عزل الجهات والصلاحيات. يُشغَّل بعد الترحيل على قاعدة اختبار:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/rls_isolation.sql
-- أي فشل يوقف التشغيل برسالة FAIL.
\set ON_ERROR_STOP 1
set client_min_messages = notice;
\pset tuples_only on
\pset format unaligned

create function public.t_ok(cond boolean, name text) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'FAIL: %', name; end if;
  raise notice 'PASS: %', name;
end $$;

create function public.t_fails(stmt text, name text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'PASS: % (%)', name, sqlerrm;
    return;
  end;
  raise exception 'FAIL: % — the statement was allowed', name;
end $$;

-- ينجح إذا أعاد الاستعلام صفر صفوف أو رُفض بالصلاحيات (الزائر بعد 0005)
create function public.t_none(stmt text, name text) returns void language plpgsql as $$
declare n bigint;
begin
  begin
    execute 'select count(*) from (' || stmt || ') q' into n;
  exception when insufficient_privilege then
    raise notice 'PASS: % (denied)', name;
    return;
  end;
  if n <> 0 then raise exception 'FAIL: % — % rows visible', name, n; end if;
  raise notice 'PASS: % (0 rows)', name;
end $$;

-- ---------------------------------------------------------------- الإعداد
-- المستخدمون
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000001', 'super@x.sa',    '{"full_name":"المدير العام"}'),
  ('00000000-0000-0000-0000-00000000000a', 'adminA@x.sa',   '{"full_name":"مدير أ"}'),
  ('00000000-0000-0000-0000-00000000000b', 'teacherA@x.sa', '{"full_name":"معلم أ"}'),
  ('00000000-0000-0000-0000-00000000000c', 's1A@x.sa',      '{"full_name":"طالب أ1"}'),
  ('00000000-0000-0000-0000-00000000000d', 's2A@x.sa',      '{"full_name":"طالب أ2"}'),
  ('00000000-0000-0000-0000-00000000000e', 'gA@x.sa',       '{"full_name":"ولي أمر أ1"}'),
  ('00000000-0000-0000-0000-0000000000b1', 'adminB@x.sa',   '{"full_name":"مدير ب"}'),
  ('00000000-0000-0000-0000-0000000000b2', 'sB@x.sa',       '{"full_name":"طالب ب"}');
update public.profiles set is_super_admin = true where id = '00000000-0000-0000-0000-000000000001';

insert into public.tenants (id, slug, name) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'imtiyaz', 'منصة الامتياز'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'alnoor',  'مدارس النور');

insert into public.memberships (tenant_id, user_id, role) values
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000a', 'tenant_admin'),
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000b', 'teacher'),
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000c', 'student'),
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000d', 'student'),
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000e', 'guardian'),
  ('bbbbbbbb-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b1', 'tenant_admin'),
  ('bbbbbbbb-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b2', 'student');
insert into public.guardians (tenant_id, guardian_id, student_id) values
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000e', '00000000-0000-0000-0000-00000000000c');

insert into public.lessons (id, tenant_id, section, title, body) values
  ('11111111-0000-0000-0000-000000000000', null, 'found', 'درس مركزي', 'محتوى'),
  ('11111111-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'found', 'درس الجهة أ', ''),
  ('11111111-0000-0000-0000-0000000000b0', 'bbbbbbbb-0000-0000-0000-000000000000', 'found', 'درس الجهة ب', '');

insert into public.quizzes (id, tenant_id, section, title, points, questions) values
  ('22222222-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'found', 'اختبار أ', 10,
   '[{"t":"mcq","q":"؟","o":["أ","ب","ج"],"a":1},
     {"t":"tf","q":"؟","a":true},
     {"t":"fill","q":"؟","a":"فتحة"},
     {"t":"match","q":"؟","p":[["الفتحة","ـَ"],["الضمة","ـُ"]]},
     {"t":"order","q":"رتّب","w":["يقرأُ","الطالبُ","الدرسَ"],"alts":[["الطالبُ","يقرأُ","الدرسَ"]]}]');

insert into public.assignments (id, tenant_id, title) values
  ('33333333-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'واجب أ');
insert into public.announcements (tenant_id, title) values
  ('bbbbbbbb-0000-0000-0000-000000000000', 'إعلان سري للجهة ب');
insert into storage.objects (bucket_id, name, owner) values
  ('tenant-files', 'aaaaaaaa-0000-0000-0000-000000000000/lesson.pdf', '00000000-0000-0000-0000-00000000000b');

-- ---------------------------------------------------------------- طالب الجهة ب
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', true);
set local role authenticated;
select t_ok((select count(*) from tenants) = 1, 'طالب ب يرى جهته فقط');
select t_ok((select count(*) from lessons where tenant_id = 'aaaaaaaa-0000-0000-0000-000000000000') = 0, 'طالب ب لا يرى دروس الجهة أ');
select t_ok((select count(*) from lessons where tenant_id is null) >= 19, 'طالب ب يرى الدروس المركزية (18 مستوردة + 1)');
select t_ok((select count(*) from quizzes where tenant_id is not null) = 0, 'طالب ب لا يرى اختبار الجهة أ');
select t_ok((select count(*) from profiles where id = '00000000-0000-0000-0000-00000000000c') = 0, 'طالب ب لا يرى بيانات طالب أ');
select t_ok((select count(*) from storage.objects) = 0, 'طالب ب لا يقرأ ملفات الجهة أ');
select t_fails($$insert into messages (tenant_id, sender_id, recipient_id, body)
  values ('aaaaaaaa-0000-0000-0000-000000000000', auth.uid(), '00000000-0000-0000-0000-00000000000c', 'مرحبا')$$,
  'طالب ب لا يراسل طالباً في الجهة أ');
select t_fails($$select submit_attempt('aaaaaaaa-0000-0000-0000-000000000000', '22222222-0000-0000-0000-00000000000a', '[]')$$,
  'طالب ب لا يحل اختبار الجهة أ');
commit;

-- ---------------------------------------------------------------- طالب أ1
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
set local role authenticated;
select t_ok((select count(*) from announcements) = 0, 'طالب أ لا يرى إعلانات الجهة ب');
select t_ok((submit_attempt('aaaaaaaa-0000-0000-0000-000000000000', '22222222-0000-0000-0000-00000000000a',
   '[1, true, " فَتْحَة! ", {"0":"ـَ","1":"ـُ"}, [1,0,2]]') ->> 'score')::numeric = 5, 'التصحيح في الخادم: 5 من 5 مع تجاهل التشكيل والترقيم');
select t_ok((submit_attempt('aaaaaaaa-0000-0000-0000-000000000000', '22222222-0000-0000-0000-00000000000a',
   '[0, false, "كسرة", ["ـُ","ـَ"], [2,1,0]]') ->> 'score')::numeric = 0, 'إجابات خاطئة = صفر');
select t_ok((submit_attempt('aaaaaaaa-0000-0000-0000-000000000000', '22222222-0000-0000-0000-00000000000a',
   '[null, null, null, ["ـَ","ـِ"], null]') ->> 'score')::numeric = 0.5, 'التوصيل يعطي درجة جزئية (نصف)');
select t_ok((submit_attempt('aaaaaaaa-0000-0000-0000-000000000000', '22222222-0000-0000-0000-00000000000a',
   '[null, null, null, null, [1,0,2]]') ->> 'score')::numeric = 1, 'الترتيب يقبل الترتيب البديل');
select t_ok((submit_attempt('aaaaaaaa-0000-0000-0000-000000000000', '22222222-0000-0000-0000-00000000000a',
   '[1, true, "فتحة", ["ـَ","ـُ"], [1,0,2]]') -> 'per' -> 3 ->> 'right') = 'الفتحة ← ـَ، الضمة ← ـُ', 'النتيجة تعرض الإجابة الصحيحة لكل سؤال');
select t_ok((select sum(amount) from points_ledger) = 23, 'النقاط مُنحت تلقائياً بنسبة الدرجة');
select t_fails($$insert into attempts (tenant_id, student_id, quiz_id, score, total)
  values ('aaaaaaaa-0000-0000-0000-000000000000', auth.uid(), '22222222-0000-0000-0000-00000000000a', 4, 4)$$,
  'الطالب لا يكتب محاولة بدرجة من عنده');
select t_fails($$insert into points_ledger (tenant_id, student_id, amount, reason)
  values ('aaaaaaaa-0000-0000-0000-000000000000', auth.uid(), 1000, 'غش')$$,
  'الطالب لا يمنح نفسه نقاطاً');
update tenants set name = 'مخترقة';
select t_ok((select name from tenants where slug = 'imtiyaz') = 'منصة الامتياز', 'الطالب لا يعدّل اسم الجهة');
update profiles set is_super_admin = true where id = auth.uid();
select t_ok(not is_super_admin(), 'الطالب لا يرقّي نفسه لمدير عام');
select t_fails($$insert into submissions (tenant_id, assignment_id, student_id, body, grade)
  values ('aaaaaaaa-0000-0000-0000-000000000000', '33333333-0000-0000-0000-00000000000a', auth.uid(), 'حلي', 100)$$,
  'الطالب لا يسلّم واجباً بدرجة');
insert into submissions (tenant_id, assignment_id, student_id, body)
  values ('aaaaaaaa-0000-0000-0000-000000000000', '33333333-0000-0000-0000-00000000000a', auth.uid(), 'حلي');
select t_ok((select count(*) from audit_log) = 0, 'الطالب لا يقرأ سجل العمليات');
select t_fails($$insert into audit_log (action, table_name) values ('x', 'y')$$, 'لا أحد يكتب في سجل العمليات مباشرة');
commit;

-- ---------------------------------------------------------------- طالب أ2
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', true);
set local role authenticated;
select t_ok((select count(*) from attempts) = 0, 'طالب لا يرى محاولات زميله');
select t_ok((select count(*) from submissions) = 0, 'طالب لا يرى تسليمات زميله');
select t_ok((select count(*) from tenant_leaderboard('aaaaaaaa-0000-0000-0000-000000000000')) = 1, 'لوحة الشرف تعرض الاسم والنقاط لأعضاء الجهة');
commit;

-- ---------------------------------------------------------------- ولي الأمر
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000e', true);
set local role authenticated;
select t_ok((select count(*) from attempts where student_id = '00000000-0000-0000-0000-00000000000c') = 5, 'ولي الأمر يرى محاولات ابنه');
select t_ok((select count(*) from attempts where student_id <> '00000000-0000-0000-0000-00000000000c') = 0, 'ولي الأمر لا يرى غير ابنه');
commit;

-- ---------------------------------------------------------------- معلم أ
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
set local role authenticated;
update submissions set grade = 95, feedback = 'ممتاز' where assignment_id = '33333333-0000-0000-0000-00000000000a';
select t_ok((select graded_at is not null from submissions limit 1), 'المعلم يصحّح الواجب');
select t_fails($$insert into memberships (tenant_id, user_id, role)
  values ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b2', 'tenant_admin')$$,
  'المعلم لا يعيّن مديراً للجهة');
select t_fails($$insert into lessons (tenant_id, section, title) values (null, 'found', 'تعديل المحتوى المركزي')$$,
  'المعلم لا يعدّل المحتوى المركزي');
insert into lessons (tenant_id, section, title) values ('aaaaaaaa-0000-0000-0000-000000000000', 'found', 'درس جديد من المعلم');
select t_ok(true, 'المعلم يضيف درساً لجهته');
commit;

-- ---------------------------------------------------------------- الطالب بعد التصحيح
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
set local role authenticated;
select t_fails($$update submissions set body = 'تعديل بعد التصحيح'$$, 'الطالب لا يعدّل حله بعد التصحيح');
commit;

-- ---------------------------------------------------------------- مدير الجهة أ
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
set local role authenticated;
update tenants set name = 'منصة الامتياز للتأسيس', status = 'suspended' where slug = 'imtiyaz';
select t_ok((select name = 'منصة الامتياز للتأسيس' and status = 'active' from tenants where slug = 'imtiyaz'),
  'مدير الجهة يغيّر الاسم ولا يغيّر الحالة');
select t_ok((select count(*) from audit_log) > 0 and (select count(*) from audit_log where tenant_id = 'bbbbbbbb-0000-0000-0000-000000000000') = 0,
  'مدير الجهة يرى سجل جهته فقط');
select t_fails($$select platform_stats()$$, 'مدير الجهة لا يرى إحصاءات المنصة');
commit;

-- ---------------------------------------------------------------- مدير الجهة ب
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', true);
set local role authenticated;
select t_fails($$insert into memberships (tenant_id, user_id, role)
  values ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b1', 'teacher')$$,
  'مدير ب لا يضيف نفسه للجهة أ');
select t_ok((select count(*) from submissions) = 0, 'مدير ب لا يرى تسليمات الجهة أ');
commit;

-- ---------------------------------------------------------------- المدير العام
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
set local role authenticated;
select t_ok((select count(*) from tenants) = 2, 'المدير العام يرى كل الجهات');
select t_ok((select (platform_stats() ->> 'tenants_total')::int) = 2, 'إحصاءات المنصة للمدير العام');
update tenants set status = 'suspended' where slug = 'alnoor';
commit;

-- ---------------------------------------------------------------- جهة موقوفة
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', true);
set local role authenticated;
select t_ok((select count(*) from tenants) = 0 and (select count(*) from announcements) = 0, 'إيقاف الجهة يقطع وصول أعضائها');
commit;

-- ---------------------------------------------------------------- زائر غير مسجّل
begin;
select set_config('request.jwt.claim.sub', '', true);
set local role anon;
select t_none('select 1 from lessons where tenant_id is not null', 'الزائر لا يرى دروس أي جهة');
select t_none('select 1 from tenants', 'الزائر غير المسجّل لا يرى الجهات');
select t_none('select 1 from quizzes where tenant_id is not null', 'الزائر لا يرى اختبارات أي جهة');
commit;

-- ---------------------------------------------------------------- دوال الواجهة
begin;
select set_config('request.jwt.claim.sub', '', true);
set local role anon;
select t_ok((select count(*) from tenant_public('imtiyaz')) = 1, 'صفحة دخول الجهة تعرض اسمها للزائر');
select t_ok((select count(*) from tenant_public('alnoor')) = 0, 'الجهة الموقوفة لا تظهر للزائر');
select t_fails($$select * from my_memberships()$$, 'الزائر لا يستدعي my_memberships');
commit;
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
set local role authenticated;
select t_ok((select roles from my_memberships()) = array['student']::member_role[], 'my_memberships يعيد جهة الطالب ودوره');
commit;

-- ---------------------------------------------------------------- مفاتيح الإجابات
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', true);
set local role authenticated;
select t_fails($$select questions from quizzes$$, 'الطالب لا يقرأ مفاتيح الإجابات مباشرة');
select t_ok((select count(*) from quizzes where tenant_id is null) >= 24, 'الطالب يرى قائمة الاختبارات المركزية');
select t_ok(
  (select bool_and(not (x ? 'a') and not (x ? 'p') and not (x ? 'alts'))
     from jsonb_array_elements(quiz_paper('22222222-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000') -> 'questions') x),
  'ورقة الأسئلة بلا إجابات');
select t_ok(jsonb_array_length(quiz_paper('22222222-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000') -> 'questions' -> 4 -> 'w') = 3,
  'كلمات الترتيب موجودة مخلوطة');
select t_ok((select count(*) from quiz_full('22222222-0000-0000-0000-00000000000a')) = 0, 'الطالب لا يحصل على الاختبار الكامل');
commit;
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', true);
set local role authenticated;
select t_fails($$select quiz_paper('22222222-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000')$$, 'طالب جهة أخرى لا يطلب ورقة اختبار الجهة أ');
commit;
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
set local role authenticated;
select t_ok((select jsonb_array_length(questions) from quiz_full('22222222-0000-0000-0000-00000000000a')) = 5, 'المعلم يرى الاختبار كاملاً للتعديل');
select t_ok((select count(*) from quiz_full((select id from quizzes where legacy_id = 'b-q1' and tenant_id is null))) = 1, 'المعلم يرى الاختبارات المركزية كاملة');
commit;

-- ---------------------------------------------------------------- التقوية الأمنية (0005)
begin;
select set_config('request.jwt.claim.sub', '', true);
set local role anon;
select t_fails($$select public.has_role('aaaaaaaa-0000-0000-0000-000000000000', array['student']::public.member_role[])$$, 'الزائر لا يستدعي has_role');
select t_fails($$select public.is_super_admin()$$, 'الزائر لا يستدعي is_super_admin');
commit;
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', true);
set local role authenticated;
select t_fails($$select public.audit()$$, 'المسجّل لا يستدعي دالة السجل مباشرة');
select t_fails($$select public.handle_new_user()$$, 'المسجّل لا يستدعي handle_new_user مباشرة');
select t_ok(public.is_super_admin() is false, 'المسجّل ما زال يستدعي دوال الصلاحيات (لازمة لـ RLS)');
commit;
select t_ok(not exists (
  select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('touch_updated_at','guard_profile','guard_tenant','guard_submission','guard_message','norm_ar','grade_question')
    and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
), 'كل الدوال لها search_path ثابت');

-- ---------------------------------------------------------------- وضع الزائر (0007)
begin;
select set_config('request.jwt.claim.sub', '', true);
set local role anon;
select t_ok((select count(*) from lessons) >= 19, 'الزائر يرى الدروس المركزية');
select t_ok((select count(*) from sections) >= 9, 'الزائر يرى الأقسام');
select t_ok((select count(*) from quizzes where legacy_id = 'b-q1') = 1, 'الزائر يرى قائمة الاختبارات المركزية');
select t_fails($$select questions from quizzes limit 1$$, 'الزائر لا يقرأ مفاتيح الإجابات');
select t_ok((quiz_paper((select id from quizzes where legacy_id = 'b-q1'), null) -> 'questions') is not null, 'الزائر يفتح ورقة اختبار مركزي');
select t_ok(position('"a"' in quiz_paper((select id from quizzes where legacy_id = 'b-q1'), null)::text) = 0, 'ورقة الزائر بلا إجابات');
select t_fails($$select quiz_paper('22222222-0000-0000-0000-00000000000a', null)$$, 'الزائر لا يفتح اختبار جهة');
select t_fails($$select quiz_paper('22222222-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000')$$, 'الزائر لا يمرّر جهة ليفتح اختبارها');
select t_ok((grade_public((select id from quizzes where legacy_id = 'b-q1'), '[]') ->> 'total')::int > 0, 'الزائر يصحّح اختباراً مركزياً');
select t_fails($$select grade_public('22222222-0000-0000-0000-00000000000a', '[]')$$, 'الزائر لا يصحّح اختبار جهة');
select t_fails($$insert into lessons (section, title) values ('found', 'x')$$, 'الزائر لا يضيف دروساً');
select t_fails($$select submit_attempt('aaaaaaaa-0000-0000-0000-000000000000', '22222222-0000-0000-0000-00000000000a', '[]')$$, 'الزائر لا يحفظ محاولات');
commit;
select t_ok((select count(*) from attempts where student_id is null) = 0, 'التصحيح العام لا يحفظ محاولات');
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', true);
set local role authenticated;
select t_ok((select count(*) from lessons where tenant_id = 'aaaaaaaa-0000-0000-0000-000000000000') = 0, 'بعد 0007: طالب ب ما زال لا يرى دروس الجهة أ');
commit;

-- ---------------------------------------------------------------- تسجيل المعلم بنفسه (0008)
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000f1', 'newteacher@x.sa', '{"full_name":"معلم جديد"}');
begin;
select set_config('request.jwt.claim.sub', '', true);
set local role anon;
select t_fails($$select teacher_signup('فصل الزائر')$$, 'الزائر لا ينشئ فصلاً');
commit;
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f1', true);
set local role authenticated;
select t_fails($$select teacher_signup('x')$$, 'اسم الفصل قصير جداً يُرفض');
select t_ok((teacher_signup('فصل الأستاذ الجديد') ->> 'existed')::boolean = false, 'المعلم ينشئ فصله');
select t_ok((teacher_signup('فصل ثانٍ') ->> 'existed')::boolean = true, 'فصل واحد فقط لكل معلم');
select t_ok((select count(*) from tenants) = 1, 'المعلم الجديد يرى فصله فقط');
select t_ok(has_role((select id from tenants limit 1), array['tenant_admin']::member_role[]), 'المعلم صار مدير فصله');
select t_ok((select count(*) from lessons where tenant_id = 'aaaaaaaa-0000-0000-0000-000000000000') = 0, 'المعلم الجديد لا يرى دروس جهة أخرى');
update tenants set status = 'suspended', max_students = 99999, name = 'فصل معدّل' where slug like 't-%';
commit;
select t_ok((select max_students from tenants where slug like 't-%') = 200 and (select status from tenants where slug like 't-%') = 'active'
  and (select name from tenants where slug like 't-%') = 'فصل معدّل', 'المعلم يعدّل اسم فصله فقط، لا حالته ولا حدّه');

-- ---------------------------------------------------------------- حذف عضو (0009)
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
set local role authenticated;
select t_fails($$select remove_member('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000d')$$,
  'المعلم لا يحذف طالباً (مدير الجهة فقط)');
commit;
begin;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
set local role authenticated;
select t_fails($$select remove_member('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000a')$$,
  'مدير الجهة لا يحذف نفسه');
select t_fails($$select remove_member('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b2')$$,
  'لا يُحذف من ليس عضواً في الجهة');
select t_ok((remove_member('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-00000000000d') ->> 'remaining')::int = 0,
  'مدير الجهة يحذف طالباً، ولم يَعُد له جهات');
select t_ok((select count(*) from memberships where tenant_id = 'aaaaaaaa-0000-0000-0000-000000000000' and user_id = '00000000-0000-0000-0000-00000000000d') = 0,
  'عضوية الطالب المحذوف اختفت');
commit;

select 'ALL TESTS PASSED' as result;
