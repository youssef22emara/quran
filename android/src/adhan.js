// صوت الأذان: يُختار من لوحة التحكم (data/adhan.json) ويُنزَّل للهاتف ليعمل دون إنترنت
import { CapacitorHttp, registerPlugin } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileTransfer } from '@capacitor/file-transfer';

export const Adhan = registerPlugin('Adhan');

const SITE = 'https://app-nouralhayat.vercel.app';
const KEY = 'nh-adhan';
const DEFAULT = 'sounds/adhan.mp3'; // مرفق داخل التطبيق

export async function syncAdhan() {
  if (!navigator.onLine) return;
  const response = await CapacitorHttp.get({ url: `${SITE}/data/adhan.json?t=${Date.now()}` });
  if (response.status !== 200) return;
  const wanted = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* قيمة تالفة */ }
  for (const kind of ['normal', 'fajr']) {
    const src = wanted[kind] || '';
    if (saved[kind]?.src === src) continue;
    if (!src || src === DEFAULT) { saved[kind] = { src, uri: '' }; continue; }
    // اسم جديد لكل ملف، فلا يُفسد تنزيلٌ ناقص الصوتَ القديم
    const path = `adhan/${kind}-${src.split('/').pop()}`;
    await Filesystem.mkdir({ path: 'adhan', directory: Directory.Data, recursive: true }).catch(() => {});
    const { uri } = await Filesystem.getUri({ path, directory: Directory.Data });
    await FileTransfer.downloadFile({ url: `${SITE}/${encodeURI(src)}`, path: uri });
    saved[kind] = { src, uri };
  }
  localStorage.setItem(KEY, JSON.stringify(saved));
  const filePath = (kind) => (saved[kind]?.uri ? decodeURIComponent(saved[kind].uri.replace(/^file:\/\//, '')) : '');
  await Adhan.setSounds({ normal: filePath('normal'), fajr: filePath('fajr') });
}
