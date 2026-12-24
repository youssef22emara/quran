/* قسم الأذكار: يقرأ data/azkar.json (التي تتحكم فيها لوحة التحكم)
   azkar.html                 كل الأقسام
   azkar.html?c=<id>          قراءة قسم (يكمل من حيث توقفت اليوم)
   azkar.html?c=<id>&z=<n>    فتح الذكر رقم n مباشرة                          */
(function () {
  'use strict';

  var BASE = 'azkar.html';
  var RING = 2 * Math.PI * 54;
  var app = document.getElementById('azApp');
  var toastEl = document.getElementById('azToast');
  var state = { cats: [], byId: {}, ready: false, failed: false };
  var cleanup = null, toastT;

  /* ---------- أدوات ---------- */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(p, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(p, x); }); return; }
    p.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  function icon(c) { return h('i', { class: /^[a-z0-9 -]{3,80}$/i.test(c || '') ? c : 'fa-solid fa-circle', 'aria-hidden': 'true' }); }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2300);
  }
  function brand() { return (window.NoorSite && window.NoorSite.name) || 'نور الحياة'; }
  function setTitle(t) { document.title = (t ? t + ' | ' : '') + 'الأذكار | ' + brand(); }
  function cnt(n) {
    if (n === 1) return 'ذكر واحد';
    if (n === 2) return 'ذكران';
    return n + (n <= 10 ? ' أذكار' : ' ذكراً');
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function vib(p) { if (lsGet('noor_az_vib', '1') === '1' && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }

  /* ---------- حفظ التقدّم اليومي ---------- */
  function loadProg(cat) {
    try {
      var o = JSON.parse(localStorage.getItem('noor_az_v1_' + cat.id));
      if (o && o.d === dayKey() && o.n === cat.items.length) return o;
    } catch (e) {}
    return { d: dayKey(), n: cat.items.length, i: 0, c: {}, done: false };
  }
  function saveProg(cat, p) { lsSet('noor_az_v1_' + cat.id, JSON.stringify(p)); }
  function doneItems(cat, p) {
    var n = 0;
    cat.items.forEach(function (it, k) { if ((p.c[k] || 0) >= it.count) n++; });
    return n;
  }
  function allDone(cat, p) { return cat.items.length > 0 && doneItems(cat, p) === cat.items.length; }

  /* ---------- الصفحة الرئيسية ---------- */
  function suggested() {
    var hr = new Date().getHours();
    if (hr >= 4 && hr < 12) return 'morning';
    if (hr >= 15 && hr < 21) return 'evening';
    if (hr >= 21 || hr < 4) return 'sleep';
    return null;
  }

  function viewHub() {
    setTitle('');
    var cats = state.cats;
    var completed = cats.filter(function (c) { return allDone(c, loadProg(c)); }).length;
    var now = suggested();

    var dots = h('span', { class: 'az-dots', 'aria-hidden': 'true' }, cats.map(function (c) {
      return h('i', { class: allDone(c, loadProg(c)) ? 'on' : '' });
    }));
    var hero = h('section', { class: 'az-hero' },
      h('span', { class: 'az-eyebrow' }, icon('fa-solid fa-hands-praying'), 'الأذكار اليومية'),
      h('h1', null, 'حصّن يومك بالأذكار'),
      h('p', null, 'اختر الورد المناسب لك، واضغط على العدّاد مع كل تكرار، وسيحفظ لك تقدّمك خلال اليوم.'),
      cats.length ? h('div', { class: 'az-today' }, dots, 'أكملت اليوم ' + completed + ' من ' + cats.length) : null);

    var grid = h('div', { class: 'az-grid' }, cats.map(function (c) {
      var p = loadProg(c), n = c.items.length, d = doneItems(c, p), ok = allDone(c, p);
      return h('a', { class: 'az-card', href: BASE + '?c=' + encodeURIComponent(c.id), 'data-route': '', 'data-accent': c.accent || 'emerald', 'aria-label': c.title },
        c.id === now && !ok ? h('span', { class: 'az-now' }, 'الأنسب الآن') : null,
        h('span', { class: 'az-ic' }, icon(c.icon)),
        h('div', null, h('h2', null, c.title), c.description ? h('p', null, c.description) : null),
        h('div', null,
          h('div', { class: 'az-pbar' }, h('i', { style: 'width:' + (n ? Math.round(d / n * 100) : 0) + '%' })),
          h('div', { class: 'az-meta', style: 'margin-top:9px' },
            n ? h('span', { class: ok ? 'az-ok' : '' }, ok ? 'اكتمل اليوم ✓' : (d ? d + ' من ' + n + ' اليوم' : cnt(n))) : h('span', null, 'قريباً'),
            h('span', { class: 'go' }, icon('fa-solid fa-arrow-left')))));
    }));

    show(h('div', { class: 'az-view' }, hero,
      cats.length ? grid : empty('fa-regular fa-clock', 'لا توجد أقسام بعد', 'ستظهر الأذكار هنا فور إضافتها.')));
  }

  /* ---------- قراءة قسم ---------- */
  function viewReader(id, z) {
    var cat = state.byId[id];
    if (!cat) return notFound();
    setTitle(cat.title);
    var items = cat.items, n = items.length;
    var p = loadProg(cat);
    if (z >= 1 && z <= n) { p.i = z - 1; p.done = false; }
    if (p.i >= n) p.i = 0;
    var autoT = null, doneView = false;

    var root = h('div', { class: 'az-view', 'data-accent': cat.accent || 'emerald' });
    var titleEl = h('h1', null, cat.title), posEl = h('span', null, '');
    var bar = h('i');
    var listBtn = h('button', { type: 'button', class: 'az-ibtn', 'aria-label': 'قائمة الأذكار', title: 'قائمة الأذكار' }, icon('fa-solid fa-list-ul'));
    var top = h('div', { class: 'az-top' },
      h('a', { class: 'az-ibtn', href: BASE, 'data-route': '', 'aria-label': 'كل الأذكار', title: 'كل الأذكار' }, icon('fa-solid fa-arrow-right')),
      h('div', { class: 'az-ttl' }, titleEl, posEl), listBtn);

    if (!n) {
      root.append(top, empty('fa-regular fa-clock', 'لا توجد أذكار في هذا القسم بعد', 'سنضيف أذكاراً هنا قريباً بإذن الله.',
        h('a', { class: 'az-btn pri', href: BASE, 'data-route': '' }, icon('fa-solid fa-arrow-right'), 'كل الأذكار')));
      show(root); return;
    }

    /* مكوّنات المشهد */
    var textEl = h('p', { class: 'az-text' }), noteEl = h('div', { class: 'az-note' });
    var card = h('article', { class: 'az-card-z' }, textEl, noteEl);
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 120 120'); svg.setAttribute('aria-hidden', 'true');
    var track = document.createElementNS(svgNS, 'circle'); track.setAttribute('class', 'az-track'); track.setAttribute('cx', '60'); track.setAttribute('cy', '60'); track.setAttribute('r', '54');
    var arcEl = document.createElementNS(svgNS, 'circle'); arcEl.setAttribute('class', 'az-arc'); arcEl.setAttribute('cx', '60'); arcEl.setAttribute('cy', '60'); arcEl.setAttribute('r', '54');
    arcEl.style.strokeDasharray = String(RING);
    svg.append(track, arcEl);
    var rn = h('span', { class: 'az-rn' }), rl = h('span', { class: 'az-rl' });
    var ring = h('button', { type: 'button', class: 'az-ring' }, svg, h('span', { class: 'az-center' }, rn, rl));
    var auto = h('button', { type: 'button', class: 'az-chip', 'aria-pressed': lsGet('noor_az_auto', '1') === '1' ? 'true' : 'false' }, icon('fa-solid fa-forward-step'), 'الانتقال التلقائي');
    var vb = h('button', { type: 'button', class: 'az-chip', 'aria-pressed': lsGet('noor_az_vib', '1') === '1' ? 'true' : 'false' }, icon('fa-solid fa-mobile-screen-button'), 'الاهتزاز');
    var prev = h('button', { type: 'button', class: 'az-btn', 'aria-label': 'الذكر السابق' }, icon('fa-solid fa-arrow-right'), 'السابق');
    var next = h('button', { type: 'button', class: 'az-btn pri', 'aria-label': 'الذكر التالي' }, 'التالي', icon('fa-solid fa-arrow-left'));
    var copyB = h('button', { type: 'button', class: 'az-btn sq', 'aria-label': 'نسخ الذكر', title: 'نسخ' }, icon('fa-regular fa-copy'));
    var shareB = h('button', { type: 'button', class: 'az-btn sq', 'aria-label': 'مشاركة', title: 'مشاركة' }, icon('fa-solid fa-share-nodes'));
    var resetB = h('button', { type: 'button', class: 'az-btn sq', 'aria-label': 'إعادة عدّ هذا الذكر', title: 'إعادة العدّ' }, icon('fa-solid fa-rotate-left'));
    var stage = h('div', { class: 'az-stage' }, card,
      h('div', { class: 'az-ringwrap' }, ring), h('div', { class: 'az-opts' }, auto, vb),
      h('div', { class: 'az-nav' }, prev, h('div', { class: 'az-tools' }, copyB, shareB, resetB), next));
    var doneBox = h('div');

    /* ورقة القائمة */
    var ov = h('div', { class: 'az-ov' });
    var shList = h('div', { class: 'az-sh-list' });
    var closeSh = h('button', { type: 'button', class: 'az-ibtn', 'aria-label': 'إغلاق' }, icon('fa-solid fa-xmark'));
    var sheet = h('aside', { class: 'az-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'قائمة الأذكار' },
      h('div', { class: 'az-sh-head' }, h('span', null, cat.title), closeSh), shList);

    root.append(top, h('div', { class: 'az-bar' }, bar), stage, doneBox, ov, sheet);

    /* الرسم */
    function paint() {
      var it = items[p.i], c = Math.min(p.c[p.i] || 0, it.count), left = it.count - c, fin = c >= it.count;
      textEl.textContent = it.text;
      noteEl.textContent = it.note || ''; noteEl.hidden = !it.note;
      posEl.textContent = 'الذكر ' + (p.i + 1) + ' من ' + n;
      bar.style.width = Math.round(doneItems(cat, p) / n * 100) + '%';
      arcEl.style.strokeDashoffset = String(RING * (1 - c / it.count));
      ring.classList.toggle('is-done', fin);
      rn.textContent = ''; rl.textContent = '';
      if (fin) { rn.appendChild(icon('fa-solid fa-check')); rl.textContent = 'تمّ'; }
      else { rn.textContent = String(left); rl.textContent = it.count === 1 ? 'اضغط' : 'متبقٍّ من ' + it.count; }
      ring.setAttribute('aria-label', fin ? 'اكتمل هذا الذكر' : 'اضغط للعدّ، المتبقي ' + left);
      prev.disabled = p.i === 0;
      next.disabled = false;
      next.firstChild.nodeValue = p.i === n - 1 ? 'إنهاء' : 'التالي';
    }
    function sheetPaint() {
      shList.textContent = '';
      items.forEach(function (it, k) {
        var d = (p.c[k] || 0) >= it.count;
        var r = h('button', { type: 'button', class: 'az-row' + (k === p.i ? ' cur' : '') + (d ? ' done' : '') },
          h('span', { class: 'n' }, d ? icon('fa-solid fa-check') : String(k + 1)), h('span', { class: 't' }, it.text),
          h('span', { class: 'c' }, (p.c[k] || 0) + '/' + it.count));
        r.addEventListener('click', function () { openSheet(false); go(k); });
        shList.appendChild(r);
      });
    }
    function openSheet(on) {
      if (on) sheetPaint();
      ov.classList.toggle('open', on); sheet.classList.toggle('open', on);
      if (on) { closeSh.focus(); var cur = shList.querySelector('.cur'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' }); }
    }

    function go(k, dir) {
      clearTimeout(autoT);
      showStage();
      var d = dir || (k >= p.i ? 'fwd' : 'back');
      p.i = Math.max(0, Math.min(n - 1, k)); saveProg(cat, p);
      card.classList.remove('in-fwd', 'in-back'); void card.offsetWidth; card.classList.add('in-' + d);
      paint();
    }
    function showStage() { doneView = false; stage.hidden = false; doneBox.hidden = true; doneBox.textContent = ''; }
    function finish(quiet) {
      clearTimeout(autoT);
      if (!allDone(cat, p)) {
        var firstOpen = items.findIndex(function (it, k) { return (p.c[k] || 0) < it.count; });
        toast('بقي ذكر لم يكتمل'); go(firstOpen, 'back'); return;
      }
      p.done = true; saveProg(cat, p); if (!quiet) vib([30, 60, 30]);
      doneView = true; stage.hidden = true; doneBox.hidden = false; doneBox.textContent = '';
      bar.style.width = '100%'; posEl.textContent = 'اكتمل الورد';
      doneBox.appendChild(h('div', { class: 'az-done' },
        h('div', { class: 'big' }, icon('fa-solid fa-check')),
        h('h2', null, 'ما شاء الله، أتممت ' + cat.title), h('p', null, 'تقبّل الله منك، وجعله في ميزان حسناتك.'),
        h('div', { class: 'acts' },
          h('button', { type: 'button', class: 'az-btn pri', onclick: function () { p = { d: dayKey(), n: n, i: 0, c: {}, done: false }; saveProg(cat, p); go(0, 'back'); } }, icon('fa-solid fa-rotate-left'), 'إعادة الورد'),
          h('button', { type: 'button', class: 'az-btn', onclick: function () { go(0, 'back'); } }, icon('fa-solid fa-eye'), 'مراجعة الأذكار'),
          h('a', { class: 'az-btn', href: BASE, 'data-route': '' }, icon('fa-solid fa-layer-group'), 'كل الأذكار'))));
    }

    function tap() {
      var it = items[p.i], c = p.c[p.i] || 0;
      if (c >= it.count) { if (p.i < n - 1) go(p.i + 1); else finish(); return; }
      c++; p.c[p.i] = c; saveProg(cat, p); vib(12); paint();
      if (c >= it.count) {
        vib([18, 40, 18]);
        ring.classList.remove('pulse'); void ring.offsetWidth; ring.classList.add('pulse');
        if (lsGet('noor_az_auto', '1') === '1') {
          var at = p.i;
          clearTimeout(autoT);
          autoT = setTimeout(function () { if (p.i !== at) return; if (p.i < n - 1) go(p.i + 1); else finish(); }, 650);
        }
      }
    }

    ring.addEventListener('click', tap);
    next.addEventListener('click', function () { if (p.i < n - 1) go(p.i + 1); else finish(); });
    prev.addEventListener('click', function () { if (p.i > 0) go(p.i - 1); });
    resetB.addEventListener('click', function () { clearTimeout(autoT); p.c[p.i] = 0; saveProg(cat, p); paint(); });
    listBtn.addEventListener('click', function () { openSheet(true); });
    closeSh.addEventListener('click', function () { openSheet(false); });
    ov.addEventListener('click', function () { openSheet(false); });
    function toggle(btn, key) {
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(on)); lsSet(key, on ? '1' : '0');
      });
    }
    toggle(auto, 'noor_az_auto'); toggle(vb, 'noor_az_vib');
    function text() { var it = items[p.i]; return it.text + (it.note ? '\n\n' + it.note : '') + '\n\n— ' + cat.title + ' • ' + brand(); }
    copyB.addEventListener('click', function () {
      var t = text();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast('تم نسخ الذكر'); }, function () { toast('تعذّر النسخ'); });
      else toast('تعذّر النسخ');
    });
    shareB.addEventListener('click', function () {
      var t = text();
      if (navigator.share) navigator.share({ text: t }).catch(function () {});
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast('تم نسخ الذكر للمشاركة'); }, function () {});
    });

    function onKey(e) {
      var t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape' && sheet.classList.contains('open')) { openSheet(false); return; }
      if (sheet.classList.contains('open') || doneView) return;
      if (e.key === 'ArrowLeft' && p.i < n - 1) go(p.i + 1);
      else if (e.key === 'ArrowRight' && p.i > 0) go(p.i - 1);
    }
    document.addEventListener('keydown', onKey);
    cleanup = function () { clearTimeout(autoT); document.removeEventListener('keydown', onKey); };

    show(root);
    if (p.done && allDone(cat, p) && !(z >= 1)) finish(true); else { showStage(); paint(); }
  }

  /* ---------- حالات عامة ---------- */
  function empty(ic, title, text, action) {
    return h('div', { class: 'az-empty' }, icon(ic), h('strong', null, title), text, action || null);
  }
  function notFound() {
    setTitle('غير موجود');
    show(empty('fa-regular fa-face-frown', 'هذا القسم غير موجود', 'ربما حُذف أو تغيّر رابطه.',
      h('a', { class: 'az-btn pri', href: BASE, 'data-route': '' }, icon('fa-solid fa-layer-group'), 'كل الأذكار')));
  }
  function skeleton() {
    var g = h('div', { class: 'az-grid', 'aria-hidden': 'true' });
    for (var i = 0; i < 3; i++) g.appendChild(h('div', { class: 'az-card az-sk' }, h('span', { class: 'az-ic' }), h('div', null, h('div', { class: 'sk' }), h('div', { class: 'sk', style: 'width:60%' }))));
    return g;
  }
  function failed() {
    return empty('fa-solid fa-wifi', 'تعذّر تحميل الأذكار', 'تأكد من الاتصال ثم حاول مرة أخرى.',
      h('button', { type: 'button', class: 'az-btn pri', onclick: load }, icon('fa-solid fa-rotate-right'), 'إعادة المحاولة'));
  }
  function show(node) {
    if (cleanup) { cleanup(); cleanup = null; }
    app.textContent = ''; app.appendChild(node);
  }

  /* ---------- التوجيه ---------- */
  function render(isNew) {
    var q = new URLSearchParams(location.search);
    if (!state.ready) { show(state.failed ? failed() : skeleton()); return; }
    var c = q.get('c');
    if (c) viewReader(c, parseInt(q.get('z'), 10) || 0); else viewHub();
    if (isNew !== false) window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function navigate(url) { history.pushState(null, '', url); render(true); }
  window.addEventListener('popstate', function () { render(false); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-route]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); navigate(a.getAttribute('href'));
  });

  function load() {
    state.failed = false; state.ready = false; render(true);
    fetch('../data/azkar.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (list) {
        state.cats = (list || []).filter(function (c) { return c && c.id && c.title && c.visible !== false; }).map(function (c) {
          c.items = (c.items || []).filter(function (i) { return i && i.text; }).map(function (i) {
            return { text: String(i.text), count: Math.max(1, parseInt(i.count, 10) || 1), note: i.note ? String(i.note) : '' };
          });
          return c;
        });
        state.byId = {}; state.cats.forEach(function (c) { state.byId[c.id] = c; });
        state.ready = true; render(true);
      })
      .catch(function () { state.failed = true; render(true); });
  }
  load();
})();
