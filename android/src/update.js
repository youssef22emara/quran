// تحديث محتوى التطبيق تلقائيًا من GitHub Releases.
// يُطبَّق بـ set() فقط: عند فتح التطبيق، أو بزر «تطبيق الآن». لا نستخدم next() لأنه يعيد
// تحميل الصفحة عند خروج التطبيق للخلفية فيقطع الصوت.
import { CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileTransfer } from '@capacitor/file-transfer';
import { FileOpener } from '@capacitor-community/file-opener';

const INFO_URL = 'https://github.com/youssef22emara/quran/releases/download/web-latest/update.json';
const APK_URL = 'https://github.com/youssef22emara/quran/releases/download/web-latest/apk.json';
const LATER = 'nh-apk-later';
const CHECKED = 'nh-update-checked';
const BUSY = 'nh-update-busy';

async function getJson(url) {
  const response = await CapacitorHttp.get({ url: `${url}?t=${Date.now()}` });
  if (response.status !== 200) return null;
  return typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
}

// تنزيل الـ APK وتثبيته من داخل التطبيق، دون متصفح ولا روابط ظاهرة
async function installApk(url, label) {
  const { uri } = await Filesystem.getUri({ path: 'update.apk', directory: Directory.Cache });
  const listener = await FileTransfer.addListener('progress', (p) => {
    if (p.url === url && p.contentLength) label.textContent = `جارٍ التنزيل ${Math.floor((p.bytes / p.contentLength) * 100)}%`;
  });
  try {
    await FileTransfer.downloadFile({ url, path: uri, progress: true });
    await FileOpener.open({ filePath: uri, contentType: 'application/vnd.android.package-archive' });
    label.textContent = 'أكمل التثبيت من النافذة التي ظهرت';
  } finally {
    listener.remove();
  }
}

// تحديث يحتاج APK
async function checkApk(mine) {
  const apk = await getJson(APK_URL);
  if (!apk || !(apk.native > mine.native) || document.getElementById('nh-update')) return;
  if (Date.now() - Number(localStorage.getItem(LATER) || 0) < 86400000) return;
  const bar = document.createElement('div');
  bar.id = 'nh-update';
  bar.innerHTML = '<span>يوجد تحديث جديد للتطبيق</span><button data-a="go">تحديث</button><button data-a="later">لاحقًا</button>';
  let busy = false;
  bar.addEventListener('click', (event) => {
    const action = event.target.dataset.a;
    if (action === 'go' && !busy) {
      busy = true;
      const label = bar.querySelector('span');
      installApk(apk.url, label)
        .catch(() => { label.textContent = 'تعذّر التنزيل، حاول مرة أخرى'; })
        .finally(() => { busy = false; });
    }
    if (action === 'later') { localStorage.setItem(LATER, String(Date.now())); bar.remove(); }
  });
  document.body.append(bar);
}

const currentVersion = async () => (await fetch('/vendor/version.json')).json();

// أحدث حزمة منزّلة وأحدث من المعروضة الآن
async function readyBundle() {
  const mine = await currentVersion();
  const { bundles } = await CapacitorUpdater.list();
  return bundles
    .filter((b) => (b.status === 'success' || b.status === 'pending') && Number(b.version) > mine.version)
    .sort((x, y) => Number(y.version) - Number(x.version))[0];
}

function showReady(bundle) {
  if (!document.body || document.getElementById('nh-update') || sessionStorage.getItem('nh-ready-later')) return;
  const bar = document.createElement('div');
  bar.id = 'nh-update';
  bar.innerHTML = '<span>وصل تحديث جديد</span><button data-a="go">تطبيق الآن</button><button data-a="later">لاحقًا</button>';
  bar.addEventListener('click', (event) => {
    const action = event.target.dataset.a;
    if (action === 'go') CapacitorUpdater.set({ id: bundle.id }).catch((e) => console.warn('apply failed', e));
    if (action === 'later') sessionStorage.setItem('nh-ready-later', '1');
    if (action) bar.remove();
  });
  document.body.append(bar);
}

// force = المستخدم طلب الفحص بنفسه أو عاد الاتصال
export async function checkUpdate(toast, force = false, manual = false) {
  const say = (message) => { if (manual) toast(message); };
  if (!navigator.onLine) return say('لا يوجد اتصال بالإنترنت');
  const now = Date.now();
  if (!force && now - Number(localStorage.getItem(CHECKED) || 0) < 30000) return;
  if (now - Number(localStorage.getItem(BUSY) || 0) < 180000) return say('جارٍ تنزيل التحديث، انتظر قليلًا');
  localStorage.setItem(CHECKED, String(now));
  try {
    const mine = await currentVersion();
    await checkApk(mine);
    const info = await getJson(INFO_URL);
    if (!info) return say('تعذّر الوصول إلى التحديثات');
    // نسخة تحتاج APK أحدث لا تُنزَّل
    if (info.native > mine.native) return say('التحديث يحتاج تثبيت نسخة جديدة من التطبيق');
    if (!(info.version > mine.version)) return say('أنت على أحدث نسخة');
    const version = String(info.version);
    const { bundles } = await CapacitorUpdater.list();
    let bundle = bundles.find((b) => b.version === version);
    if (bundle?.status === 'error') return say('تعذّر تشغيل آخر تحديث');
    if (!bundle || bundle.status !== 'success' && bundle.status !== 'pending') {
      localStorage.setItem(BUSY, String(now));
      say('جارٍ تنزيل التحديث…');
      bundle = await CapacitorUpdater.download({ url: info.url, version, checksum: info.checksum });
    }
    showReady(bundle);
  } catch (error) {
    console.warn('update check failed', error);
    say('تعذّر التحديث، حاول مرة أخرى');
  } finally {
    localStorage.removeItem(BUSY);
  }
}

export function startUpdates(toast) {
  // يجب استدعاؤها في كل صفحة، وإلا رجع التطبيق للنسخة السابقة
  CapacitorUpdater.notifyAppReady().catch(() => {});
  const coldStart = !sessionStorage.getItem('nh-session');
  sessionStorage.setItem('nh-session', '1');
  if (coldStart) {
    // لا يوجد صوت يعمل عند الفتح، فنطبّق ما نزل سابقًا مباشرة
    localStorage.removeItem(BUSY);
    readyBundle().then((b) => b && CapacitorUpdater.set({ id: b.id })).catch((e) => console.warn('apply failed', e));
  }
  window.addEventListener('online', () => checkUpdate(toast, true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(toast); });
  document.addEventListener('DOMContentLoaded', () => {
    readyBundle().then((b) => { if (b && !coldStart) showReady(b); }).catch(() => {});
    checkUpdate(toast, coldStart);
  });
}
