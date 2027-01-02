/* صفحة القرّاء: تقرأ data/reciters.json (التي تتحكم فيها لوحة التحكم: الإخفاء والترتيب والإضافة) */
(function () {
  'use strict';
  var grid = document.getElementById('rcGrid');
  var stateEl = document.getElementById('rcState');
  var countEl = document.getElementById('rcCount');
  var search = document.getElementById('rcSearch');
  var randBtn = document.getElementById('rcRand');
  var all = [];
  var timer;

  function norm(s) {
    return String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase().trim();
  }
  function path(p) {
    p = String(p || '');
    return /^https?:\/\//i.test(p) ? p : '/' + encodeURI(p.replace(/^\/+/, ''));
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(c) { var i = el('i'); i.className = c; i.setAttribute('aria-hidden', 'true'); return i; }

  function card(r) {
    var a = el('a', 'rc-card');
    a.href = path(r.page);
    a.setAttribute('aria-label', 'استمع إلى ' + r.name);
    var box = el('span', 'rc-img');
    var ph = function () { var d = el('span', 'rc-ph'); d.appendChild(icon('fa-solid fa-microphone-lines')); return d; };
    if (r.image) {
      var img = el('img');
      img.src = path(r.image); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.addEventListener('error', function () { if (img.parentNode) img.parentNode.replaceChild(ph(), img); });
      box.appendChild(img);
    } else { box.appendChild(ph()); }
    var play = el('span', 'rc-play'); play.appendChild(icon('fa-solid fa-play'));
    box.appendChild(play);
    a.append(box, el('span', 'rc-name', r.name));
    return a;
  }

  function skeleton(n) {
    grid.textContent = '';
    for (var i = 0; i < n; i++) {
      var c = el('div', 'rc-card rc-sk');
      c.setAttribute('aria-hidden', 'true');
      c.append(el('span', 'rc-img'), el('div', 'rc-line'));
      grid.appendChild(c);
    }
  }

  function render() {
    var q = norm(search.value);
    var list = q ? all.filter(function (r) { return norm(r.name).indexOf(q) > -1; }) : all;
    var frag = document.createDocumentFragment();
    list.forEach(function (r) { frag.appendChild(card(r)); });
    grid.textContent = '';
    grid.appendChild(frag);
    countEl.textContent = q ? list.length + ' من ' + all.length + ' قارئ' : all.length + ' قارئ';
    stateEl.textContent = list.length ? '' : (q ? 'لا يوجد قارئ بهذا الاسم. جرّب كتابة أخرى.' : 'لا يوجد قرّاء بعد.');
  }

  function load() {
    stateEl.textContent = '';
    skeleton(12);
    fetch('data/reciters.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (list) {
        all = list.filter(function (r) { return r && r.name && r.page && r.visible !== false; });
        render();
      })
      .catch(function () {
        grid.textContent = ''; countEl.textContent = '';
        stateEl.textContent = 'تعذّر تحميل القرّاء. تأكد من الاتصال ثم حاول مرة أخرى.';
        var b = el('button', null, 'إعادة المحاولة'); b.type = 'button'; b.onclick = load;
        stateEl.appendChild(el('br')); stateEl.appendChild(b);
      });
  }

  document.getElementById('rcForm').addEventListener('submit', function (e) { e.preventDefault(); render(); });
  search.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 120); });
  randBtn.addEventListener('click', function () {
    if (!all.length) return;
    var r = all[Math.floor(Math.random() * all.length)];
    window.location.href = path(r.page);
  });
  load();
})();
