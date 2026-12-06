// يستخرج المحتوى التعليمي المركزي (الأقسام والدروس والاختبارات) من legacy/index.html
// ويكتب ترحيلاً بذرياً: supabase/migrations/0003_seed_central_content.sql
// التشغيل: node scripts/extract-legacy-content.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../legacy/index.html', import.meta.url), 'utf8');
const cut = (from, toMarker) => {
  const a = src.indexOf(from);
  const b = src.indexOf(toMarker, a);
  if (a < 0 || b < 0) throw new Error('marker not found: ' + from);
  return src.slice(a, b + toMarker.length);
};
const code = [
  cut('const SECS=[', '];'),
  cut('const BL=[', '}));'),
  cut('const BQ=[', '}]}];'),
  cut('const LQ=[', 'return o});'),
  'globalThis.out={SECS,BL,BQ,LQ};',
].join('\n');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code, ctx);
const { SECS, BL, BQ, LQ } = ctx.out;

const q = (s) => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const j = (o) => `${q(JSON.stringify(o))}::jsonb`;
const lines = [
  '-- مُولَّد آلياً من legacy/index.html بواسطة scripts/extract-legacy-content.mjs — لا تعدّله يدوياً',
  '-- المحتوى المركزي: tenant_id فارغ، يقرؤه كل المسجّلين ويعدّله المدير العام فقط',
  'begin;',
  `insert into public.sections (id, title, description, color, icon, sort) values`,
  SECS.map((s, i) => `  (${q(s.id)}, ${q(s.t)}, ${q(s.d)}, ${q(s.c)}, ${q(s.i)}, ${i})`).join(',\n') +
    '\non conflict (id) do update set title = excluded.title, description = excluded.description, color = excluded.color, icon = excluded.icon, sort = excluded.sort;',
  `insert into public.lessons (tenant_id, legacy_id, section, title, body, sort) values`,
  BL.map((l, i) => `  (null, ${q(l.id)}, ${q(l.sec)}, ${q(l.title)}, ${q(l.body)}, ${i})`).join(',\n') +
    '\non conflict (legacy_id) where tenant_id is null do update set section = excluded.section, title = excluded.title, body = excluded.body, sort = excluded.sort;',
  `insert into public.quizzes (tenant_id, legacy_id, section, title, questions, passage, strict_grading, lesson_id) values`,
  [...BQ, ...LQ]
    .map((z) => `  (null, ${q(z.id)}, ${q(z.sec)}, ${q(z.title)}, ${j(z.qs)}, ${q(z.passage)}, ${z.strict ? 'true' : 'false'}, ` +
      (z.lid ? `(select id from public.lessons where tenant_id is null and legacy_id = ${q(z.lid)})` : 'null') + ')')
    .join(',\n') +
    '\non conflict (legacy_id) where tenant_id is null do update set section = excluded.section, title = excluded.title, questions = excluded.questions, passage = excluded.passage, strict_grading = excluded.strict_grading, lesson_id = excluded.lesson_id;',
  'commit;',
  '',
];
const out = new URL('../supabase/migrations/0003_seed_central_content.sql', import.meta.url);
writeFileSync(out, lines.join('\n'));
console.log(`sections=${SECS.length} lessons=${BL.length} quizzes=${BQ.length + LQ.length}`);
