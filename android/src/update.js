// تحديث محتوى التطبيق تلقائيًا من GitHub Releases، ويُطبَّق عند فتح التطبيق من جديد
import { CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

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

// تحديث يحتاج APK: رسالة بزر يفتح التنزيل في المتصفح
async function checkApk(mine) {
  const apk = await getJson(APK_URL);
  if (!apk || !(apk.native > mine.native) || document.getElementById('nh-update')) return;
  if (Date.now() - Number(localStorage.getItem(LATER) || 0) < 86400000) return;
  const bar = document.createElement('div');
  bar.id = 'nh-update';
  bar.innerHTML = '<span>يوجد تحديث جديد للتطبيق</span><button data-a="go">تحديث</button><button data-a="later">لاحقًا</button>';
  bar.addEventListener('click', (event) => {
    const action = event.target.dataset.a;
    if (action === 'go') location.href = apk.url;
    if (action === 'later') localStorage.setItem(LATER, String(Date.now()));
    if (action) bar.remove();
  });
  document.body.append(bar);
}

export async function checkUpdate(toast, force = false) {
  if (!navigator.onLine) return;
  const now = Date.now();
  if (!force && now - Number(localStorage.getItem(CHECKED) || 0) < 30000) return;
  if (now - Number(localStorage.getItem(BUSY) || 0) < 180000) return;
  localStorage.setItem(CHECKED, String(now));
  try {
    const mine = await (await fetch('/vendor/version.json')).json();
    await checkApk(mine);
    const info = await getJson(INFO_URL);
    if (!info) return;
    // نسخة تحتاج APK أحدث لا تُنزَّل
    if (!(info.version > mine.version) || info.native > mine.native) return;
    const version = String(info.version);
    const { bundles } = await CapacitorUpdater.list();
    let bundle = bundles.find((b) => b.version === version);
    if (bundle?.status === 'error') return; // فشلت سابقًا فلا نعيدها
    if (!bundle || bundle.status !== 'success' && bundle.status !== 'pending') {
      localStorage.setItem(BUSY, String(now));
      bundle = await CapacitorUpdater.download({ url: info.url, version, checksum: info.checksum });
    }
    if (localStorage.getItem('nh-update-ready') === version) return;
    await CapacitorUpdater.setMultiDelay({ delayConditions: [{ kind: 'kill' }] });
    await CapacitorUpdater.next({ id: bundle.id });
    localStorage.setItem('nh-update-ready', version);
    toast('وصل تحديث جديد، أغلق التطبيق وافتحه ليظهر');
  } catch (error) {
    console.warn('update check failed', error);
  } finally {
    localStorage.removeItem(BUSY);
  }
}

export function startUpdates(toast) {
  // يجب استدعاؤها في كل صفحة، وإلا رجع التطبيق للنسخة السابقة
  CapacitorUpdater.notifyAppReady().catch(() => {});
  window.addEventListener('online', () => checkUpdate(toast, true));
  document.addEventListener('DOMContentLoaded', () => checkUpdate(toast));
}
