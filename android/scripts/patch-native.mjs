// إضافة أذونات الموقع (لمواقيت الصلاة) إلى مشروع Android المولَّد
import fs from 'node:fs';
const file = new URL('../native/app/src/main/AndroidManifest.xml', import.meta.url);
let xml = fs.readFileSync(file, 'utf8');
for (const name of ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'USE_EXACT_ALARM', 'REQUEST_INSTALL_PACKAGES', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_MEDIA_PLAYBACK', 'RECEIVE_BOOT_COMPLETED', 'WAKE_LOCK']) {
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

// أيقونة الإشعار (هلال أبيض)
const drawable = new URL('../native/app/src/main/res/drawable/', import.meta.url);
fs.mkdirSync(drawable, { recursive: true });
fs.writeFileSync(new URL('ic_stat_nh.xml', drawable), `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:pathData="M12,3a9,9 0,1 0,9 9,7 7,0 0,1 -9,-9z" />
</vector>
`);

// مكتبة مهمة الخلفية تضمّن ملف aar محليًا، وهذا يرفضه Gradle داخل المكتبات:
// تبقى للترجمة فقط في المكتبة، ويضمّها التطبيق نفسه
const runnerGradle = new URL('../node_modules/@capacitor/background-runner/android/build.gradle', import.meta.url);
const aarPath = 'src/main/libs/android-js-engine-release.aar';
const runner = fs.readFileSync(runnerGradle, 'utf8');
if (!runner.includes(`files('${aarPath}')`)) throw new Error('تغيّرت مكتبة مهمة الخلفية، راجع patch-native');
fs.writeFileSync(runnerGradle, runner.replace(`implementation files('${aarPath}')`, `compileOnly files('${aarPath}')`));
fs.appendFileSync(gradle, `\ndependencies {\n    implementation files('../../node_modules/@capacitor/background-runner/android/${aarPath}')\n}\n`);

// الأذان: كود Java الأصلي والصوت المرفق ومكوناته في ملف البيان
const javaDir = new URL('../native/app/src/main/java/com/nouralhayat/eg/', import.meta.url);
const source = new URL('../native-src/', import.meta.url);
fs.mkdirSync(javaDir, { recursive: true });
for (const name of fs.readdirSync(source)) fs.copyFileSync(new URL(name, source), new URL(name, javaDir));

const raw = new URL('../native/app/src/main/res/raw/', import.meta.url);
fs.mkdirSync(raw, { recursive: true });
fs.copyFileSync(new URL('../../sounds/adhan.mp3', import.meta.url), new URL('adhan.mp3', raw));

const components = `
        <service android:name=".AdhanService" android:exported="false" android:foregroundServiceType="mediaPlayback" />
        <receiver android:name=".AdhanReceiver" android:exported="false" />
        <receiver android:name=".AdhanBootReceiver" android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>
    </application>`;
const manifest = fs.readFileSync(file, 'utf8');
if (!manifest.includes('</application>')) throw new Error('تعذّر تعديل ملف البيان');
fs.writeFileSync(file, manifest.replace('</application>', components));
