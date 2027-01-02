// إضافة أذونات الموقع (لمواقيت الصلاة) إلى مشروع Android المولَّد
import fs from 'node:fs';
const file = new URL('../native/app/src/main/AndroidManifest.xml', import.meta.url);
let xml = fs.readFileSync(file, 'utf8');
for (const name of ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION']) {
  if (!xml.includes(name)) {
    xml = xml.replace('</manifest>', `    <uses-permission android:name="android.permission.${name}" />\n</manifest>`);
  }
}
fs.writeFileSync(file, xml);

// رقم الإصدار
const gradle = new URL('../native/app/build.gradle', import.meta.url);
const versioned = fs.readFileSync(gradle, 'utf8')
  .replace(/versionCode \d+/, 'versionCode 3')
  .replace(/versionName "[^"]*"/, 'versionName "0.3"');
if (!versioned.includes('versionName "0.3"')) throw new Error('تعذّر ضبط رقم الإصدار');
fs.writeFileSync(gradle, versioned);
