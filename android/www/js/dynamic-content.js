/* يقرأ data/reciters.json و data/stories.json (التي تعدّلها لوحة التحكم).
   - في الصفحة الرئيسية: يعيد بناء شريط القرّاء (#scholarsBar) حسب الترتيب والإخفاء.
   - في أي صفحة أخرى (مثل المصحف): window.NoorData.reciters() تُرجع القرّاء الظاهرين،
     وكل قارئ فيه: id, name, image, page, audioServer.
     رابط سورة رقم n = audioServer + n بثلاث خانات + ".mp3"، مثل ".../001.mp3". */
(function () {
  'use strict';
  var cache = {};
  function get(name) {
    if (!cache[name]) cache[name] = fetch('/data/' + name + '.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(name + ' ' + r.status);
      return r.json();
    });
    return cache[name];
  }
  function path(p) { return /^https?:/.test(p) ? p : '/' + encodeURI(String(p).replace(/^\/+/, '')); }
  function audioUrl(r, n) {
    if (!r || !r.audioServer) return null;
    var b = r.audioServer.replace(/\/?$/, '/');
    return b + String(n).padStart(3, '0') + '.mp3';
  }
  window.NoorData = {
    reciters: function () { return get('reciters').then(function (l) { return l.filter(function (r) { return r.visible !== false; }); }); },
    videos: function () { return get('videos'); },
    lists: function () { return get('lists'); },
    path: path,
    audioUrl: audioUrl
  };

  var bar = document.getElementById('scholarsBar');
  if (!bar) return;
  window.NoorData.reciters().then(function (list) {
    list = list.filter(function (r) { return r.page; });
    if (!list.length) return;
    var frag = document.createDocumentFragment();
    list.forEach(function (r) {
      var a = document.createElement('a'); a.className = 'scholar-profile'; a.href = path(r.page);
      var img = document.createElement('img'); img.className = 'scholar-image'; img.alt = 'الشيخ ' + r.name; img.src = path(r.image); img.loading = 'lazy'; img.decoding = 'async'; img.width = 100; img.height = 100;
      var s = document.createElement('span'); s.className = 'scholar-name'; s.textContent = r.name;
      a.append(img, s); frag.append(a);
    });
    bar.textContent = ''; bar.appendChild(frag);
  }).catch(function () { /* تبقى القائمة المكتوبة يدوياً في index.html */ });
})();
