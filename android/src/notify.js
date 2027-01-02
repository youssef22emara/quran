// إشعارات الصلاة والأذكار: تُجدول على الهاتف نفسه لأسبوعين وتعمل دون إنترنت
import { LocalNotifications } from '@capacitor/local-notifications';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';
import { Adhan, syncAdhan } from './adhan.js';

const SETTINGS = 'nh-notify';
const LOCATION = 'noor_prayer_loc_v1'; // الموقع الذي تحفظه صفحة المواقيت
const CAIRO = { lat: 30.0444, lon: 31.2357 };
const DAYS = 14;
const PRAYERS = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
const AZKAR = [['morning', 'أذكار الصباح', 'fajr'], ['evening', 'أذكار المساء', 'asr']];

const readJson = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
export const settings = () => ({ prayers: true, adhan: true, azkar: true, news: true, ...readJson(SETTINGS) });

function location_() {
  const saved = readJson(LOCATION);
  return typeof saved?.lat === 'number' && typeof saved?.lon === 'number' ? saved : CAIRO;
}

export function buildSchedule(now = new Date(), options = settings(), place = location_()) {
  const list = [];
  const coordinates = new Coordinates(place.lat, place.lon);
  for (let day = 0; day < DAYS; day++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day);
    // طريقة الهيئة المصرية، نفس method=5 في الموقع
    const times = new PrayerTimes(coordinates, date, CalculationMethod.Egyptian());
    const add = (slot, at, channelId, title, body, url) => {
      if (at > now) list.push({ id: 1000 + day * 10 + slot, channelId, title, body, extra: { url }, schedule: { at, allowWhileIdle: true } });
    };
    if (options.prayers) PRAYERS.forEach(([key, name], i) =>
      add(i, times[key], 'prayers', `حان الآن موعد صلاة ${name}`, 'حي على الصلاة، حي على الفلاح', '/prayer-times.html'));
    if (options.azkar) AZKAR.forEach(([key, name, after], i) =>
      add(5 + i, new Date(times[after].getTime() + 30 * 60000), 'azkar', name, `لا تنس ${name}`, `/zekr/azkar.html?c=${key}`));
  }
  return list;
}

export async function reschedule() {
  const { display } = await LocalNotifications.checkPermissions();
  if (display !== 'granted') return false;
  const { notifications } = await LocalNotifications.getPending();
  const old = notifications.filter((n) => n.id >= 1000 && n.id < 2000).map((n) => ({ id: n.id }));
  if (old.length) await LocalNotifications.cancel({ notifications: old });
  const all = buildSchedule();
  // مع صوت الأذان تتولى الإضافة الأصلية أوقات الصلاة، وإلا فإشعار عادي
  const options = settings();
  const useAdhan = options.prayers && options.adhan;
  const prayers = useAdhan ? all.filter((n) => n.channelId === 'prayers') : [];
  await Adhan.schedule({ items: prayers.map((n) => ({
    id: n.id, at: n.schedule.at.getTime(), title: n.title, fajr: n.id % 10 === 0,
  })) });
  const list = useAdhan ? all.filter((n) => n.channelId !== 'prayers') : all;
  if (list.length) await LocalNotifications.schedule({ notifications: list });
  return true;
}

async function setup(ask) {
  await LocalNotifications.createChannel({ id: 'prayers', name: 'مواقيت الصلاة', importance: 5, visibility: 1 });
  await LocalNotifications.createChannel({ id: 'azkar', name: 'الأذكار', importance: 4, visibility: 1 });
  await LocalNotifications.createChannel({ id: 'news', name: 'جديد التطبيق', importance: 3, visibility: 1 });
  if (ask && (await LocalNotifications.checkPermissions()).display !== 'granted') await LocalNotifications.requestPermissions();
  syncAdhan().catch((e) => console.warn('adhan sync failed', e));
  return reschedule();
}

// خيارات الإشعارات في صفحة الإعدادات
export function notifyMenu(toast) {
  const box = document.createElement('div');
  box.id = 'nh-notify';
  const rows = [
    ['prayers', 'fa-clock', 'مواقيت الصلاة', 'تنبيه عند دخول كل وقت'],
    ['adhan', 'fa-volume-high', 'صوت الأذان', 'يتبع صوت المنبّه في الهاتف'],
    ['azkar', 'fa-sun', 'أذكار الصباح والمساء', 'بعد الفجر وبعد العصر'],
  ].map(([key, icon, title, note]) => `<label class="st-item"><span class="st-ic"><i class="fa-solid ${icon}" aria-hidden="true"></i></span>`
    + `<span class="st-lb">${title}<small>${note}</small></span><input type="checkbox" role="switch" class="st-switch" data-k="${key}"></label>`).join('');
  box.innerHTML = `<h2 class="st-title">الإشعارات</h2><section class="st-card">${rows}`
    + '<div class="st-tests"><button type="button" data-test="normal">جرّب الأذان</button><button type="button" data-test="fajr">جرّب أذان الفجر</button></div></section>';
  box.addEventListener('click', async (event) => {
    const kind = event.target.dataset.test;
    if (!kind) return;
    await syncAdhan().catch(() => {});
    await Adhan.test({ fajr: kind === 'fajr' });
    toast('أوقف الأذان من الإشعار، ولن يُسمع إذا كان الهاتف صامتًا');
  });
  box.querySelectorAll('input').forEach((input) => { input.checked = settings()[input.dataset.k]; });
  box.addEventListener('change', async (event) => {
    localStorage.setItem(SETTINGS, JSON.stringify({ ...settings(), [event.target.dataset.k]: event.target.checked }));
    const ok = await setup(event.target.checked).catch(() => false);
    toast(ok ? 'تم حفظ الإشعارات' : 'فعّل إشعارات التطبيق من إعدادات الهاتف');
  });
  return box;
}

export function startNotifications() {
  LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    const url = notification.extra?.url;
    if (url?.startsWith('/')) location.href = url;
  });
  const coldStart = !sessionStorage.getItem('nh-notified');
  sessionStorage.setItem('nh-notified', '1');
  if (coldStart) setup(true).catch((e) => console.warn('notifications failed', e));
  // عند الخروج من التطبيق نعيد الجدولة لتشمل آخر موقع محفوظ
  document.addEventListener('visibilitychange', () => { if (document.hidden) reschedule().catch(() => {}); });
}
