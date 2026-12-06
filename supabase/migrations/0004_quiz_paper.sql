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
