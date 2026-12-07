-- =====================================================================
-- Migration 0005: تقوية أمنية بناءً على فاحص الأمان في Supabase
--   1) تثبيت search_path لكل الدوال التي لم يكن لها مسار ثابت.
--   2) منع استدعاء دوال المشغّلات (audit / handle_new_user) مباشرة عبر API.
--   3) منع الزائر غير المسجّل من استدعاء دوال الصلاحيات الداخلية
--      (تبقى متاحة للمسجّلين لأن قواعد العزل RLS تستدعيها باسمهم).
-- لا يغيّر أي جدول ولا أي بيانات.
-- =====================================================================

alter function public.touch_updated_at()      set search_path = public, pg_temp;
alter function public.guard_profile()         set search_path = public, pg_temp;
alter function public.guard_tenant()          set search_path = public, pg_temp;
alter function public.guard_submission()      set search_path = public, pg_temp;
alter function public.guard_message()         set search_path = public, pg_temp;

do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and p.proname in ('norm_ar', 'grade_question')
  loop
    execute format('alter function %s set search_path = public, pg_temp', f);
  end loop;
end $$;

-- دوال المشغّلات: لا أحد يستدعيها مباشرة
revoke execute on function public.audit()           from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- دوال الصلاحيات الداخلية: للمسجّلين فقط
revoke execute on function public.is_super_admin()                           from public, anon;
revoke execute on function public.has_role(uuid, public.member_role[])      from public, anon;
revoke execute on function public.is_member(uuid)                            from public, anon;
revoke execute on function public.is_staff(uuid)                             from public, anon;
revoke execute on function public.can_teach(uuid)                            from public, anon;
revoke execute on function public.can_see_student(uuid, uuid)                from public, anon;
revoke execute on function public.shares_tenant(uuid)                        from public, anon;
grant  execute on function public.is_super_admin()                           to authenticated, service_role;
grant  execute on function public.has_role(uuid, public.member_role[])      to authenticated, service_role;
grant  execute on function public.is_member(uuid)                            to authenticated, service_role;
grant  execute on function public.is_staff(uuid)                             to authenticated, service_role;
grant  execute on function public.can_teach(uuid)                            to authenticated, service_role;
grant  execute on function public.can_see_student(uuid, uuid)                to authenticated, service_role;
grant  execute on function public.shares_tenant(uuid)                        to authenticated, service_role;
