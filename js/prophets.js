/* صفحة قصص الأنبياء: تقرأ data/stories.json (التي تعدّلها لوحة التحكم) */
(function () {
  'use strict';
  var grid = document.getElementById('storiesGrid');
  var stateEl = document.getElementById('storiesState');
  var countEl = document.getElementById('storiesCount');
  var search = document.getElementById('storiesSearch');
  var modal = document.getElementById('videoModal');
  var frame = document.getElementById('videoIframe');
  var closeBtn = document.getElementById('videoClose');
  var all = [];
  var lastFocus = null;
  var timer;

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .toLowerCase().trim();
  }

  function openVideo(id, trigger) {
    lastFocus = trigger;
    frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
    modal.classList.add('open');
    closeBtn.focus();
  }
  function closeVideo() {
    frame.src = '';
    modal.classList.remove('open');
    if (lastFocus) lastFocus.focus();
  }
  closeBtn.addEventListener('click', closeVideo);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeVideo();
  });

  function card(s) {
    var c = document.createElement('div');
    c.className = 'video-card';
    c.setAttribute('role', 'listitem');
    var btn = document.createElement('div');
    btn.setAttribute('role', 'button');
    btn.tabIndex = 0;
    btn.setAttribute('aria-label', 'تشغيل: ' + s.title);

    var thumb = document.createElement('div'); thumb.className = 'video-thumb';
    var img = document.createElement('img');
    img.src = 'https://img.youtube.com/vi/' + encodeURIComponent(s.id) + '/mqdefault.jpg';
    img.alt = ''; img.loading = 'lazy';
    var play = document.createElement('div'); play.className = 'play-btn';
    var circle = document.createElement('div'); circle.className = 'play-circle'; circle.textContent = '▶';
    play.appendChild(circle); thumb.append(img, play);

    var info = document.createElement('div'); info.className = 'video-info';
    var t = document.createElement('div'); t.className = 'video-title'; t.textContent = s.title;
    var ch = document.createElement('div'); ch.className = 'video-channel'; ch.textContent = s.description || 'قصص الأنبياء';
    info.append(t, ch);

    btn.append(thumb, info);
    c.appendChild(btn);
    var go = function () { openVideo(s.id, btn); };
    c.addEventListener('click', go);
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
    return c;
  }

  function render() {
    var q = norm(search.value);
    var list = q ? all.filter(function (s) { return norm(s.title + ' ' + (s.description || '')).indexOf(q) > -1; }) : all;
    var frag = document.createDocumentFragment();
    list.forEach(function (s) { frag.appendChild(card(s)); });
    grid.textContent = '';
    grid.appendChild(frag);
    countEl.textContent = list.length + (q ? ' من ' + all.length : '') + ' قصة';
    stateEl.textContent = list.length ? '' : (q ? 'لا توجد قصة بهذا الاسم. جرّب كلمة أخرى.' : 'لا توجد قصص بعد.');
  }

  function load() {
    stateEl.textContent = 'جاري تحميل القصص...';
    fetch('data/stories.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (list) {
        all = list.filter(function (s) { return s && s.id && s.title; });
        render();
      })
      .catch(function () {
        stateEl.textContent = 'تعذّر تحميل القصص. تأكد من الاتصال ثم حاول مرة أخرى.';
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = 'إعادة المحاولة';
        b.onclick = load; stateEl.appendChild(document.createElement('br')); stateEl.appendChild(b);
      });
  }

  search.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 120); });
  load();
})();
