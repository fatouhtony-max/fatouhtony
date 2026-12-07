-- =====================================================================
-- Migration 0007: وضع الزائر — المذاكرة بدون تسجيل دخول
-- الزائر غير المسجّل (anon) يستطيع:
--   - قراءة الأقسام والدروس المركزية الظاهرة (tenant_id فارغ و hidden = false).
--   - قراءة بيانات الاختبارات المركزية الظاهرة بدون عمود الإجابات.
--   - فتح ورقة الأسئلة عبر quiz_paper(quiz, null) بدون إجابات.
--   - تصحيح محاولته عبر grade_public — تُعرض الدرجة ولا يُحفظ أي شيء.
-- لا يرى الزائر أي شيء خاص بجهة، ولا يكتب في أي جدول.
-- =====================================================================

-- 1) السياسات الحالية التي تستدعي دوال الصلاحيات تُقصر على المسجّلين،
--    لأن الزائر لا يملك تنفيذ تلك الدوال منذ 0005.
alter policy sections_write  on public.sections to authenticated;
alter policy lessons_select  on public.lessons  to authenticated;
alter policy lessons_write   on public.lessons  to authenticated;
alter policy quizzes_select  on public.quizzes  to authenticated;
alter policy quizzes_write   on public.quizzes  to authenticated;

-- 2) قراءة المحتوى المركزي للزائر
create policy lessons_public_select on public.lessons for select to anon
  using (tenant_id is null and not hidden);
create policy quizzes_public_select on public.quizzes for select to anon
  using (tenant_id is null and not hidden);

revoke all on public.sections, public.lessons, public.quizzes from anon;
grant select on public.sections, public.lessons to anon;
grant select (id, tenant_id, legacy_id, section, title, points, hidden, lesson_id,
              passage, strict_grading, created_at, updated_at)
  on public.quizzes to anon;

-- 3) ورقة الأسئلة: p_tenant فارغ = اختبار مركزي للزائر أو لأي شخص
create or replace function public.quiz_paper(p_quiz uuid, p_tenant uuid)
returns jsonb language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  qz  public.quizzes;
  q   jsonb;
  out jsonb := '[]'::jsonb;
  item jsonb;
begin
  if p_tenant is null then
    select * into qz from public.quizzes where id = p_quiz and tenant_id is null and not hidden;
  else
    if not (public.is_member(p_tenant) or public.is_super_admin()) then
      raise exception 'not a member of this tenant' using errcode = '42501';
    end if;
    select * into qz from public.quizzes
     where id = p_quiz and (tenant_id is null or tenant_id = p_tenant)
       and (not hidden or public.is_staff(p_tenant) or public.is_super_admin());
  end if;
  if not found then
    raise exception 'quiz not found' using errcode = 'P0002';
  end if;

  for q in select value from jsonb_array_elements(qz.questions) loop
    item := jsonb_build_object('t', q ->> 't', 'q', q ->> 'q');
    case q ->> 't'
      when 'mcq' then
        item := item || jsonb_build_object('o', q -> 'o');
      when 'order' then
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
revoke all on function public.quiz_paper(uuid, uuid) from public;
grant execute on function public.quiz_paper(uuid, uuid) to anon, authenticated;

-- 4) تصحيح بدون حفظ: للاختبارات المركزية الظاهرة فقط
create or replace function public.grade_public(p_quiz uuid, p_answers jsonb)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  qz    public.quizzes;
  q     jsonb;
  i     integer := 0;
  r     jsonb;
  per   jsonb := '[]'::jsonb;
  score numeric := 0;
  total integer;
begin
  select * into qz from public.quizzes where id = p_quiz and tenant_id is null and not hidden;
  if not found then
    raise exception 'quiz not found' using errcode = 'P0002';
  end if;
  if jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) > 200 then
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
  return jsonb_build_object('score', score, 'total', total,
    'pct', case when total > 0 then round(score * 100 / total) else 0 end, 'per', per, 'saved', false);
end;
$$;
revoke all on function public.grade_public(uuid, jsonb) from public;
grant execute on function public.grade_public(uuid, jsonb) to anon, authenticated;
