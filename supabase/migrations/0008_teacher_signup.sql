-- =====================================================================
-- Migration 0008: تسجيل المعلم بنفسه
-- المعلم يسجّل ببريده، ثم ينشئ فصله (جهة خاصة به) ويصبح مديرها،
-- فيضيف طلابه بالاسم ويعطي كل طالب كوداً تعريفياً للدخول.
-- - فصل واحد لكل حساب (لو عنده فصل يرجع نفسه).
-- - الرابط المختصر يُولَّد تلقائياً: t-xxxxxx
-- - المدير العام يرى كل الفصول ويستطيع إيقاف أي فصل.
-- =====================================================================

create or replace function public.teacher_signup(p_name text)
returns jsonb language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  uid  uuid := auth.uid();
  t    public.tenants;
  nm   text := btrim(coalesce(p_name, ''));
  sl   text;
  tries int := 0;
begin
  if uid is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  -- فصل واحد لكل معلم: لو عنده فصل يديره نرجعه
  select tn.* into t from public.tenants tn
    join public.memberships m on m.tenant_id = tn.id
   where m.user_id = uid and m.role = 'tenant_admin'
   order by tn.created_at limit 1;
  if found then
    return jsonb_build_object('id', t.id, 'slug', t.slug, 'name', t.name, 'existed', true);
  end if;
  if length(nm) < 2 or length(nm) > 120 then
    raise exception 'class name must be 2-120 characters' using errcode = '22023';
  end if;
  loop
    sl := 't-' || substr(md5(gen_random_uuid()::text), 1, 6);
    exit when not exists (select 1 from public.tenants where slug = sl);
    tries := tries + 1;
    if tries > 10 then raise exception 'could not allocate a link'; end if;
  end loop;
  insert into public.tenants (slug, name) values (sl, nm) returning * into t;
  insert into public.memberships (tenant_id, user_id, role) values (t.id, uid, 'tenant_admin');
  return jsonb_build_object('id', t.id, 'slug', t.slug, 'name', t.name, 'existed', false);
end;
$$;
revoke all on function public.teacher_signup(text) from public, anon;
grant execute on function public.teacher_signup(text) to authenticated;
