/* مشغل صفحات القرّاء المُنشأة من لوحة التحكم.
   يقرأ window.RECITER = { id, name, audioServer } ويبني روابط السور: audioServer + 001.mp3 ... 114.mp3 */
(function () {
  'use strict';
  var R = window.RECITER || {};
  var SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
  var base = String(R.audioServer || '').trim();
  if (base && !/\/$/.test(base)) base += '/';
  function urlOf(n) { return base ? base + String(n).padStart(3, '0') + '.mp3' : null; }
  function $(id) { return document.getElementById(id); }

  var audio = $('quran-audio'), ul = $('surah-ul'), titleEl = $('current-surah');
  if (!audio || !ul) return;
  var playBtn = $('play-pause'), repeatBtn = $('repeat-btn'), dlBtn = $('download-btn');
  var progress = $('progress'), curEl = $('current-time'), durEl = $('duration');
  var disc = document.querySelector('.disc'), discImg = document.querySelector('.disc-image');
  var current = null;

  ul.innerHTML = SURAHS.map(function (s, i) { return '<li data-n="' + (i + 1) + '">سورة ' + s + '</li>'; }).join('');

  function load(n) {
    var src = urlOf(n);
    if (!src) { titleEl.textContent = 'لم يُضبط رابط الصوت لهذا القارئ بعد'; return; }
    current = n;
    audio.src = src; audio.load();
    audio.play().catch(function () {});
    titleEl.textContent = 'سورة ' + SURAHS[n - 1];
    if (dlBtn) dlBtn.href = src;
    Array.prototype.forEach.call(ul.children, function (li) { li.classList.toggle('active', Number(li.dataset.n) === n); });
  }
  ul.addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (li) load(Number(li.dataset.n));
  });

  function fmt(s) {
    if (!isFinite(s) || s <= 0) return '00:00';
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  }
  function setPlaying(on) {
    var ic = playBtn && playBtn.querySelector('i');
    if (ic) { ic.classList.toggle('fa-play', !on); ic.classList.toggle('fa-pause', on); }
    if (disc) disc.classList.toggle('playing', on);
    if (discImg) discImg.classList.toggle('playing', on);
  }
  if (playBtn) playBtn.addEventListener('click', function () {
    if (current == null) { load(1); return; }
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
  });
  if (repeatBtn) repeatBtn.addEventListener('click', function () {
    audio.loop = !audio.loop;
    repeatBtn.classList.toggle('active', audio.loop);
    repeatBtn.setAttribute('aria-pressed', String(audio.loop));
  });
  audio.addEventListener('loadedmetadata', function () { if (durEl) durEl.textContent = fmt(audio.duration); });
  audio.addEventListener('timeupdate', function () {
    if (curEl) curEl.textContent = fmt(audio.currentTime);
    if (progress && audio.duration) progress.value = (audio.currentTime / audio.duration) * 100;
  });
  if (progress) progress.addEventListener('input', function () {
    if (audio.duration) audio.currentTime = (Number(progress.value) / 100) * audio.duration;
  });
  audio.addEventListener('play', function () { setPlaying(true); });
  audio.addEventListener('pause', function () { setPlaying(false); });
  audio.addEventListener('ended', function () {
    if (audio.loop) return;
    if (current && current < 114) load(current + 1); else setPlaying(false);
  });
  audio.addEventListener('error', function () {
    if (current != null) titleEl.textContent = 'تعذّر تحميل الملف، جرّب سورة أخرى';
  });
})();
