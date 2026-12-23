/* =========================================================
   البحث في الموقع (يُحمَّل عند أول ضغط على زر البحث)
   - في الصفحة الرئيسية وأي صفحة غير مصنَّفة: بحث في الموقع كله.
   - داخل قسم (الأذكار، المصحف، القرّاء، الفيديو): بحث في هذا القسم فقط،
     وزر «كل الموقع» يوسّع النطاق.
   - داخل الصفحات الأخرى (رمضان، العيد، المواقيت...): بحث في عناوين هذه الصفحة.
   - يتجاهل التشكيل والتطويل والفروق بين الهمزات والتاء المربوطة.
   ========================================================= */
(function () {
  'use strict';
  if (window.NoorSearch) return;

  var SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

  var AZKAR = [
    { title: 'أذكار الصباح', icon: 'fa-solid fa-sun', file: '/zekr/اذكار_الصباح/azkar-1.js', page: '/zekr/اذكار_الصباح/azkar-1.html' },
    { title: 'أذكار المساء', icon: 'fa-solid fa-cloud-moon', file: '/zekr/اذكار_المساء/azkar-2.js', page: '/zekr/اذكار_المساء/azkar-2.html' },
    { title: 'أذكار النوم', icon: 'fa-solid fa-bed', file: '/zekr/اذكار_النوم/azkar-3.js', page: '/zekr/اذكار_النوم/azkar-3.html' }
  ];

  var SCOPES = {
    all: { name: 'الموقع كله' },
    quran: { name: 'المصحف' },
    azkar: { name: 'الأذكار' },
    reciters: { name: 'القرّاء' },
    videos: { name: 'الفيديو' },
    page: { name: 'هذه الصفحة' }
  };
  var GROUPS = { pages: 'الأقسام', reciters: 'القرّاء', videos: 'الفيديو', lists: 'قوائم الفيديو', azkar: 'الأذكار', surahs: 'سور القرآن', ayat: 'الآيات', page: 'في هذه الصفحة' };

  /* ---------- أدوات النصوص ---------- */
  var DROP = /[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/;
  function normMap(s) {
    s = String(s == null ? '' : s);
    var n = '', map = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (DROP.test(c)) continue;
      if ('أإآٱ'.indexOf(c) > -1) c = 'ا';
      else if (c === 'ة') c = 'ه';
      else if (c === 'ى' || c === 'ئ') c = 'ي';
      else if (c === 'ؤ') c = 'و';
      else if (c >= '٠' && c <= '٩') c = String(c.charCodeAt(0) - 1632);
      else c = c.toLowerCase();
      n += c; map.push(i);
    }
    return { n: n, map: map };
  }
  function norm(s) { return normMap(s).n; }
  function tokens(q) { return norm(q).split(/\s+/).filter(Boolean); }

  // يرجع درجة المطابقة: 0 لا يطابق، وكلما زادت كانت أدق
  function score(title, body, toks) {
    var t = norm(title), b = body ? norm(body) : '', sc = 0;
    for (var i = 0; i < toks.length; i++) {
      var k = toks[i], at = t.indexOf(k);
      if (at === 0) sc += 6;
      else if (at > -1) sc += (t.charAt(at - 1) === ' ' ? 5 : 4);
      else if (b.indexOf(k) > -1) sc += 1;
      else return 0;
    }
    return sc;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(c) { var i = el('i'); i.className = c; i.setAttribute('aria-hidden', 'true'); return i; }
  function safeIcon(c) { return /^[a-z0-9 -]{3,80}$/i.test(c || '') ? c : 'fa-solid fa-circle'; }

  // يلفّ مواضع المطابقة في النص الأصلي بوسم mark
  function highlight(parent, text, toks) {
    var nm = normMap(text), ranges = [];
    toks.forEach(function (k) {
      var at = nm.n.indexOf(k);
      if (at > -1) ranges.push([nm.map[at], nm.map[at + k.length - 1] + 1]);
    });
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var pos = 0;
    ranges.forEach(function (r) {
      if (r[0] < pos) return;
      if (r[0] > pos) parent.appendChild(document.createTextNode(text.slice(pos, r[0])));
      parent.appendChild(el('mark', null, text.slice(r[0], r[1])));
      pos = r[1];
    });
    if (pos < text.length) parent.appendChild(document.createTextNode(text.slice(pos)));
  }
  // مقتطف حول أول مطابقة
  function snippet(text, toks, len) {
    var nm = normMap(text), at = -1;
    for (var i = 0; i < toks.length && at < 0; i++) at = nm.n.indexOf(toks[i]);
    if (text.length <= len) return text;
    var from = Math.max(0, (at > -1 ? nm.map[at] : 0) - 24);
    var to = Math.min(text.length, from + len);
    return (from > 0 ? '… ' : '') + text.slice(from, to).trim() + (to < text.length ? ' …' : '');
  }

  var GROUP_SCOPE = { azkar: 'azkar', reciters: 'reciters', videos: 'videos', lists: 'videos', surahs: 'quran', ayat: 'quran' };

  /* ---------- النطاق حسب الصفحة ---------- */
  function detectScope() {
    var p = '/';
    try { p = decodeURIComponent(location.pathname); } catch (e) { p = location.pathname; }
    if (p === '/' || /^\/index\.html$/.test(p)) return 'all';
    if (p.indexOf('/المصحف/') === 0) return 'quran';
    if (p.indexOf('/zekr/') === 0) return 'azkar';
    if (p === '/reciters.html' || p.indexOf('/scholars/') === 0) return 'reciters';
    if (p === '/prophets.html') return 'videos';
    return 'page';
  }

  /* ---------- مصادر البيانات (تُحمَّل عند الحاجة) ---------- */
  var cache = {};
  function once(key, fn) { return cache[key] || (cache[key] = fn()); }
  function getJson(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function pathUrl(p) { return /^https?:\/\//i.test(p || '') ? p : '/' + encodeURI(String(p || '').replace(/^\/+/, '')); }

  function loadPages() {
    return once('pages', function () {
      return getJson('/data/site.json').then(function (site) {
        var out = [];
        var groups = (site && site.groups) || [];
        groups.forEach(function (g) {
          (g.items || []).forEach(function (i) {
            if (!i || i.visible === false || !i.href) return;
            if (!/^\//.test(i.href) && !/^https?:\/\//i.test(i.href)) return;
            out.push({ group: 'pages', title: i.label || '', sub: i.sub || g.title || '', url: i.href, icon: i.icon, ext: /^https?:\/\//i.test(i.href) && i.href.indexOf(location.origin) !== 0 });
          });
        });
        if (!out.length) {
          [['الرئيسية', '/index.html', 'fa-solid fa-house'], ['المصحف الإلكتروني', '/المصحف/quran.html', 'fa-solid fa-book-quran'], ['القرّاء', '/reciters.html', 'fa-solid fa-microphone-lines'],
           ['الفيديو والقصص', '/prophets.html', 'fa-solid fa-circle-play'], ['الأذكار', '/zekr/azkar.html', 'fa-solid fa-person-praying'], ['السبحة', '/tasbeeh/tasbeeh.html', 'fa-solid fa-hands-praying'],
           ['مواقيت الصلاة', '/prayer-times.html', 'fa-solid fa-alarm-clock'], ['رمضان', '/ramadan.html', 'fa-solid fa-moon'], ['العيد', '/eid.html', 'fa-solid fa-gift']]
            .forEach(function (x) { out.push({ group: 'pages', title: x[0], sub: '', url: x[1], icon: x[2] }); });
        }
        return out;
      });
    });
  }
  function loadReciters() {
    return once('reciters', function () {
      return getJson('/data/reciters.json').then(function (list) {
        return (list || []).filter(function (r) { return r && r.name && r.page && r.visible !== false; }).map(function (r) {
          return { group: 'reciters', title: r.name, sub: 'استمع إلى القرآن بصوته', url: pathUrl(r.page), icon: 'fa-solid fa-microphone-lines', img: r.image ? pathUrl(r.image) : null };
        });
      });
    });
  }
  function loadVideos() {
    return once('videos', function () {
      return Promise.all([getJson('/data/videos.json'), getJson('/data/lists.json')]).then(function (r) {
        var lists = (r[1] || []).filter(function (l) { return l && l.id && l.title && l.visible !== false; });
        var byId = {}; lists.forEach(function (l) { byId[l.id] = l; });
        var out = [];
        lists.forEach(function (l) {
          out.push({ group: 'lists', title: l.title, body: l.description || '', sub: 'قائمة فيديو', url: '/prophets.html?list=' + encodeURIComponent(l.id), icon: 'fa-solid fa-layer-group' });
        });
        (r[0] || []).forEach(function (v) {
          if (!v || !v.id || !v.title) return;
          var who = (v.presenters || []).map(function (p) { return p.name; }).join(' ');
          var names = (v.lists || []).map(function (id) { return byId[id] && byId[id].title; }).filter(Boolean).join(' ');
          var ch = (v.channel && v.channel.name) || '';
          out.push({ group: 'videos', title: v.title, body: [v.description, ch, who, names].join(' '), sub: ch || names, url: '/prophets.html?v=' + encodeURIComponent(v.id), icon: v.kind === 'audio' ? 'fa-solid fa-headphones' : 'fa-solid fa-circle-play' });
        });
        return out;
      });
    });
  }
  function loadAzkar() {
    return once('azkar', function () {
      return Promise.all(AZKAR.map(function (a) {
        return fetch(encodeURI(a.file)).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }).then(function (txt) {
          var items = [], re = /\{\s*text:\s*"((?:[^"\\]|\\.)*)"\s*,\s*count:\s*(\d+)/g, m, n = 0;
          while ((m = re.exec(txt))) {
            n++;
            var t; try { t = JSON.parse('"' + m[1] + '"'); } catch (e) { t = m[1]; }
            items.push({ group: 'azkar', title: t, sub: a.title + ' • الذكر ' + n + (m[2] > 1 ? ' • ' + m[2] + ' مرات' : ''), url: a.page + '?z=' + n, icon: a.icon, long: true });
          }
          return items;
        });
      })).then(function (all) {
        var out = AZKAR.map(function (a) { return { group: 'pages', title: a.title, sub: 'الأذكار', url: a.page, icon: a.icon }; });
        return out.concat.apply(out, all);
      });
    });
  }
  function loadSurahs() {
    return Promise.resolve(SURAHS.map(function (s, i) {
      return { group: 'surahs', title: 'سورة ' + s, body: String(i + 1), sub: 'سورة رقم ' + (i + 1), url: '/المصحف/quran.html?surah=' + (i + 1), icon: 'fa-solid fa-book-quran', n: i + 1 };
    }));
  }
  function loadPageHeadings() {
    var out = [], seen = {};
    var skip = 'site-header, bottom-nav, .search-overlay, .drawer, .dr-ov';
    document.querySelectorAll('h1, h2, h3, h4, .section-title, [data-search]').forEach(function (h) {
      if (h.closest(skip)) return;
      var t = (h.getAttribute('data-search') || h.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length < 2 || t.length > 110 || seen[t]) return;
      seen[t] = 1;
      out.push({ group: 'page', title: t, sub: '', node: h, icon: 'fa-solid fa-location-dot' });
    });
    return Promise.resolve(out);
  }

  var SOURCES = {
    all: [loadPages, loadReciters, loadVideos, loadAzkar, loadSurahs],
    quran: [loadSurahs],
    azkar: [loadAzkar],
    reciters: [loadReciters],
    videos: [loadVideos],
    page: [loadPageHeadings]
  };
  function loadScope(scope) {
    return Promise.all(SOURCES[scope].map(function (f) { return f(); })).then(function (parts) {
      return [].concat.apply([], parts);
    });
  }

  /* ---------- الواجهة ---------- */
  var ui = null, state = { scope: 'all', section: 'all', q: '', rid: 0 }, timer, lastFocus = null;

  function build() {
    if (ui) return ui;
    var overlay = document.getElementById('searchOverlay');
    var input = document.getElementById('searchInput');
    var results = document.getElementById('searchResults');
    if (!overlay || !input || !results) return null;
    var box = overlay.querySelector('.search-box');
    var bar = el('div', 'sr-scope'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'نطاق البحث');
    var hint = el('div', 'sr-hint');
    var close = el('button', 'sr-close'); close.type = 'button'; close.setAttribute('aria-label', 'إغلاق البحث'); close.appendChild(icon('fa-solid fa-xmark'));
    var row = el('div', 'sr-row');
    box.insertBefore(row, input); row.appendChild(input); row.appendChild(close);
    box.insertBefore(bar, results);
    results.classList.add('sr-results');
    results.setAttribute('role', 'list');
    box.appendChild(hint);
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('enterkeyhint', 'search');
    input.setAttribute('aria-label', 'ابحث في الموقع');
    ui = { overlay: overlay, input: input, results: results, bar: bar, hint: hint, close: close };

    close.addEventListener('click', closeSearch);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 140); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { var f = results.querySelector('.sr-item'); if (f) { e.preventDefault(); f.focus(); } }
      else if (e.key === 'Enter') { var f2 = results.querySelector('.sr-item'); if (f2) { e.preventDefault(); f2.click(); } }
    });
    results.addEventListener('keydown', function (e) {
      var items = [].slice.call(results.querySelectorAll('.sr-item')), i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[i]).focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) input.focus(); else items[i - 1].focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeSearch();
    });
    return ui;
  }

  function setScope(scope) {
    state.scope = scope;
    ui.bar.querySelectorAll('button').forEach(function (b) {
      var on = b.getAttribute('data-scope') === scope;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
    ui.input.placeholder = scope === 'all' ? 'ابحث في الموقع كله' : scope === 'page' ? 'ابحث في عناوين هذه الصفحة' : 'ابحث في ' + SCOPES[scope].name;
    run();
  }

  // أزرار النطاق: [القسم الحالي] [كل الموقع]
  function pills(section) {
    ui.bar.textContent = '';
    if (section !== 'all') {
      [section, 'all'].forEach(function (k) {
        var b = el('button', 'sr-pill', k === 'all' ? 'كل الموقع' : (k === 'page' ? 'هذه الصفحة' : 'في ' + SCOPES[k].name));
        b.type = 'button'; b.setAttribute('data-scope', k);
        b.addEventListener('click', function () { setScope(k); ui.input.focus(); });
        ui.bar.appendChild(b);
      });
    }
    ui.bar.hidden = section === 'all';
  }

  function openSearch() {
    if (!build()) return;
    state.section = detectScope();
    pills(state.section);
    lastFocus = document.activeElement;
    ui.overlay.classList.add('open');
    document.documentElement.classList.add('dr-lock');
    ui.input.value = '';
    setScope(state.section);
    setTimeout(function () { ui.input.focus(); }, 30);
  }
  function closeSearch() {
    if (!ui) return;
    ui.overlay.classList.remove('open');
    document.documentElement.classList.remove('dr-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function itemEl(it, toks) {
    var a = el('a', 'sr-item');
    a.setAttribute('role', 'listitem');
    if (it.node) { a.href = '#'; }
    else { a.href = it.url; if (it.ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }
    var ic = el('span', 'sr-ic');
    if (it.img) { var im = el('img'); im.src = it.img; im.alt = ''; im.loading = 'lazy'; im.addEventListener('error', function () { ic.textContent = ''; ic.appendChild(icon(safeIcon(it.icon))); }); ic.classList.add('sr-img'); ic.appendChild(im); }
    else ic.appendChild(icon(safeIcon(it.icon)));
    var tx = el('span', 'sr-tx');
    var t = el('span', 'sr-t');
    var txt = it.long ? snippet(it.title, toks, 110) : it.title;
    if (toks.length) highlight(t, txt, toks); else t.textContent = txt;
    tx.appendChild(t);
    if (it.sub) tx.appendChild(el('span', 'sr-s', it.sub));
    a.append(ic, tx);
    a.addEventListener('click', function (e) {
      if (it.node) {
        e.preventDefault(); closeSearch();
        it.node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        it.node.classList.add('sr-flash'); setTimeout(function () { it.node.classList.remove('sr-flash'); }, 2200);
      }
    });
    return a;
  }

  function paint(list, toks, extraNote) {
    var box = ui.results; box.textContent = '';
    var perGroup = !toks.length ? 14 : (state.scope === 'all' ? 5 : 40);
    var order = ['pages', 'lists', 'videos', 'reciters', 'surahs', 'ayat', 'azkar', 'page'];
    var by = {}; list.forEach(function (x) { (by[x.group] = by[x.group] || []).push(x); });
    var shown = 0;
    order.forEach(function (g) {
      var arr = by[g]; if (!arr || !arr.length) return;
      var multiple = state.scope === 'all' || Object.keys(by).length > 1;
      if (multiple) box.appendChild(el('div', 'sr-group', GROUPS[g] + (arr.length > perGroup ? ' (' + arr.length + ')' : '')));
      arr.slice(0, perGroup).forEach(function (it) { box.appendChild(itemEl(it, toks)); shown++; });
      if (arr.length > perGroup && state.scope === 'all' && GROUP_SCOPE[g]) {
        var more = el('button', 'sr-more', 'عرض كل نتائج ' + GROUPS[g] + ' (' + arr.length + ')');
        more.type = 'button';
        more.addEventListener('click', function () { pills(GROUP_SCOPE[g]); setScope(GROUP_SCOPE[g]); ui.input.focus(); });
        box.appendChild(more);
      }
    });
    if (!shown) {
      var empty = el('div', 'sr-empty');
      empty.appendChild(icon('fa-solid fa-magnifying-glass'));
      empty.appendChild(el('strong', null, 'لا توجد نتائج'));
      empty.appendChild(document.createTextNode(state.scope === 'all' ? 'جرّب كلمة أخرى.' : 'لا شيء في «' + SCOPES[state.scope].name + '». جرّب «كل الموقع».'));
      box.appendChild(empty);
    }
    ui.hint.textContent = toks.length ? (shown ? shown + ' نتيجة' : '') + (extraNote || '') : '';
  }

  // اقتراحات عند عدم الكتابة
  function defaults(all) {
    if (state.scope === 'all') return all.filter(function (x) { return x.group === 'pages'; }).slice(0, 10);
    if (state.scope === 'azkar') return all.filter(function (x) { return x.group === 'pages'; });
    if (state.scope === 'quran') return all.filter(function (x) { return x.n && x.n <= 12; });
    if (state.scope === 'reciters') return all.slice(0, 10);
    if (state.scope === 'videos') return all.filter(function (x) { return x.group === 'lists'; });
    return all.slice(0, 14);
  }

  function run() {
    var rid = ++state.rid, q = ui.input.value.trim(), toks = tokens(q), scope = state.scope;
    ui.results.setAttribute('aria-busy', 'true');
    loadScope(scope).then(function (all) {
      if (rid !== state.rid) return;
      ui.results.removeAttribute('aria-busy');
      if (!toks.length) { paint(defaults(all), [], ''); return; }
      var scored = [];
      all.forEach(function (it, i) {
        var s = score(it.title, it.body, toks);
        if (s) scored.push({ it: it, s: s + (it.group === 'pages' ? 2 : 0), i: i });
      });
      scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
      var list = scored.map(function (x) { return x.it; });
      paint(list, toks, '');
      if (scope === 'quran' && q.length > 1) ayat(rid, q, toks);
    });
  }

  // بحث الآيات عبر واجهة quran.com (داخل المصحف فقط)
  function ayat(rid, q, toks) {
    if (/^\d+$/.test(q)) return;
    ui.hint.textContent = (ui.hint.textContent || '') + ' • جاري البحث في الآيات...';
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    fetch('https://api.quran.com/api/v4/search?size=8&language=ar&q=' + encodeURIComponent(q), ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        clearTimeout(to);
        if (rid !== state.rid) return;
        var res = d && d.search && d.search.results ? d.search.results : [];
        var extra = res.map(function (r) {
          var k = String(r.verse_key || '').split(':'), s = parseInt(k[0], 10), a = k[1];
          var txt = (r.text || (r.words || []).map(function (w) { return w.text; }).join(' ') || '').replace(/<[^>]+>/g, '');
          if (!s || !txt) return null;
          return { group: 'ayat', title: txt, long: true, sub: 'سورة ' + SURAHS[s - 1] + ' • آية ' + a, url: '/المصحف/quran.html?surah=' + s, icon: 'fa-solid fa-quote-right' };
        }).filter(Boolean);
        ui.hint.textContent = ui.hint.textContent.replace(' • جاري البحث في الآيات...', '');
        if (!extra.length) return;
        var box = ui.results, anchor = el('div', 'sr-group', GROUPS.ayat);
        var empty = box.querySelector('.sr-empty'); if (empty) empty.remove();
        box.appendChild(anchor);
        extra.forEach(function (it) { box.appendChild(itemEl(it, toks)); });
      })
      .catch(function () { clearTimeout(to); ui.hint.textContent = ui.hint.textContent.replace(' • جاري البحث في الآيات...', ''); });
  }

  window.NoorSearch = { open: openSearch, close: closeSearch, _norm: norm, _score: score, _detect: detectScope };
})();
