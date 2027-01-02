/* إضافات الواجهة التي تتحكم فيها لوحة التحكم (data/ui.json):
   1) ترتيب أقسام الرئيسية وأزرار الخدمات  2) فقاعة الذكر تحت الشعار
   3) الإعلان الافتتاحي                    4) شارة «جديد»
   كل النصوص تُكتب بـ textContent، والروابط تُفحص قبل استخدامها. */
(function () {
  'use strict';
  var CACHE = 'noor_ui_v1', SEEN = 'noor_ads_seen_v1', DAY = 864e5;
  var isHome = !!document.getElementById('homeRoot');
  var ui = null, newMap = {}, bubbleTimer = null, adsDone = false, observer = null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(c) {
    var i = el('i', /^[a-z0-9 -]{3,80}$/i.test(c || '') ? c : 'fa-solid fa-star');
    i.setAttribute('aria-hidden', 'true');
    return i;
  }
  function store(area, key, val) {
    try { if (val === undefined) return window[area].getItem(key); window[area].setItem(key, val); } catch (e) {}
    return null;
  }
  function json(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  /* رابط داخلي (/...) أو http(s) فقط */
  function safeUrl(u) {
    u = String(u || '').trim();
    if (/^https?:\/\//i.test(u) || (u.charAt(0) === '/' && u.charAt(1) !== '/')) return u;
    if (/^imges\//.test(u)) return '/' + encodeURI(u);
    return null;
  }
  function keyOf(href) {
    try {
      var u = new URL(href, location.href);
      if (u.origin !== location.origin) return u.href;
      return decodeURIComponent(u.pathname).replace(/\/index\.html$/, '/') + decodeURIComponent(u.search);
    } catch (e) { return ''; }
  }

  /* ---------- أقسام الرئيسية وأزرار الخدمات ---------- */
  function renderHome() {
    var root = document.getElementById('homeRoot');
    if (!root || !ui.home) return;
    (ui.home.sections || []).forEach(function (s) {
      var node = root.querySelector('[data-section="' + String(s.id).replace(/[^a-z-]/g, '') + '"]');
      if (!node) return;
      node.hidden = s.visible === false;
      var t = node.querySelector('.section-title');
      if (t && s.title) t.textContent = s.title;
      root.appendChild(node);
    });
    var grid = document.getElementById('tiles');
    if (!grid || !ui.home.tiles) return;
    grid.textContent = '';
    ui.home.tiles.forEach(function (t) {
      if (t.visible === false) return;
      var qibla = t.href === '#qibla', href = qibla ? null : safeUrl(t.href);
      if (!qibla && !href) return;
      var a = el(qibla ? 'button' : 'a', 'tile');
      if (qibla) { a.type = 'button'; a.addEventListener('click', function () { if (window.showQibla) window.showQibla(); }); }
      else { a.href = href; if (/^https?:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }
      a.setAttribute('data-new-key', 'tile:' + t.id);
      var ic = el('span', 'tile-ic'); ic.appendChild(icon(t.icon));
      a.append(ic, el('span', 'tile-lb', t.label || ''));
      grid.appendChild(a);
    });
  }

  /* ---------- دعاء متغيّر ---------- */
  var duaTimer = null, duaShift = 0;
  function renderDua() {
    var text = document.getElementById('duaText'), src = document.getElementById('duaSource');
    var items = ((ui.dua && ui.dua.items) || []).filter(function (x) { return x.active !== false && x.text; });
    if (!text || !src || !items.length) return;
    var span = Math.max(0.5, Number(ui.dua.minutes) || 2) * 60000, shown = -1;
    function tick() {
      var now = Date.now(), i = (Math.floor(now / span) + duaShift) % items.length;
      if (i !== shown) {
        shown = i;
        text.textContent = items[i].text;
        src.textContent = items[i].source || '';
        text.classList.toggle('long', items[i].text.length > 130);
        text.classList.remove('dua-in'); void text.offsetWidth; text.classList.add('dua-in');
      }
      var bar = document.getElementById('duaBar');
      if (bar) bar.style.width = (now % span) / span * 100 + '%';
    }
    var next = document.getElementById('duaNext'), copy = document.getElementById('duaCopy');
    if (next) next.onclick = function () { duaShift++; tick(); };
    if (copy) copy.onclick = function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text.textContent).then(function () {
        copy.textContent = 'تم النسخ ✓';
        setTimeout(function () { copy.textContent = 'نسخ'; }, 1500);
      }).catch(function () {});
    };
    clearInterval(duaTimer);
    tick();
    duaTimer = setInterval(tick, 1000);
  }

  /* ---------- سحب شريط القرّاء بالماوس وعجلة التمرير (على الكمبيوتر) ---------- */
  function dragScroll(bar) {
    if (!bar) return;
    var startX = 0, startLeft = 0, down = false, moved = false;
    bar.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = bar.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; bar.classList.add('dragging'); }
      if (moved) bar.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () { down = false; bar.classList.remove('dragging'); });
    bar.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    bar.addEventListener('dragstart', function (e) { e.preventDefault(); });
    bar.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var before = bar.scrollLeft;
      bar.scrollBy({ left: -e.deltaY, behavior: 'instant' });
      if (bar.scrollLeft !== before) e.preventDefault(); // في آخر الشريط تكمل الصفحة تمريرها
    }, { passive: false });
  }
  dragScroll(document.getElementById('scholarsBar'));
  dragScroll(document.getElementById('videosScroll'));

  /* ---------- فقاعة الذكر تحت الشعار ---------- */
  function renderBubble() {
    var old = document.getElementById('nbSlot');
    if (old) old.remove();
    clearInterval(bubbleTimer);
    var b = ui.bubble || {};
    var items = (b.items || []).filter(function (x) { return x.active !== false && x.text; });
    if (!b.enabled || !items.length || (!b.allPages && !isHome)) return;
    var head = document.querySelector('site-header');
    if (!head) return;
    var slot = el('div', 'nb-slot'); slot.id = 'nbSlot';
    var btn = el('button', 'nb'); btn.type = 'button'; btn.title = 'اضغط للذكر التالي';
    var txt = el('span', 'nb-text');
    btn.appendChild(txt);
    slot.appendChild(btn);
    head.appendChild(slot);
    var n = Math.floor(Math.random() * items.length);
    function show() {
      txt.textContent = items[n % items.length].text;
      btn.classList.remove('nb-in'); void btn.offsetWidth; btn.classList.add('nb-in');
    }
    function start() {
      clearInterval(bubbleTimer);
      if (items.length > 1) bubbleTimer = setInterval(function () { if (!document.hidden) { n++; show(); } }, Math.max(5, Number(b.seconds) || 12) * 1000);
    }
    btn.addEventListener('click', function () { n++; show(); start(); });
    show(); start();
  }

  /* ---------- الإعلان الافتتاحي ---------- */
  function seenList(area) { try { return JSON.parse(store(area, SEEN)) || []; } catch (e) { return []; } }
  function dueAds() {
    var now = Date.now(), once = seenList('localStorage'), ses = seenList('sessionStorage');
    // «where» من لوحة التحكم: الموقع فقط أو التطبيق فقط أو كلاهما
    var here = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? 'app' : 'web';
    return (ui.announcements || []).filter(function (a) {
      if (a.active === false) return false;
      if (a.where && a.where !== 'all' && a.where !== here) return false;
      if (a.until && now > new Date(a.until + 'T23:59:59').getTime()) return false;
      var id = a.id + ':' + (a.updated || '');
      if (a.frequency === 'once') return once.indexOf(id) < 0;
      if (a.frequency === 'always') return true;
      return ses.indexOf(id) < 0;
    });
  }
  function markSeen(a) {
    var area = a.frequency === 'once' ? 'localStorage' : 'sessionStorage';
    var l = seenList(area), id = a.id + ':' + (a.updated || '');
    if (l.indexOf(id) < 0) l.push(id);
    store(area, SEEN, JSON.stringify(l.slice(-50)));
  }
  function mediaNode(a) {
    var src = safeUrl(a.media);
    if (!src) return null;
    if (a.type === 'image') {
      var img = el('img', 'ad-media'); img.src = src; img.alt = a.title || 'إعلان';
      return img;
    }
    if (a.type !== 'video') return null;
    var yt = src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    if (yt) {
      var f = el('iframe', 'ad-media ad-video');
      f.src = 'https://www.youtube.com/embed/' + yt[1] + '?rel=0';
      f.title = a.title || 'فيديو'; f.allow = 'accelerometer; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      return f;
    }
    if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(src)) {
      var v = el('video', 'ad-media ad-video'); v.src = src; v.controls = true; v.playsInline = true; v.preload = 'metadata';
      return v;
    }
    var l = el('a', 'ad-btn', 'مشاهدة الفيديو'); l.href = src; l.target = '_blank'; l.rel = 'noopener noreferrer';
    return l;
  }
  function showAds() {
    if (adsDone) return;
    var list = dueAds();
    if (!list.length || !window.HTMLDialogElement) return;
    adsDone = true;
    var d = el('dialog', 'ad'), i = 0;
    d.setAttribute('aria-label', 'إعلان');
    function draw() {
      var a = list[i];
      d.textContent = '';
      var x = el('button', 'ad-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'إغلاق'); x.onclick = function () { d.close(); };
      var body = el('div', 'ad-body');
      var m = mediaNode(a);
      if (m) body.appendChild(m);
      if (a.title) body.appendChild(el('h2', 'ad-title', a.title));
      if (a.text) body.appendChild(el('p', 'ad-text', a.text));
      var foot = el('div', 'ad-foot');
      var href = safeUrl(a.link);
      if (href) {
        var go = el('a', 'ad-btn', a.linkLabel || 'اذهب الآن'); go.href = href;
        if (/^https?:/i.test(href)) { go.target = '_blank'; go.rel = 'noopener noreferrer'; }
        foot.appendChild(go);
      }
      if (i < list.length - 1) {
        var nx = el('button', 'ad-btn ghost', 'التالي (' + (i + 1) + '/' + list.length + ')'); nx.type = 'button';
        nx.onclick = function () { i++; draw(); };
        foot.appendChild(nx);
      }
      body.appendChild(foot);
      d.append(x, body);
      markSeen(a);
    }
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    draw();
    document.body.appendChild(d);
    d.showModal();
  }

  /* ---------- شارة «جديد» ---------- */
  function fresh(key, added) {
    var b = ui.badge || {};
    if (b.enabled === false) return false;
    var o = (b.items || {})[key] || {};
    var since = Date.parse(o.since || added || '');
    var days = o.days != null ? Number(o.days) : Number(b.days != null ? b.days : 7);
    var age = Date.now() - since;
    return days > 0 && age >= 0 && age < days * DAY;
  }
  /* يبني خريطة: الرابط أو المفتاح ← هل هو جديد */
  function buildNewMap() {
    return Promise.all(['reciters', 'videos', 'lists', 'azkar', 'site', 'nav'].map(function (n) { return json('/data/' + n + '.json'); })).then(function (d) {
      var map = {};
      var put = function (k, key, added) { if (k && fresh(key, added)) map[k] = true; };
      (d[0] || []).forEach(function (r) { if (r.page) put(keyOf('/' + r.page), 'reciter:' + r.id, r.added); });
      (d[1] || []).forEach(function (v) { put('video:' + v.id, 'video:' + v.id, v.added); });
      (d[2] || []).forEach(function (l) { put('list:' + l.id, 'list:' + l.id, l.added); });
      (d[3] || []).forEach(function (c) { put(keyOf('/zekr/azkar.html?c=' + c.id), 'azkar:' + c.id, c.added); });
      ((d[4] && d[4].groups) || []).forEach(function (g) {
        (g.items || []).forEach(function (m) { if (safeUrl(m.href)) put(keyOf(m.href), 'menu:' + m.id, m.added); });
      });
      ((d[5] && d[5].items) || []).forEach(function (m) { if (safeUrl(m.href)) put(keyOf(m.href), 'nav:' + m.id, m.added); });
      ((ui.home && ui.home.tiles) || []).forEach(function (t) { put('tile:' + t.id, 'tile:' + t.id, t.added); });
      ((ui.home && ui.home.sections) || []).forEach(function (s) { put('section:' + s.id, 'section:' + s.id, s.added); });
      newMap = map;
    });
  }
  function isNewNode(n) {
    var k = n.getAttribute('data-new-key');
    if (k && newMap[k]) return true;
    if (n.tagName !== 'A') return false;
    var raw = n.getAttribute('href') || '';
    if (!raw || raw.charAt(0) === '#') return false;
    if (newMap[keyOf(n.href)]) return true;
    try {
      var q = new URL(n.href, location.href).searchParams;
      return !!((q.get('v') && newMap['video:' + q.get('v')]) || (!q.get('v') && q.get('list') && newMap['list:' + q.get('list')]));
    } catch (e) { return false; }
  }
  function decorate() {
    document.querySelectorAll('.nw').forEach(function (n) { if (!isNewNode(n.parentNode)) n.remove(); });
    document.querySelectorAll('a[href], [data-new-key]').forEach(function (n) {
      if (n.closest('.ad, .see-all') || n.classList.contains('see-all') || n.querySelector(':scope > .nw') || !isNewNode(n)) return;
      n.classList.add('has-nw');
      n.appendChild(el('span', 'nw', 'جديد'));
    });
  }
  function watch() {
    decorate();
    if (observer) return;
    var t;
    observer = new MutationObserver(function () { clearTimeout(t); t = setTimeout(decorate, 150); });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- التشغيل ---------- */
  function apply(data) {
    ui = data;
    renderHome();
    renderBubble();
    renderDua();
    buildNewMap().then(watch);
  }
  var cached = null;
  try { cached = JSON.parse(store('localStorage', CACHE)); } catch (e) {}
  if (cached) apply(cached);
  json('/data/ui.json').then(function (d) {
    if (d) {
      store('localStorage', CACHE, JSON.stringify(d));
      if (!cached || JSON.stringify(d) !== JSON.stringify(cached)) apply(d);
    }
    if (ui) showAds(); // من الملف المنشور، حتى لا يظهر إعلان محذوف من النسخة المحفوظة
  });
})();
