// أمر البناء على Cloudflare Pages: node scripts/build-config.mjs
// يكتب app/js/config.js من متغيرات البيئة. لا يقبل المفتاح السري.
import { writeFileSync } from 'node:fs';

const url = process.env.VITE_SUPABASE_URL || '';
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !anonKey) {
  console.error('ضع VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في إعدادات المشروع على Cloudflare Pages.');
  process.exit(1);
}
if (process.env.SUPABASE_SERVICE_ROLE_KEY && anonKey === process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('رُفض البناء: المفتاح المستخدم هو المفتاح السري، وليس المفتاح العام.');
  process.exit(1);
}
const file = new URL('../app/js/config.js', import.meta.url);
writeFileSync(file, `export const CONFIG = ${JSON.stringify({ url, anonKey })};\n`);
console.log('config.js جاهز');
