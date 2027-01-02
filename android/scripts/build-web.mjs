// يبني مجلد www من ملفات الموقع مع كل ما يلزم للعمل دون إنترنت
import fs from 'node:fs';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(app, '..');
const out = path.join(app, 'www');
const vendor = path.join(out, 'vendor');
const modules = path.join(app, 'node_modules');
const NATIVE = 7;

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(vendor, 'quran'), { recursive: true });

// 1) ملفات الموقع (بدون لوحة التحكم وملفات التحقق)
for (const name of ['css', 'js', 'data', 'imges', 'zekr', 'tasbeeh', 'scholars', 'المصحف']) {
  fs.cpSync(path.join(root, name), path.join(out, name), {
    recursive: true,
    filter: (src) => !src.endsWith('.txt'),
  });
}
for (const name of fs.readdirSync(root)) {
  if (name.endsWith('.html') && name !== 'admin.html' && !name.startsWith('google')) {
    fs.copyFileSync(path.join(root, name), path.join(out, name));
  }
}

// 2) الخطوط والأيقونات
fs.cpSync(path.join(modules, '@fortawesome/fontawesome-free/css'), path.join(vendor, 'fa/css'), { recursive: true });
fs.cpSync(path.join(modules, '@fortawesome/fontawesome-free/webfonts'), path.join(vendor, 'fa/webfonts'), { recursive: true });
let fontCss = '';
for (const [family, weights] of [['alexandria', [300, 400, 500, 600, 700, 800]], ['amiri', [400, 700]]]) {
  const dir = path.join(modules, '@fontsource', family);
  fs.cpSync(path.join(dir, 'files'), path.join(vendor, 'files'), { recursive: true });
  for (const w of weights) {
    fontCss += fs.readFileSync(path.join(dir, `${w}.css`), 'utf8').replaceAll('./files/', '/vendor/files/') + '\n';
  }
}
fs.writeFileSync(path.join(vendor, 'fonts.css'), fontCss);
fs.copyFileSync(path.join(app, 'shim/offline.js'), path.join(vendor, 'offline.js'));

// كود التنزيل دون إنترنت
await build({ entryPoints: [path.join(app, 'src/app.js')], bundle: true, format: 'iife', outfile: path.join(vendor, 'app.js') });
fs.copyFileSync(path.join(app, 'src/app.css'), path.join(vendor, 'app.css'));
fs.copyFileSync(path.join(app, 'src/downloads.js'), path.join(vendor, 'downloads.js'));
fs.copyFileSync(path.join(app, 'src/downloads.html'), path.join(out, 'downloads.html'));
// مهمة الخلفية تعمل خارج المتصفح، ولذلك تُنسخ كملف مستقل
fs.mkdirSync(path.join(out, 'runners'), { recursive: true });
fs.writeFileSync(path.join(out, 'runners/background.js'),
  fs.readFileSync(path.join(app, 'src/runner.js'), 'utf8').replace('__NATIVE__', String(NATIVE)));

// 3) تحويل الروابط الخارجية إلى ملفات محلية
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
for (const file of walk(out).filter((f) => !f.startsWith(vendor) && /\.(html|css|js)$/.test(f))) {
  let text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  text = text
    .replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/[\d.]+\/css\/all\.min\.css/g, '/vendor/fa/css/all.min.css')
    .replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"')\s]+/g, '/vendor/fonts.css');
  if (file.endsWith('.html')) {
    text = text
      .replace(/<link[^>]+rel="preconnect"[^>]*>\s*/g, '')
      .replace(/\s(integrity|crossorigin|referrerpolicy)="[^"]*"/g, '')
      .replace(/(<meta name="viewport" content="[^"]*)"/i, '$1, viewport-fit=cover"')
      .replace(/<head>/i, '<head>\n<script src="/vendor/offline.js"></script>\n<script src="/vendor/app.js"></script>\n<link rel="stylesheet" href="/vendor/app.css">');
  }
  fs.writeFileSync(file, text);
}

// 4) نص القرآن من المصدر نفسه الذي يستخدمه الموقع
if (!process.env.SKIP_QURAN) {
  let total = 0;
  for (let n = 1; n <= 114; n++) {
    let data;
    for (let attempt = 1; !data; attempt++) {
      try {
        const res = await fetch(`https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${n}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        data = await res.json();
      } catch (error) {
        if (attempt === 5) throw new Error(`تعذّر تنزيل السورة ${n}: ${error.message}`);
        await new Promise((r) => setTimeout(r, attempt * 2000));
      }
    }
    total += data.verses.length;
    fs.writeFileSync(path.join(vendor, 'quran', `${n}.json`), JSON.stringify(data));
  }
  if (total !== 6236) throw new Error(`عدد الآيات ${total} وليس 6236، أُلغي البناء`);
  console.log('Quran: 114 surahs, 6236 verses');
}

// رقم النسخة = وقت آخر commit، و native يتغير فقط عند الحاجة إلى APK جديد
const version = Number(execFileSync('git', ['log', '-1', '--format=%ct'], { cwd: root }).toString().trim());
fs.writeFileSync(path.join(vendor, 'version.json'), JSON.stringify({ version, native: NATIVE }));

// 5) صورة الأيقونة
fs.mkdirSync(path.join(app, 'assets'), { recursive: true });
fs.copyFileSync(path.join(root, 'imges/icon-512.png'), path.join(app, 'assets/logo.png'));
console.log('www ready');
