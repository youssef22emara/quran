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

// رقم الإصدار = رقم NATIVE في build-web.mjs
const { native } = JSON.parse(fs.readFileSync(new URL('../www/vendor/version.json', import.meta.url), 'utf8'));
const gradle = new URL('../native/app/build.gradle', import.meta.url);
const versioned = fs.readFileSync(gradle, 'utf8')
  .replace(/versionCode \d+/, `versionCode ${native}`)
  .replace(/versionName "[^"]*"/, `versionName "0.${native}"`);
if (!versioned.includes(`versionName "0.${native}"`)) throw new Error('تعذّر ضبط رقم الإصدار');
fs.writeFileSync(gradle, versioned);

// لون خلفية النافذة (يظهر خلف أشرطة النظام في إصدارات WebView القديمة)
const styles = new URL('../native/app/src/main/res/values/styles.xml', import.meta.url);
const themed = fs.readFileSync(styles, 'utf8')
  .replace(/(<style name="AppTheme\.NoActionBar"[^>]*>)/, '$1\n        <item name="android:windowBackground">#0A0F0E</item>')
  .replace('android:windowBackground">@null', 'android:windowBackground">#0A0F0E');
if (!themed.includes('#0A0F0E')) throw new Error('تعذّر ضبط لون خلفية النافذة');
fs.writeFileSync(styles, themed);
