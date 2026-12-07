-- =====================================================================
-- Migration 0006: كروت الدخول للمعلمين والكادر (وليس للطلاب فقط)
-- العمود student_id في login_cards يبقى باسمه، ومعناه الآن: صاحب الكرت.
-- قواعد الإصدار (تُفرض في القاعدة نفسها):
--   - صاحب الكرت لازم يكون عضواً نشطاً في الجهة.
--   - كرت الطالب: يصدره المعلم أو مدير الجهة (كما كان).
--   - كرت أي دور آخر (معلم، مشرف، مدير، ولي أمر): يصدره مدير الجهة فقط.
--   - لا يُصدر أحد كرتاً لحساب مدير عام إلا المدير العام نفسه.
--   - لا يمكن نقل كرت موجود لشخص أو جهة أخرى.
-- =====================================================================

create or replace function public.guard_login_card()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null or public.is_super_admin() then
    if tg_op = 'UPDATE' then
      new.student_id := old.student_id;
      new.tenant_id := old.tenant_id;
      new.token_hash := old.token_hash;
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    -- التعديل المسموح: الإلغاء فقط
    new.student_id := old.student_id;
    new.tenant_id := old.tenant_id;
    new.token_hash := old.token_hash;
    new.created_by := old.created_by;
    new.created_at := old.created_at;
    return new;
  end if;

  if not exists (select 1 from public.memberships m
                 where m.tenant_id = new.tenant_id and m.user_id = new.student_id and m.status = 'active') then
    raise exception 'card owner is not an active member of this tenant' using errcode = '42501';
  end if;

  if exists (select 1 from public.profiles p where p.id = new.student_id and p.is_super_admin) then
    raise exception 'cannot issue a card for a super admin' using errcode = '42501';
  end if;

  if exists (select 1 from public.memberships m
             where m.tenant_id = new.tenant_id and m.user_id = new.student_id and m.role <> 'student')
     and not public.has_role(new.tenant_id, array['tenant_admin']::public.member_role[]) then
    raise exception 'only the tenant admin can issue staff cards' using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger login_cards_guard before insert or update on public.login_cards
  for each row execute function public.guard_login_card();

revoke execute on function public.guard_login_card() from public, anon, authenticated;

comment on column public.login_cards.student_id is 'صاحب الكرت (طالب أو معلم أو أي عضو)؛ الاسم تاريخي';
