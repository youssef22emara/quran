/* صفحة الفيديو (على طراز يوتيوب): تقرأ data/videos.json و data/lists.json
   الروابط: prophets.html            الرئيسية (فيديوهات عشوائية)
            ?view=lists              كل القوائم
            ?list=<id>               قائمة واحدة
            ?v=<id>[&list=<id>]      مشاهدة فيديو أو سماع صوت
            ?q=<نص>                  بحث                                   */
(function () {
  'use strict';

  var BASE = 'prophets.html';
  var PAGE = 24;
  var app = document.getElementById('ytApp');
  var chipsEl = document.getElementById('ytChips');
  var searchEl = document.getElementById('ytSearch');
  var clearBtn = document.getElementById('ytClear');
  var toastEl = document.getElementById('ytToast');
  var state = { videos: [], lists: [], byId: {}, listById: {}, home: null, ready: false, failed: false };
  var scrollPos = {};
  var toastT, searchT;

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
  function add(parent, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(parent, x); }); return; }
    parent.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  function icon(cls) { return h('i', { class: cls, 'aria-hidden': 'true' }); }
  function safeUrl(u) {
    try { var x = new URL(String(u || '').trim()); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : null; }
    catch (e) { return null; }
  }
  function norm(s) {
    return String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase().trim();
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function hue(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 360; return n; }
  function avatar(name) {
    var a = h('span', { class: 'yt-avatar', 'aria-hidden': 'true' }, (name || '؟').trim().charAt(0) || '؟');
    a.style.background = 'hsl(' + hue(name || '') + ' 42% 40%)';
    return a;
  }
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }
  function countText(n) {
    if (n === 1) return 'فيديو واحد';
    if (n === 2) return 'فيديوان';
    return n + (n <= 10 ? ' فيديوهات' : ' فيديو');
  }
  function vHref(v, listId) {
    return BASE + '?v=' + encodeURIComponent(v.id) + (listId ? '&list=' + encodeURIComponent(listId) : '');
  }
  function lHref(id) { return BASE + '?list=' + encodeURIComponent(id); }
  function thumbSrc(v) {
    var t = safeUrl(v.thumb);
    if (t) return t;
    return v.kind === 'audio' ? null : 'https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg';
  }
  function thumbEl(v) {
    var src = thumbSrc(v);
    var ph = function () { return h('div', { class: 'yt-ph' }, icon(v.kind === 'audio' ? 'fa-solid fa-headphones' : 'fa-solid fa-play')); };
    if (!src) return ph();
    var img = h('img', { src: src, alt: '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', function () { if (img.parentNode) img.parentNode.replaceChild(ph(), img); });
    return img;
  }
  function chName(v) { return (v.channel && v.channel.name) || ''; }
  function listNames(v) {
    return (v.lists || []).map(function (id) { return state.listById[id]; }).filter(Boolean).map(function (l) { return l.title; });
  }

  /* ---------- مكوّنات ---------- */
  function card(v, listId) {
    var link = vHref(v, listId);
    var names = listNames(v);
    return h('article', { class: 'yt-card' },
      h('a', { class: 'yt-thumb', href: link, 'data-route': '', 'aria-label': v.title },
        thumbEl(v),
        v.kind === 'audio' ? h('span', { class: 'yt-badge' }, icon('fa-solid fa-headphones'), 'صوت') : null,
        h('span', { class: 'yt-play' }, icon('fa-solid fa-play'))),
      h('div', { class: 'yt-meta' },
        avatar(chName(v) || v.title),
        h('div', { class: 'yt-text' },
          h('a', { class: 'yt-title', href: link, 'data-route': '' }, v.title),
          chName(v) ? h('div', { class: 'yt-sub' }, chName(v)) : null,
          names.length ? h('div', { class: 'yt-sub' }, names.join(' • ')) : null)));
  }
  function nextCard(v, listId) {
    var link = vHref(v, listId);
    return h('article', { class: 'yt-ncard' },
      h('a', { class: 'yt-thumb', href: link, 'data-route': '', 'aria-label': v.title }, thumbEl(v),
        v.kind === 'audio' ? h('span', { class: 'yt-badge' }, icon('fa-solid fa-headphones'), 'صوت') : null),
      h('div', { class: 'yt-text' },
        h('a', { class: 'yt-title', href: link, 'data-route': '' }, v.title),
        chName(v) ? h('div', { class: 'yt-sub' }, chName(v)) : null));
  }
  function skeleton(n) {
    var g = h('div', { class: 'yt-grid', 'aria-hidden': 'true' });
    for (var i = 0; i < n; i++) {
      g.appendChild(h('div', { class: 'yt-card yt-sk' }, h('div', { class: 'yt-thumb' }),
        h('div', { class: 'yt-meta' }, h('span', { class: 'yt-avatar' }),
          h('div', { class: 'yt-text' }, h('div', { class: 'sk' }), h('div', { class: 'sk s' })))));
    }
    return g;
  }
  function empty(ic, title, text, action) {
    return h('div', { class: 'yt-empty' }, icon(ic), h('strong', null, title), text, action || null);
  }
  function homeBtn() {
    return h('a', { class: 'yt-btn pri', href: BASE, 'data-route': '' }, icon('fa-solid fa-house'), 'كل الفيديوهات');
  }
  // شبكة بصفحات: تعرض PAGE ثم زر «عرض المزيد»
  function pagedGrid(items, listId) {
    var wrap = h('div');
    var grid = h('div', { class: 'yt-grid' });
    var more = h('div', { class: 'yt-morewrap' });
    var shown = 0;
    function paint() {
      var next = items.slice(shown, shown + PAGE);
      next.forEach(function (v) { grid.appendChild(card(v, listId)); });
      shown += next.length;
      more.textContent = '';
      if (shown < items.length) {
        more.appendChild(h('button', { type: 'button', class: 'yt-btn', onclick: paint }, icon('fa-solid fa-angles-down'),
          'عرض المزيد (' + (items.length - shown) + ')'));
      }
    }
    paint();
    wrap.append(grid, more);
    return wrap;
  }

  /* ---------- الشرائح العلوية ---------- */
  function renderChips(active) {
    chipsEl.textContent = '';
    function chip(label, link, on, ic) {
      chipsEl.appendChild(h('a', { class: 'yt-chip' + (on ? ' on' : ''), href: link, 'data-route': '', 'aria-current': on ? 'page' : null },
        ic ? icon(ic) : null, label));
    }
    chip('الكل', BASE, active === 'home');
    chip('القوائم', BASE + '?view=lists', active === 'lists', 'fa-solid fa-layer-group');
    state.lists.forEach(function (l) { chip(l.title, lHref(l.id), active === 'list:' + l.id); });
    var on = chipsEl.querySelector('.on');
    if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  /* ---------- الصفحات ---------- */
  function viewHome() {
    if (!state.home) state.home = shuffle(state.videos.slice());
    setTitle('');
    renderChips('home');
    if (!state.home.length) return show(empty('fa-regular fa-circle-play', 'لا توجد فيديوهات بعد', 'ستظهر هنا الفيديوهات فور إضافتها.'));
    show(h('div', { class: 'yt-view' }, h('h1', { class: 'sr-only' }, 'فيديوهات نور الحياة'), pagedGrid(state.home, null)));
  }

  function viewLists() {
    setTitle('القوائم');
    renderChips('lists');
    var grid = h('div', { class: 'yt-grid' });
    state.lists.forEach(function (l) {
      var items = state.videos.filter(function (v) { return (v.lists || []).indexOf(l.id) > -1; });
      var cover = items.length ? thumbEl(items[0]) : h('div', { class: 'yt-ph' }, icon('fa-solid fa-layer-group'));
      var link = lHref(l.id);
      grid.appendChild(h('article', { class: 'yt-card yt-lcard' },
        h('div', { class: 'yt-lstack' },
          h('a', { class: 'yt-thumb', href: link, 'data-route': '', 'aria-label': l.title }, cover,
            h('span', { class: 'yt-lbar' }, h('span', null, items.length ? countText(items.length) : 'قريباً'), icon('fa-solid fa-layer-group')))),
        h('div', { class: 'yt-meta' }, h('div', { class: 'yt-text' },
          h('a', { class: 'yt-title', href: link, 'data-route': '' }, l.title),
          l.description ? h('div', { class: 'yt-ldesc' }, l.description) : null))));
    });
    show(h('div', { class: 'yt-view' },
      h('header', { class: 'yt-head' }, h('h1', null, 'القوائم'), h('p', null, 'اختر موضوعاً لتشاهد الفيديوهات المرتبة فيه.')),
      state.lists.length ? grid : empty('fa-solid fa-layer-group', 'لا توجد قوائم بعد', '')));
  }

  function viewList(id) {
    var l = state.listById[id];
    if (!l) return notFound('هذه القائمة غير موجودة');
    var items = state.videos.filter(function (v) { return (v.lists || []).indexOf(id) > -1; });
    setTitle(l.title);
    renderChips('list:' + id);
    show(h('div', { class: 'yt-view' },
      h('header', { class: 'yt-head' }, h('h1', null, l.title), l.description ? h('p', null, l.description) : null,
        h('span', { class: 'yt-count' }, items.length ? items.length + ' في هذه القائمة' : 'قائمة جديدة')),
      items.length ? pagedGrid(items, id)
        : empty('fa-regular fa-clock', 'لا توجد فيديوهات في هذه القائمة بعد', 'سنضيف فيديوهات في هذا الموضوع قريباً بإذن الله.', homeBtn())));
  }

  function viewSearch(q) {
    var n = norm(q);
    var res = state.videos.filter(function (v) {
      var hay = [v.title, v.description, chName(v), (v.presenters || []).map(function (p) { return p.name; }).join(' '), listNames(v).join(' ')].join(' ');
      return norm(hay).indexOf(n) > -1;
    });
    setTitle('بحث: ' + q);
    renderChips('');
    show(h('div', { class: 'yt-view' },
      h('header', { class: 'yt-head' }, h('h1', null, 'نتائج البحث عن «' + q + '»'), h('span', { class: 'yt-count' }, res.length + ' نتيجة')),
      res.length ? pagedGrid(res, null) : empty('fa-solid fa-magnifying-glass', 'لا توجد نتائج', 'جرّب كلمة أخرى أو تصفّح القوائم.', homeBtn())));
  }

  function linkEl(url, label, ic) {
    var u = safeUrl(url);
    if (!u) return h('span', { class: 'yt-person' }, label);
    return h('a', { class: 'yt-link', href: u, target: '_blank', rel: 'noopener noreferrer' }, ic ? icon(ic) : null, label, icon('fa-solid fa-arrow-up-right-from-square'));
  }

  function player(v) {
    if (v.kind === 'audio') {
      var src = safeUrl(v.src);
      var audio = h('audio', { controls: true, preload: 'metadata', src: src || '' });
      audio.addEventListener('canplay', function once() { audio.removeEventListener('canplay', once); audio.play().catch(function () {}); });
      var cover = thumbSrc(v);
      return h('div', { class: 'yt-player is-audio' }, h('div', { class: 'yt-audio' },
        h('div', { class: 'yt-audio-top' },
          h('div', { class: 'yt-audio-cover' }, cover ? h('img', { src: cover, alt: '' }) : icon('fa-solid fa-headphones')),
          h('div', null, h('span', { class: 'yt-badge', style: 'position:static;display:inline-flex;margin-bottom:8px' }, icon('fa-solid fa-headphones'), 'مقطع صوتي'),
            h('div', { class: 'yt-audio-title' }, v.title))),
        audio));
    }
    return h('div', { class: 'yt-player' }, h('iframe', {
      src: 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1',
      title: v.title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin'
    }));
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); } t.remove();
    });
  }
  function share(v) {
    var url = location.origin + location.pathname + '?v=' + encodeURIComponent(v.id);
    if (navigator.share) { navigator.share({ title: v.title, url: url }).catch(function () {}); return; }
    copy(url).then(function () { toast('تم نسخ الرابط'); }, function () { toast('تعذّر نسخ الرابط'); });
  }

  function viewWatch(id, listId) {
    var v = state.byId[id];
    if (!v) return notFound('هذا الفيديو غير موجود');
    var list = listId && state.listById[listId] ? state.listById[listId] : null;
    var queue, heading;
    if (list) {
      var all = state.videos.filter(function (x) { return (x.lists || []).indexOf(listId) > -1; });
      var i = all.findIndex(function (x) { return x.id === id; });
      queue = i > -1 ? all.slice(i + 1).concat(all.slice(0, i)) : all.filter(function (x) { return x.id !== id; });
      heading = 'التالي في «' + list.title + '»';
    } else {
      var mine = v.lists || [];
      var rel = state.videos.filter(function (x) { return x.id !== id && (x.lists || []).some(function (l) { return mine.indexOf(l) > -1; }); });
      var rest = shuffle(state.videos.filter(function (x) { return x.id !== id && rel.indexOf(x) === -1; }));
      queue = rel.concat(rest).slice(0, 20);
      heading = 'مقترحات لك';
    }

    setTitle(v.title);
    renderChips(list ? 'list:' + listId : '');

    var ch = v.channel || {};
    var chLabel = ch.name || 'المصدر';
    var names = (v.lists || []).map(function (x) { return state.listById[x]; }).filter(Boolean);
    var credits = h('dl', { class: 'yt-credits' });
    if (v.presenters && v.presenters.length) {
      credits.appendChild(h('div', { class: 'yt-crow' }, h('dt', null, v.presenters.length > 1 ? 'المقدّمون' : 'المقدّم'),
        h('dd', null, v.presenters.map(function (p) { return p.url ? linkEl(p.url, p.name, 'fa-solid fa-user') : h('span', { class: 'yt-person' }, icon('fa-solid fa-user'), p.name); }))));
    }
    if (ch.name || ch.url) {
      credits.appendChild(h('div', { class: 'yt-crow' }, h('dt', null, v.kind === 'audio' ? 'المصدر' : 'القناة'),
        h('dd', null, ch.url ? linkEl(ch.url, chLabel, 'fa-brands fa-youtube') : h('span', { class: 'yt-person' }, chLabel))));
    }
    if (v.links && v.links.length) {
      credits.appendChild(h('div', { class: 'yt-crow' }, h('dt', null, 'روابط'),
        h('dd', null, v.links.map(function (l) { return linkEl(l.url, l.label || l.url, 'fa-solid fa-link'); }))));
    }

    var desc = h('div', { class: 'yt-desc' + (v.description && v.description.length > 160 ? ' clamp' : '') }, v.description || '');
    var moreBtn = null;
    if (desc.classList.contains('clamp')) {
      moreBtn = h('button', { type: 'button', class: 'yt-more', 'aria-expanded': 'false' }, 'عرض المزيد');
      moreBtn.addEventListener('click', function () {
        var open = desc.classList.toggle('clamp') === false;
        moreBtn.textContent = open ? 'عرض أقل' : 'عرض المزيد'; moreBtn.setAttribute('aria-expanded', String(open));
      });
    }

    var box = (names.length || v.description) ? h('div', { class: 'yt-box' },
      names.length ? h('div', { class: 'yt-tags' }, names.map(function (l) { return h('a', { class: 'yt-tag', href: lHref(l.id), 'data-route': '' }, '#' + l.title.replace(/\s+/g, '_')); })) : null,
      v.description ? [desc, moreBtn] : null) : null;

    var external = v.kind === 'audio'
      ? (safeUrl(v.src) ? h('a', { class: 'yt-btn', href: safeUrl(v.src), target: '_blank', rel: 'noopener noreferrer' }, icon('fa-solid fa-download'), 'تحميل') : null)
      : h('a', { class: 'yt-btn', href: 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id), target: '_blank', rel: 'noopener noreferrer' }, icon('fa-brands fa-youtube'), 'يوتيوب');

    var main = h('div', { class: 'yt-primary' },
      player(v),
      h('h1', { class: 'yt-wtitle' }, v.title),
      h('div', { class: 'yt-chrow' },
        h('div', { class: 'yt-ch' }, avatar(ch.name || v.title),
          safeUrl(ch.url) ? h('a', { class: 'yt-chname', href: safeUrl(ch.url), target: '_blank', rel: 'noopener noreferrer' }, chLabel)
            : h('span', { class: 'yt-chname' }, ch.name || '')),
        h('div', { class: 'yt-actions' },
          h('button', { type: 'button', class: 'yt-btn pri', onclick: function () { share(v); } }, icon('fa-solid fa-share-nodes'), 'مشاركة'),
          external)),
      box, credits.children.length ? credits : null);

    var side = h('aside', { class: 'yt-next', 'aria-label': heading }, h('h2', null, heading),
      queue.length ? queue.map(function (x) { return nextCard(x, listId); }) : h('div', { class: 'yt-sub' }, 'لا توجد فيديوهات أخرى بعد.'));

    show(h('div', { class: 'yt-view yt-watch' }, main, side));
  }

  function notFound(msg) {
    setTitle('غير موجود'); renderChips('');
    show(empty('fa-regular fa-face-frown', msg, 'ربما حُذف أو تغيّر رابطه.', homeBtn()));
  }

  /* ---------- التوجيه ---------- */
  function setTitle(t) { var nm = (window.NoorSite && window.NoorSite.name) || 'نور الحياة';
    document.title = (t ? t + ' | ' : 'فيديوهات إسلامية | ') + nm; }
  function show(node) {
    app.textContent = ''; app.appendChild(node);
  }
  function render(isNew) {
    var p = new URLSearchParams(location.search);
    var v = p.get('v'), l = p.get('list'), q = (p.get('q') || '').trim(), view = p.get('view');
    searchEl.value = q && !v ? q : (document.activeElement === searchEl ? searchEl.value : '');
    clearBtn.hidden = !searchEl.value;
    if (!state.ready) {
      renderChips('');
      show(state.failed ? failedBox() : skeleton(8));
      return;
    }
    if (v) viewWatch(v, l);
    else if (q) viewSearch(q);
    else if (l) viewList(l);
    else if (view === 'lists') viewLists();
    else viewHome();
    window.scrollTo({ top: isNew ? 0 : (scrollPos[location.href] || 0), behavior: 'instant' });
  }
  function navigate(url, replace) {
    scrollPos[location.href] = window.scrollY;
    if (replace) history.replaceState(null, '', url); else history.pushState(null, '', url);
    render(true);
  }
  window.addEventListener('popstate', function () { render(false); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-route]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(a.getAttribute('href'));
  });

  /* البحث */
  document.getElementById('ytSearchForm').addEventListener('submit', function (e) {
    e.preventDefault(); clearTimeout(searchT);
    var q = searchEl.value.trim();
    navigate(q ? BASE + '?q=' + encodeURIComponent(q) : BASE, new URLSearchParams(location.search).has('q'));
  });
  searchEl.addEventListener('input', function () {
    clearBtn.hidden = !searchEl.value;
    clearTimeout(searchT);
    searchT = setTimeout(function () {
      var q = searchEl.value.trim();
      if (!state.ready) return;
      navigate(q ? BASE + '?q=' + encodeURIComponent(q) : BASE, new URLSearchParams(location.search).has('q'));
    }, 220);
  });
  clearBtn.addEventListener('click', function () { searchEl.value = ''; clearBtn.hidden = true; navigate(BASE, new URLSearchParams(location.search).has('q')); searchEl.focus(); });

  /* ---------- تحميل البيانات ---------- */
  function getJson(path, optional) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) { if (optional) return []; throw new Error(path + ' ' + r.status); }
      return r.json();
    }).catch(function (e) { if (optional) return []; throw e; });
  }
  function failedBox() {
    return empty('fa-solid fa-wifi', 'تعذّر تحميل الفيديوهات', 'تأكد من الاتصال ثم حاول مرة أخرى.',
      h('button', { type: 'button', class: 'yt-btn pri', onclick: load }, icon('fa-solid fa-rotate-right'), 'إعادة المحاولة'));
  }
  function load() {
    state.failed = false; state.ready = false; render(true);
    Promise.all([getJson('data/videos.json'), getJson('data/lists.json', true)]).then(function (r) {
      state.videos = (r[0] || []).filter(function (v) {
        return v && v.id && v.title && (v.kind !== 'audio' || safeUrl(v.src));
      });
      state.lists = (r[1] || []).filter(function (l) { return l && l.id && l.title && l.visible !== false; });
      state.byId = {}; state.listById = {};
      state.videos.forEach(function (v) { state.byId[v.id] = v; });
      state.lists.forEach(function (l) { state.listById[l.id] = l; });
      state.home = null; state.ready = true;
      render(true);
    }).catch(function () { state.failed = true; render(true); });
  }
  load();
})();
