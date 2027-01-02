// تحديث محتوى التطبيق تلقائيًا من GitHub Releases، ويُطبَّق عند فتح التطبيق من جديد
import { CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const INFO_URL = 'https://github.com/youssef22emara/quran/releases/download/web-latest/update.json';
const CHECKED = 'nh-update-checked';
const BUSY = 'nh-update-busy';

export async function checkUpdate(toast, force = false) {
  if (!navigator.onLine) return;
  const now = Date.now();
  if (!force && now - Number(localStorage.getItem(CHECKED) || 0) < 60000) return;
  if (now - Number(localStorage.getItem(BUSY) || 0) < 180000) return;
  localStorage.setItem(CHECKED, String(now));
  try {
    const response = await CapacitorHttp.get({ url: `${INFO_URL}?t=${now}` });
    if (response.status !== 200) return;
    const info = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
    const mine = await (await fetch('/vendor/version.json')).json();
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
