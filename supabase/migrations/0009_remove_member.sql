-- =====================================================================
-- Migration 0009: حذف عضو من الجهة (طالب أو غيره)
-- يحذفه مدير الجهة أو المدير العام فقط، ولا يحذف نفسه.
-- يمسح من هذه الجهة: العضوية، وعضوية الفصول، وروابط ولي الأمر، وكروت الدخول.
-- محاولات الطالب ونقاطه مرتبطة بالملف الشخصي وتُحذف مع حسابه (إن صار بلا جهات).
-- يعيد بريد العضو وعدد جهاته المتبقية، ليحذف الخادمُ حسابَه نهائياً إن كان
-- طالباً مُضافاً بالاسم (بريد داخلي) ولم يَعُد عضواً في أي جهة.
-- =====================================================================

create or replace function public.remove_member(p_tenant uuid, p_user uuid)
returns jsonb language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  em        text;
  remaining integer;
begin
  if not (public.is_super_admin() or public.has_role(p_tenant, array['tenant_admin']::public.member_role[])) then
    raise exception 'only the tenant admin can remove members' using errcode = '42501';
  end if;
  if p_user = auth.uid() then
    raise exception 'cannot remove yourself' using errcode = '42501';
  end if;
  if not exists (select 1 from public.memberships where tenant_id = p_tenant and user_id = p_user) then
    raise exception 'not a member of this tenant' using errcode = 'P0002';
  end if;

  delete from public.login_cards  where tenant_id = p_tenant and student_id = p_user;
  delete from public.class_members where tenant_id = p_tenant and student_id = p_user;
  delete from public.guardians     where tenant_id = p_tenant and (guardian_id = p_user or student_id = p_user);
  delete from public.memberships   where tenant_id = p_tenant and user_id = p_user;

  select count(*) into remaining from public.memberships where user_id = p_user;
  select email into em from public.profiles where id = p_user;
  return jsonb_build_object('remaining', remaining, 'email', coalesce(em, ''));
end;
$$;
revoke all on function public.remove_member(uuid, uuid) from public, anon;
grant execute on function public.remove_member(uuid, uuid) to authenticated;
