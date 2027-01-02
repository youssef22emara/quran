// يعمل في الخلفية (كل ساعة تقريبًا) وينبّه بالإعلان الجديد من لوحة التحكم أو بنسخة جديدة
const SITE = 'https://app-nouralhayat.vercel.app';
const APK_URL = 'https://github.com/youssef22emara/quran/releases/download/web-latest/apk.json';
const NATIVE = __NATIVE__;

const read = (key) => { const item = CapacitorKV.get(key); return typeof item === 'string' ? item : item?.value; };
const json = async (url) => {
  const response = await fetch(`${url}?t=${Date.now()}`);
  return response.status === 200 ? response.json() : null;
};
const notify = (id, title, body) => CapacitorNotifications.schedule([{ id, title, body, channelId: 'news', smallIcon: 'ic_stat_nh', autoCancel: true }]);

addEventListener('checkNews', async (resolve, reject) => {
  try {
    const ui = await json(`${SITE}/data/ui.json`);
    if (ui) {
      const today = new Date().toISOString().slice(0, 10);
      const live = (ui.announcements || []).filter((a) => a.active && a.where !== 'web' && (!a.until || a.until >= today));
      const seen = read('seen');
      const known = seen ? JSON.parse(seen) : null;
      // أول تشغيل: نسجّل الموجود دون تنبيه
      if (known) live.filter((a) => !known.includes(a.id)).forEach((a, i) => notify(3000 + i, a.title || 'جديد نور الحياة', a.text || ''));
      CapacitorKV.set('seen', JSON.stringify([...new Set([...(known || []), ...live.map((a) => a.id)])].slice(-50)));
    }
    const apk = await json(APK_URL);
    if (apk && apk.native > NATIVE && read('apk') !== String(apk.native)) {
      notify(2999, 'تحديث جديد للتطبيق', 'افتح التطبيق واضغط «تحديث»');
      CapacitorKV.set('apk', String(apk.native));
    }
    resolve();
  } catch (error) {
    reject(String(error));
  }
});
