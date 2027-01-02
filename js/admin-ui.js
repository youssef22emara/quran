/* تبويب «الواجهة والإعلانات» في لوحة التحكم. يستخدم أدوات admin.html (store, save, row, toast...) */

/* العناصر القابلة لأخذ «جديد» في كل ملف: [المفتاح, الاسم, الكائن] */
function itemsOf(key, d) {
  if (!d) return [];
  if (key === 'reciters') return d.map(x => ['reciter:' + x.id, 'قارئ: ' + x.name, x]);
  if (key === 'videos') return d.map(x => ['video:' + x.id, 'فيديو: ' + x.title, x]);
  if (key === 'lists') return d.map(x => ['list:' + x.id, 'قائمة: ' + x.title, x]);
  if (key === 'azkar') return d.map(x => ['azkar:' + x.id, 'قسم أذكار: ' + x.title, x]);
  if (key === 'nav') return (d.items || []).map(x => ['nav:' + x.id, 'الشريط السفلي: ' + x.label, x]);
  if (key === 'site') return (d.groups || []).flatMap(g => g.items || []).map(x => ['menu:' + x.id, 'القائمة: ' + x.label, x]);
  if (key === 'ui') return ((d.home && d.home.tiles) || []).map(x => ['tile:' + x.id, 'زر: ' + x.label, x])
    .concat(((d.home && d.home.sections) || []).map(x => ['section:' + x.id, 'قسم: ' + x.title, x]));
  return [];
}
/* المعرّف ← عدد العناصر داخله (لأقسام الأذكار: إضافة ذكر تجعل القسم جديداً) */
function snapshot(key, d) {
  return new Map(itemsOf(key, d).map(([k, , o]) => [k, key === 'azkar' ? (o.items || []).length : 0]));
}
function stampNew(key, d, before) {
  if (!before) return;
  itemsOf(key, d).forEach(([k, , o]) => {
    const grew = key === 'azkar' && (o.items || []).length > before.get(k);
    if ((!before.has(k) && !o.added) || grew) o.added = new Date().toISOString();
  });
}

let uiReady = false, editA = null, editB = null, editT = null, editD = null;
const UI_EMPTY = { announcements: [], bubble: { enabled: false, allPages: false, seconds: 12, items: [] }, badge: { enabled: true, days: 7, items: {} }, home: { sections: [], tiles: [] } };
const uiData = () => {
  const v = store.ui.list;
  return v && !Array.isArray(v) && v.home ? v : JSON.parse(JSON.stringify(UI_EMPTY));
};
async function saveUI(mutator, msg) {
  const before = JSON.parse(JSON.stringify(uiData()));
  const next = JSON.parse(JSON.stringify(before));
  mutator(next);
  store.ui.list = next;
  let ok = true;
  try { await save('ui', msg); toast('تم الحفظ، وسيظهر التغيير بعد النشر'); }
  catch (err) { store.ui.list = before; toast(err.message, true); ok = false; }
  renderU();
  return ok;
}
const uid = p => p + Date.now().toString(36);
const moveIn = (arr, k, d) => { [arr[k], arr[k + d]] = [arr[k + d], arr[k]]; };
const okLink = u => /^https?:\/\/\S+$/i.test(u) || /^\/(?!\/)\S*$/.test(u);
const onOff = x => x === false ? 'إظهار' : 'إخفاء';

function listActions(arr, k, get, msg) {
  const acts = [];
  if (k > 0) acts.push(['↑', () => saveUI(d => moveIn(get(d), k, -1), msg)]);
  if (k < arr.length - 1) acts.push(['↓', () => saveUI(d => moveIn(get(d), k, 1), msg)]);
  return acts;
}

function renderU() {
  const u = uiData();
  const fill = (id, arr, draw, empty) => {
    const box = $(id); box.textContent = '';
    if (!arr.length) box.innerHTML = '<div class="empty">' + empty + '</div>';
    arr.forEach((x, k) => box.append(draw(x, k)));
  };
  /* الإعلانات */
  const types = { text: 'نص', image: 'صورة', video: 'فيديو' };
  fill('#listA', u.announcements, (a, k) => row(a.type === 'image' ? (a.media.startsWith('/') ? a.media : imgSrc(a.media)) : '', (a.title || a.text || 'إعلان') + (a.active === false ? ' (متوقف)' : ''),
    types[a.type] + ({ web: ' • الموقع فقط', app: ' • التطبيق فقط' }[a.where] || '') + (a.until ? ' • حتى ' + a.until : ''), [
      ['تعديل', () => fillAd(a)],
      [a.active === false ? 'تشغيل' : 'إيقاف', () => saveUI(d => { d.announcements[k].active = a.active === false; }, 'تغيير حالة إعلان')],
      ['حذف', () => { if (confirm('حذف الإعلان؟')) saveUI(d => d.announcements.splice(k, 1), 'حذف إعلان'); }, 'danger']
    ]), 'لا توجد إعلانات.');
  /* الفقاعة */
  $('#bOn').checked = u.bubble.enabled; $('#bAll').checked = u.bubble.allPages; $('#bSec').value = u.bubble.seconds;
  fill('#listB', u.bubble.items, (b, k) => row('', b.text, b.active === false ? 'مخفي' : 'ظاهر', [
    ['تعديل', () => { editB = b.id; $('#bText').value = b.text; $('#addB').textContent = 'حفظ التعديل'; $('#bText').focus(); }],
    [onOff(b.active), () => saveUI(d => { d.bubble.items[k].active = b.active === false; }, 'ظهور ذكر الفقاعة')],
    ['حذف', () => { if (confirm('حذف؟')) saveUI(d => d.bubble.items.splice(k, 1), 'حذف من الفقاعة'); }, 'danger']
  ]), 'أضف ذكراً أو دعاءً.');
  /* فيديوهات الرئيسية */
  const hv = Object.assign({ list: 'prophets-stories', count: 5, layout: 'cinema', featured: '' }, u.videos);
  const options = (id, pairs, value) => { const s = $(id); s.textContent = ''; pairs.forEach(([v, t]) => s.add(new Option(t, v))); s.value = value; };
  options('#hvList', [['', 'أحدث الفيديوهات كلها'], ...store.lists.list.map(l => [l.id, l.title])], hv.list);
  options('#hvFeat', [['', '— بدون —'], ...store.videos.list.filter(v => v.kind !== 'audio').map(v => [v.id, v.title])], hv.featured);
  $('#hvCount').value = hv.count; $('#hvLayout').value = hv.layout;
  /* الدعاء */
  const dua = u.dua || { minutes: 2, items: [] };
  $('#dMin').value = dua.minutes;
  fill('#listD', dua.items, (x, k) => row('', x.text.length > 60 ? x.text.slice(0, 60) + '…' : x.text, x.source || '', [
    ['تعديل', () => { editD = k; $('#dText').value = x.text; $('#dSrc').value = x.source || ''; $('#addD').textContent = 'حفظ التعديل'; $('#dText').focus(); }],
    ['حذف', () => { if (confirm('حذف الدعاء؟')) saveUI(d => d.dua.items.splice(k, 1), 'حذف دعاء'); }, 'danger']
  ]), 'لا توجد أدعية.');
  /* أقسام الرئيسية */
  fill('#listH', u.home.sections, (s, k) => row('', s.title, s.visible === false ? 'مخفي' : 'ظاهر', [
    ...listActions(u.home.sections, k, d => d.home.sections, 'ترتيب أقسام الرئيسية'),
    ['الاسم', () => { const t = (prompt('اسم القسم', s.title) || '').trim(); if (t) saveUI(d => { d.home.sections[k].title = t; }, 'اسم قسم: ' + t); }],
    [onOff(s.visible), () => saveUI(d => { d.home.sections[k].visible = s.visible === false; }, 'ظهور قسم: ' + s.title)]
  ]), 'لا توجد أقسام.');
  /* الأزرار */
  fill('#listT', u.home.tiles, (t, k) => row('', t.label + (t.visible === false ? ' (مخفي)' : ''), t.href, [
    ...listActions(u.home.tiles, k, d => d.home.tiles, 'ترتيب الأزرار'),
    ['تعديل', () => { editT = t.id; $('#tLabel').value = t.label; $('#tHref').value = t.href; $('#tIcon').value = t.icon; $('#addT').textContent = 'حفظ التعديل'; $('#tLabel').focus(); }],
    [onOff(t.visible), () => saveUI(d => { d.home.tiles[k].visible = t.visible === false; }, 'ظهور زر: ' + t.label)],
    ['حذف', () => { if (confirm('حذف الزر؟')) saveUI(d => d.home.tiles.splice(k, 1), 'حذف زر: ' + t.label); }, 'danger']
  ]), 'لا توجد أزرار.');
  /* جديد */
  $('#gOn').checked = u.badge.enabled !== false; $('#gDays').value = u.badge.days;
  const all = ['reciters', 'videos', 'lists', 'azkar', 'nav', 'site', 'ui'].flatMap(key =>
    itemsOf(key, key === 'ui' ? u : key === 'nav' ? navData() : key === 'site' ? siteData() : store[key].list));
  const sel = $('#gItem'), old = sel.value; sel.textContent = '';
  all.forEach(([k, name]) => sel.add(new Option(name, k)));
  if (all.some(x => x[0] === old)) sel.value = old;
  const active = all.map(([k, name, o]) => {
    const ov = u.badge.items[k] || {}, days = ov.days != null ? ov.days : u.badge.days;
    const left = (Date.parse(ov.since || o.added || '') + days * 864e5 - Date.now()) / 864e5;
    return { k, name, left };
  }).filter(x => x.left > 0);
  fill('#listG', active, x => row('', x.name, 'باقي ' + Math.ceil(x.left) + ' يوم', [
    ['إزالة', () => saveUI(d => { d.badge.items[x.k] = { days: 0 }; }, 'إزالة «جديد»')]
  ]), 'لا يوجد شيء عليه «جديد» الآن.');
  const from = $('#aFrom'); from.textContent = '';
  from.add(new Option('— بدون —', ''));
  store.reciters.list.forEach(r => from.add(new Option(r.name, r.id)));
}

/* ---------- نموذج الإعلان ---------- */
function adType() {
  const t = $('#aType').value;
  $('#aImgBox').hidden = t !== 'image'; $('#aMediaBox').hidden = t === 'text';
}
function resetA() {
  editA = null; $('#aTitleH').textContent = 'إعلان جديد'; $('#addA').textContent = 'نشر الإعلان';
  ['#aTitle', '#aText', '#aFile', '#aMedia', '#aLink', '#aLinkLabel', '#aUntil', '#aFrom'].forEach(s => $(s).value = '');
  $('#aType').value = 'text'; $('#aWhere').value = 'all'; $('#aFreq').value = 'session'; adType();
}
function fillAd(a) {
  resetA(); editA = a.id; $('#aTitleH').textContent = 'تعديل الإعلان'; $('#addA').textContent = 'حفظ التعديل';
  $('#aWhere').value = a.where || 'all'; $('#aType').value = a.type; $('#aTitle').value = a.title || ''; $('#aText').value = a.text || ''; $('#aMedia').value = a.media || '';
  $('#aLink').value = a.link || ''; $('#aLinkLabel').value = a.linkLabel || ''; $('#aFreq').value = a.frequency || 'session'; $('#aUntil').value = a.until || '';
  adType(); $('#aTitle').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
/* تصغير الصورة في المتصفح قبل رفعها (أقصى بُعد 1200 بكسل) */
async function shrink(file) {
  const img = await createImageBitmap(file);
  const s = Math.min(1, 1200 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.82);
}

function initUI() {
  if (uiReady) return renderU();
  uiReady = true;
  $('#aType').onchange = adType;
  $('#aFrom').onchange = () => {
    const r = store.reciters.list.find(x => x.id === $('#aFrom').value);
    if (!r) return;
    $('#aType').value = 'image'; adType();
    $('#aTitle').value = 'قارئ جديد: ' + r.name; $('#aText').value = 'استمع الآن إلى القرآن الكريم بصوت الشيخ ' + r.name;
    $('#aMedia').value = /^https?:/.test(r.image) ? r.image : '/' + encodeURI(r.image);
    $('#aLink').value = '/' + encodeURI(r.page); $('#aLinkLabel').value = 'استمع الآن';
  };
  $('#cancelA').onclick = resetA;
  $('#addA').onclick = async e => {
    const a = { where: $('#aWhere').value, type: $('#aType').value, title: $('#aTitle').value.trim(), text: $('#aText').value.trim(), link: $('#aLink').value.trim(),
      linkLabel: $('#aLinkLabel').value.trim(), frequency: $('#aFreq').value, until: $('#aUntil').value };
    let media = $('#aMedia').value.trim();
    const file = a.type === 'image' && $('#aFile').files[0];
    if (a.type === 'text' && !a.title && !a.text) return toast('اكتب نص الإعلان', true);
    if (a.type !== 'text' && !media && !file) return toast('أضف الصورة أو رابط الفيديو', true);
    if (a.link && !okLink(a.link)) return toast('رابط الزر يجب أن يبدأ بـ / أو https://', true);
    if (a.type !== 'text' && !file && !okLink(media)) return toast('رابط الوسائط يجب أن يبدأ بـ / أو https://', true);
    busy(e.target, true);
    try {
      if (file) {
        const url = await shrink(file);
        const path = 'imges/ads/' + uid('ad-') + (url.startsWith('data:image/webp') ? '.webp' : '.png');
        await putFile(path, url.split(',')[1], 'صورة إعلان');
        media = '/' + path;
      }
      if (a.type !== 'text') a.media = media;
      const now = new Date().toISOString();
      const ok = await saveUI(d => {
        const k = d.announcements.findIndex(x => x.id === editA);
        if (k > -1) d.announcements[k] = Object.assign({ id: editA, active: d.announcements[k].active, updated: now }, a);
        else d.announcements.unshift(Object.assign({ id: uid('ad'), active: true, updated: now }, a));
      }, 'إعلان: ' + (a.title || a.type));
      if (ok) resetA();
    } catch (err) { toast(err.message, true); }
    busy(e.target, false);
  };

  $('#bOn').onchange = e => saveUI(d => { d.bubble.enabled = e.target.checked; }, 'تشغيل فقاعة الذكر');
  $('#bAll').onchange = e => saveUI(d => { d.bubble.allPages = e.target.checked; }, 'أماكن فقاعة الذكر');
  $('#bSec').onchange = e => saveUI(d => { d.bubble.seconds = Math.max(5, Number(e.target.value) || 12); }, 'سرعة فقاعة الذكر');
  const resetB = () => { editB = null; $('#bText').value = ''; $('#addB').textContent = 'إضافة'; };
  $('#cancelB').onclick = resetB;
  $('#addB').onclick = async () => {
    const text = $('#bText').value.trim();
    if (!text) return toast('اكتب النص', true);
    if (await saveUI(d => {
      const x = d.bubble.items.find(i => i.id === editB);
      if (x) x.text = text; else d.bubble.items.push({ id: uid('b'), text, active: true });
    }, 'ذكر الفقاعة')) resetB();
  };

  [['#hvList', 'list'], ['#hvCount', 'count'], ['#hvLayout', 'layout'], ['#hvFeat', 'featured']].forEach(([id, key]) => {
    $(id).onchange = e => saveUI(d => {
      d.videos = Object.assign({ list: 'prophets-stories', count: 5, layout: 'cinema', featured: '' }, d.videos);
      d.videos[key] = key === 'count' ? Math.min(30, Math.max(1, Number(e.target.value) || 5)) : e.target.value;
    }, 'إعدادات فيديوهات الرئيسية');
  });
  const withDua = d => (d.dua = d.dua || { minutes: 2, items: [] });
  const resetD = () => { editD = null; $('#dText').value = ''; $('#dSrc').value = ''; $('#addD').textContent = 'إضافة الدعاء'; };
  $('#cancelD').onclick = resetD;
  $('#dMin').onchange = e => saveUI(d => { withDua(d).minutes = Math.max(1, Number(e.target.value) || 2); }, 'مدة تغيير الدعاء');
  $('#addD').onclick = async () => {
    const text = $('#dText').value.trim(), source = $('#dSrc').value.trim();
    if (!text) return toast('اكتب نص الدعاء', true);
    if (await saveUI(d => {
      const list = withDua(d).items;
      if (editD != null) list[editD] = { text, source }; else list.unshift({ text, source });
    }, 'دعاء الرئيسية')) resetD();
  };

  const resetT = () => { editT = null; ['#tLabel', '#tHref', '#tIcon'].forEach(s => $(s).value = ''); $('#addT').textContent = 'إضافة زر'; };
  $('#cancelT').onclick = resetT;
  $('#addT').onclick = async () => {
    const label = $('#tLabel').value.trim(), href = $('#tHref').value.trim(), icon = $('#tIcon').value.trim() || 'fa-solid fa-star';
    if (!label) return toast('اكتب اسم الزر', true);
    if (href !== '#qibla' && !okLink(href)) return toast('الرابط يجب أن يبدأ بـ / أو https://', true);
    if (await saveUI(d => {
      const x = d.home.tiles.find(i => i.id === editT);
      if (x) Object.assign(x, { label, href, icon }); else d.home.tiles.push({ id: uid('t'), label, href, icon, visible: true });
    }, 'زر: ' + label)) resetT();
  };

  $('#gOn').onchange = e => saveUI(d => { d.badge.enabled = e.target.checked; }, 'تشغيل «جديد»');
  $('#gDays').onchange = e => saveUI(d => { d.badge.days = Math.max(0, Number(e.target.value) || 0); }, 'مدة «جديد»');
  $('#setG').onclick = () => {
    const k = $('#gItem').value, days = Math.max(0, Number($('#gItemDays').value) || 0);
    if (k) saveUI(d => { d.badge.items[k] = { days, since: new Date().toISOString() }; }, 'تعديل مدة «جديد»');
  };
  resetA();
  renderU();
}
