// تنزيل السور وتشغيلها دون إنترنت (خاص بالتطبيق، لا يعمل في الموقع)
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileTransfer } from '@capacitor/file-transfer';
import { startUpdates, checkUpdate } from './update.js';
import { startMedia } from './media.js';
import { startScreen } from './screen.js';
import { startNotifications, notifyMenu } from './notify.js';

const SURAHS = 'الفاتحة,البقرة,آل عمران,النساء,المائدة,الأنعام,الأعراف,الأنفال,التوبة,يونس,هود,يوسف,الرعد,إبراهيم,الحجر,النحل,الإسراء,الكهف,مريم,طه,الأنبياء,الحج,المؤمنون,النور,الفرقان,الشعراء,النمل,القصص,العنكبوت,الروم,لقمان,السجدة,الأحزاب,سبأ,فاطر,يس,الصافات,ص,الزمر,غافر,فصلت,الشورى,الزخرف,الدخان,الجاثية,الأحقاف,محمد,الفتح,الحجرات,ق,الذاريات,الطور,النجم,القمر,الرحمن,الواقعة,الحديد,المجادلة,الحشر,الممتحنة,الصف,الجمعة,المنافقون,التغابن,الطلاق,التحريم,الملك,القلم,الحاقة,المعارج,نوح,الجن,المزمل,المدثر,القيامة,الإنسان,المرسلات,النبأ,النازعات,عبس,التكوير,الانفطار,المطففين,الانشقاق,البروج,الطارق,الأعلى,الغاشية,الفجر,البلد,الشمس,الليل,الضحى,الشرح,التين,العلق,القدر,البينة,الزلزلة,العاديات,القارعة,التكاثر,العصر,الهمزة,الفيل,قريش,الماعون,الكوثر,الكافرون,النصر,المسد,الإخلاص,الفلق,الناس'.split(',');
const DONE = 'nh-downloads';
const PENDING = 'nh-pending';

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const put = (key, url, item) => { const all = read(key); if (item) all[url] = item; else delete all[url]; write(key, all); };
const absolute = (url) => { try { return new URL(url, location.href).href; } catch { return url; } };
const mb = (bytes) => `${(bytes / 1048576).toFixed(1)} م.ب`;
const active = new Map(); // url -> نسبة التنزيل

// 1) أي مشغل يطلب سورة منزّلة يأخذ النسخة المحفوظة
const srcProperty = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
Object.defineProperty(HTMLMediaElement.prototype, 'src', {
  configurable: true,
  enumerable: true,
  get() { return srcProperty.get.call(this); },
  set(value) {
    const url = absolute(value);
    this.nhRemote = /^https?:/.test(url) && !url.startsWith(location.origin) ? url : null;
    const saved = read(DONE)[url];
    srcProperty.set.call(this, saved ? Capacitor.convertFileSrc(saved.uri) : value);
    setTimeout(refresh, 0);
  },
});

function toast(message) {
  let box = document.getElementById('nh-toast');
  if (!box) { box = document.createElement('div'); box.id = 'nh-toast'; document.body.append(box); }
  box.textContent = message;
  box.classList.add('show');
  clearTimeout(box.timer);
  box.timer = setTimeout(() => box.classList.remove('show'), 2800);
}

// 2) بيانات السورة الحالية
function surahNumber(text) {
  const name = (text || '').replace(/^.*?سورة\s+/, '').trim();
  return SURAHS.indexOf(name) + 1;
}
function groupName(url) {
  // في المصحف نعرف القارئ من رابط الصوت نفسه
  const picked = url && [...document.querySelectorAll('[data-server]')]
    .find((el) => el.dataset.server && url.startsWith(absolute(el.dataset.server)))
    ?.querySelector('.scholar-name')?.textContent.trim();
  const name = picked || document.getElementById('miniReciterName')?.textContent.trim()
    || document.querySelector('h1:not(.sr-only)')?.textContent || 'قارئ';
  const tab = document.querySelector('#rec-tabs .gl-tab.active');
  return tab && tab.dataset.rec !== 'main' ? `${name.trim()} — تلاوة أخرى` : name.trim();
}
function current() {
  const audio = document.querySelector('audio');
  if (!audio?.nhRemote) return null;
  const url = audio.nhRemote;
  const title = document.getElementById('current-surah') || document.getElementById('currentSurahName');
  const n = surahNumber(title?.textContent) || Number((decodeURIComponent(url).match(/(\d{3})[^/]*\.mp3$/) || [])[1]);
  return n ? { url, n, group: groupName(url) } : null;
}

// 3) التنزيل
async function sizeOf(uri) {
  try { return (await Filesystem.stat({ path: uri })).size; } catch { return 0; }
}
async function remove(url) {
  const item = read(DONE)[url] || read(PENDING)[url];
  if (item) await Filesystem.deleteFile({ path: item.uri }).catch(() => {});
  put(DONE, url); put(PENDING, url);
}
function complete(url, item, size) {
  put(DONE, url, { ...item, size });
  put(PENDING, url);
}
async function download({ url, n, group }) {
  if (read(DONE)[url]) return toast('السورة منزّلة بالفعل');
  if (active.has(url)) return toast('السورة قيد التنزيل');
  if (!navigator.onLine) return toast('تحتاج إلى الإنترنت لتنزيل السورة');
  active.set(url, 0);
  refresh();
  const hash = [...url].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7).toString(16);
  let listener;
  try {
    await Filesystem.mkdir({ path: 'surahs', directory: Directory.Data, recursive: true }).catch(() => {});
    const { uri } = await Filesystem.getUri({ path: `surahs/${hash}-${n}.mp3`, directory: Directory.Data });
    const item = { uri, n, group, total: 0 };
    put(PENDING, url, item);
    listener = await FileTransfer.addListener('progress', (p) => {
      if (p.url !== url || !p.lengthComputable || !p.contentLength) return;
      if (item.total !== p.contentLength) { item.total = p.contentLength; put(PENDING, url, item); }
      active.set(url, Math.floor((p.bytes / p.contentLength) * 100));
      refresh();
    });
    await FileTransfer.downloadFile({ url, path: uri, progress: true });
    const size = await sizeOf(uri);
    if (size < 10000 || (item.total && size < item.total)) throw new Error('incomplete');
    complete(url, item, size);
    toast(`تم تنزيل سورة ${SURAHS[n - 1]}`);
  } catch {
    await remove(url);
    toast('تعذّر التنزيل، تأكد من الاتصال ومساحة الهاتف');
  } finally {
    listener?.remove();
    active.delete(url);
    refresh();
  }
}
// تنزيلات بدأت في صفحة أخرى: نعتمدها عندما يكتمل حجمها
async function reconcile() {
  for (const [url, item] of Object.entries(read(PENDING))) {
    if (active.has(url)) continue;
    const size = await sizeOf(item.uri);
    if (item.total && size >= item.total) complete(url, item, size);
  }
}

// 4) الواجهة داخل صفحات القرّاء والمصحف
function refresh() {
  if (!document.body || location.pathname.endsWith('/downloads.html')) return;
  const done = read(DONE);
  const now = current();
  const percent = now && active.get(now.url);
  const text = now && done[now.url] ? 'منزّلة ✓' : percent !== undefined && percent !== null ? `${percent}%` : 'تنزيل';

  const button = document.getElementById('download-btn');
  if (button) {
    const label = button.parentElement.querySelector('.control-label');
    if (label && label.textContent !== text) label.textContent = text;
    button.classList.toggle('nh-saved', text === 'منزّلة ✓');
    const icon = button.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-check', text === 'منزّلة ✓');
      icon.classList.toggle('fa-download', text !== 'منزّلة ✓');
    }
  }
  let chip = document.getElementById('nh-chip');
  if (!button && now) {
    if (!chip) {
      chip = document.createElement('button');
      chip.id = 'nh-chip';
      chip.addEventListener('click', () => { const s = current(); if (s) download(s); });
      document.body.append(chip);
    }
    const chipText = text === 'تنزيل' ? `تنزيل سورة ${SURAHS[now.n - 1]}` : `سورة ${SURAHS[now.n - 1]}: ${text}`;
    if (chip.textContent !== chipText) chip.textContent = chipText;
  }

  const group = button ? groupName() : null;
  const saved = new Set(Object.values(done).filter((d) => d.group === group).map((d) => d.n));
  document.querySelectorAll('li').forEach((li) => {
    const n = Number(li.dataset.n) || surahNumber(li.textContent.trim().startsWith('سورة') ? li.textContent : '');
    if (n) li.classList.toggle('nh-downloaded', saved.has(n));
  });
}

document.addEventListener('click', (event) => {
  if (!event.target.closest?.('#download-btn')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const now = current();
  if (now) download(now); else toast('اختر سورة أولًا');
}, true);

// رابط التنزيلات أسفل القائمة الجانبية، وخيارات التطبيق في صفحة الإعدادات
const item = (icon, title, note) => `<span class="st-ic"><i class="fa-solid ${icon}" aria-hidden="true"></i></span><span class="st-lb">${title}<small>${note}</small></span>`;

function menuLink() {
  const foot = document.querySelector('.drawer .dr-foot');
  if (!foot || document.getElementById('nh-menu')) return;
  const link = document.createElement('a');
  link.id = 'nh-menu';
  link.className = 'dr-item';
  link.href = '/downloads.html';
  link.innerHTML = '<span class="dr-ic"><i class="fa-solid fa-circle-down" aria-hidden="true"></i></span><span class="dr-lb">التنزيلات</span>';
  foot.prepend(link);
}

function appSettings() {
  const box = document.getElementById('nh-app-settings');
  if (!box) return;
  box.innerHTML = `<h2 class="st-title">التطبيق</h2><section class="st-card">
    <a class="st-item" href="/downloads.html">${item('fa-circle-down', 'التنزيلات', 'السور المحفوظة ومساحتها')}</a>
    <button type="button" class="st-item" id="nh-check">${item('fa-rotate', 'تحقق من التحديث', '')}</button>
  </section>`;
  box.prepend(notifyMenu(toast));
  box.querySelector('#nh-check').addEventListener('click', () => checkUpdate(toast, true, true));
  fetch('/vendor/version.json').then((r) => r.json()).then(({ version }) => {
    box.querySelector('#nh-check small').textContent =
      `نسخة المحتوى: ${new Date(version * 1000).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}`;
  }).catch(() => {});
}

startUpdates(toast);
startScreen();
startNotifications();
startMedia((url) => groupName(url));

document.addEventListener('DOMContentLoaded', () => {
  let timer;
  new MutationObserver(() => { menuLink(); clearTimeout(timer); timer = setTimeout(refresh, 100); })
    .observe(document.body, { childList: true, subtree: true });
  menuLink();
  appSettings();
  reconcile().then(refresh);
});

window.NurDownloads = { read: () => ({ done: read(DONE), pending: read(PENDING) }), download, remove, reconcile, mb, SURAHS, active };
