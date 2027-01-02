/* ============================================
   DATA
============================================ */
const SCHOLARS = [
  { name: "محمد صديق المنشاوي", img: "imges/menshawy.jpg", url: "scholars/menshawy/menshawy.html" },
  { name: "ياسر الدوسري", img: "imges/ياسر_الدوسري.jpg", url: "scholars/yaser/yaser.html" },
  { name: "عبدالباسط عبدالصمد", img: "imges/عبدالباسط_عبدالصمد.jpg", url: "scholars/abd-albasit/abd-albasit.html" },
  { name: "ماهر المعيقلي", img: "imges/Maher.jpeg", url: "scholars/maher/maher.html" },
  { name: "مشاري العفاسي", img: "imges/Mashare.jpeg", url: "scholars/mashare/mashare.html" },
  { name: "ناصر القطامي", img: "imges/nasser.jpg", url: "scholars/nasser/nasser.html" },
  { name: "سعد الغامدي", img: "imges/ghamdi.jpg", url: "scholars/ghamdi/ghamdi.html" },
  { name: "عبدالرحمن السديس", img: "imges/sudais.jpg", url: "scholars/sudais/sudais.html" },
  { name: "خالد الجليل", img: "imges/jaleel.jpg", url: "scholars/jaleel/jaleel.html" },
  { name: "محمد جبريل", img: "imges/jibreel.jpg", url: "scholars/jibreel/jibreel.html" },
  { name: "محمد أيوب", img: "imges/ayyub.jpg", url: "scholars/ayyub/ayyub.html" },
  { name: "سعود الشريم", img: "imges/shuraim.jpeg", url: "scholars/shuraim/shuraim.html" },
];

const VIDEOS = [
  { id: "pB7uZzu2dLI", title: "فيديو 1", channel: "قصص الأنبياء" },
  { id: "8UTKSiLnL7o", title: "فيديو 2", channel: "قصص الأنبياء" },
  { id: "MLuVgXMFAJs", title: "فيديو 3", channel: "قصص الأنبياء" },
  { id: "8fAUzFl5eRI", title: "فيديو 4", channel: "قصص الأنبياء" },
  { id: "8HOQIKt3uUQ", title: "فيديو 5", channel: "قصص الأنبياء" },
  { id: "JifgWr2Xo0M", title: "فيديو 6", channel: "قصص الأنبياء" },
  { id: "RJpQo78JvT8", title: "فيديو 7", channel: "قصص الأنبياء" },
  { id: "DdPCewixmUk", title: "فيديو 8", channel: "قصص الأنبياء" },
  { id: "AS0SIybXFGg", title: "فيديو 9", channel: "قصص الأنبياء" },
  { id: "ZBYdoe5fNa4", title: "فيديو 10", channel: "قصص الأنبياء" },
  { id: "I1dUAtzk5gM", title: "فيديو 11", channel: "قصص الأنبياء" },
  { id: "FTPhkGxAA3g", title: "فيديو 12", channel: "قصص الأنبياء" },
  { id: "LZzTxnKPo5w", title: "فيديو 13", channel: "قصص الأنبياء" },
  { id: "6AuGZgzuUd0", title: "فيديو 14", channel: "قصص الأنبياء" },
  { id: "mbmCUY8iaJA", title: "فيديو 15", channel: "قصص الأنبياء" },
  { id: "N8CUpZr8SHk", title: "فيديو 16", channel: "قصص الأنبياء" },
  { id: "VQpvw49HG0Q", title: "فيديو 17", channel: "قصص الأنبياء" },
  { id: "K2KHCxpGJ1s", title: "فيديو 18", channel: "قصص الأنبياء" },
  { id: "wVd6CdWhwhM", title: "فيديو 19", channel: "قصص الأنبياء" },
  { id: "k4nk2i6PEQo", title: "فيديو 20", channel: "قصص الأنبياء" },
  { id: "SmyDB6MxvjM", title: "فيديو 21", channel: "قصص الأنبياء" },
  { id: "Yfxzxd25s_s", title: "فيديو 22", channel: "قصص الأنبياء" },
  { id: "iWLabR0VJqE", title: "فيديو 23", channel: "قصص الأنبياء" },
  { id: "bmIRaxIlGj4", title: "فيديو 24", channel: "قصص الأنبياء" },
  { id: "PK91XcehU8I", title: "فيديو 25", channel: "قصص الأنبياء" },
  { id: "-7Dvnyg8q3k", title: "فيديو 26", channel: "قصص الأنبياء" },
  { id: "QK2gqqETvDw", title: "فيديو 27", channel: "قصص الأنبياء" },
  { id: "6zifF1cJJkU", title: "فيديو 28", channel: "قصص الأنبياء" },
  { id: "pekXxazOgsg", title: "فيديو 29", channel: "قصص الأنبياء" },
  { id: "xrtXvmyHxEA", title: "فيديو 30", channel: "قصص الأنبياء" },
];

/* ============================================
   PRAYER TIMES
============================================ */
const PRAYER_NAMES = { Fajr:"الفجر", Sunrise:"الشروق", Dhuhr:"الظهر", Asr:"العصر", Maghrib:"المغرب", Isha:"العشاء" };
let prayerTimes = {};
let countdownInterval;

async function loadPrayerTimes() {
  if (!document.getElementById('nextPrayerName') && !document.getElementById('prayersRow')) return;
  const CACHE_KEY = 'noor_prayer_cache_v1';
  const LOC_KEY = 'noor_prayer_loc_v1';
  const today = new Date();
  const dateStr = `${today.getDate()}-${today.getMonth()+1}-${today.getFullYear()}`;

  const applyTimings = (t) => {
    prayerTimes = {
      Fajr: t.Fajr, Sunrise: t.Sunrise, Dhuhr: t.Dhuhr,
      Asr: t.Asr, Maghrib: t.Maghrib, Isha: t.Isha
    };
    updatePrayerUI();
    startCountdown();
  };

  // Show cached prayer times for today immediately
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (cached && cached.date === dateStr && cached.timings) {
      applyTimings(cached.timings);
    }
  } catch (_) {}

  let lat = 30.0444, lon = 31.2357; // Cairo default
  try {
    const savedLoc = JSON.parse(localStorage.getItem(LOC_KEY) || 'null');
    if (savedLoc && typeof savedLoc.lat === 'number' && typeof savedLoc.lon === 'number') {
      lat = savedLoc.lat;
      lon = savedLoc.lon;
    }
  } catch (_) {}

  const fetchFor = async (la, lo) => {
    try {
      const url = `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${la}&longitude=${lo}&method=5`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.data && data.data.timings) {
        applyTimings(data.data.timings);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ date: dateStr, lat: la, lon: lo, timings: data.data.timings }));
        } catch (_) {}
      }
    } catch (e) { console.error("Prayer API:", e); }
  };

  // Fetch immediately with saved/default coordinates without blocking on geolocation prompt
  fetchFor(lat, lon);

  // Refresh in background if geolocation resolves to a meaningfully different coordinate
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const nLat = pos.coords.latitude;
        const nLon = pos.coords.longitude;
        try { localStorage.setItem(LOC_KEY, JSON.stringify({ lat: nLat, lon: nLon })); } catch (_) {}
        if (Math.abs(nLat - lat) > 0.05 || Math.abs(nLon - lon) > 0.05) {
          fetchFor(nLat, nLon);
        }
      },
      () => {},
      { timeout: 5000, maximumAge: 3600000 }
    );
  }
}

function timeToMinutes(t) {
  const [h,m] = t.split(':').map(Number);
  return h*60+m;
}

function formatTime12(t) {
  const [h,m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2,'0')} ${ampm}`;
}

function updatePrayerUI() {
  const now = new Date();
  const nowMins = now.getHours()*60 + now.getMinutes();

  // Update mini cards
  const ids = { Fajr:'fajr', Dhuhr:'dhuhr', Asr:'asr', Maghrib:'maghrib', Isha:'isha', Sunrise:'sunrise' };
  for (const [k,v] of Object.entries(ids)) {
    const el = document.getElementById(`pm-${v}`);
    if (el && prayerTimes[k]) {
      el.querySelector('.prayer-mini-time').textContent = formatTime12(prayerTimes[k]);
      el.classList.remove('active-prayer');
    }
  }

  // Find next prayer
  const order = ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
  let nextName = null, nextTime = null;
  for (const p of order) {
    if (prayerTimes[p] && timeToMinutes(prayerTimes[p]) > nowMins) {
      nextName = p; nextTime = prayerTimes[p]; break;
    }
  }
  if (!nextName) { nextName = 'Fajr'; nextTime = prayerTimes['Fajr']; }

  document.getElementById('nextPrayerName').textContent = PRAYER_NAMES[nextName] || nextName;
  document.getElementById('nextPrayerTime').textContent = nextTime ? formatTime12(nextTime) : '--:--';

  // Mark active
  const activeId = ids[nextName];
  if (activeId) {
    const el = document.getElementById(`pm-${activeId}`);
    if (el) el.classList.add('active-prayer');
  }
}

function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    updatePrayerUI();
    const now = new Date();
    const nowMins = now.getHours()*60 + now.getMinutes();
    const order = ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
    let nextMins = null;
    for (const p of order) {
      if (prayerTimes[p] && timeToMinutes(prayerTimes[p]) > nowMins) {
        nextMins = timeToMinutes(prayerTimes[p]); break;
      }
    }
    if (nextMins === null) {
      // Tomorrow's fajr
      nextMins = timeToMinutes(prayerTimes['Fajr']) + 1440;
    }
    let diff = (nextMins - nowMins) * 60 - now.getSeconds();
    if (diff < 0) diff = 0;
    const h = Math.floor(diff/3600);
    const m = Math.floor((diff%3600)/60);
    const s = diff%60;
    document.getElementById('cH').textContent = String(h).padStart(2,'0');
    document.getElementById('cM').textContent = String(m).padStart(2,'0');
    document.getElementById('cS').textContent = String(s).padStart(2,'0');
  }, 1000);
}

/* ============================================
   SCHOLARS RENDER
============================================ */
function renderScholars() {
  const grid = document.getElementById('scholarsGrid');
  if (!grid) return; // use static scholar list in HTML when dynamic grid is absent
  SCHOLARS.forEach(s => {
    const card = document.createElement('a');
    card.href = s.url;
    card.className = 'scholar-card';
    card.innerHTML = `
      <img class="scholar-img" src="${s.img}" alt="الشيخ ${s.name}" loading="lazy" decoding="async" width="100" height="100">
      <div class="scholar-name">${s.name}</div>`;
    grid.appendChild(card);
  });
}

/* ============================================
   VIDEOS RENDER
============================================ */
const HOME_VIDEOS_LIST = 'prophets-stories'; // القائمة التي تظهر في الرئيسية (معرّفها من data/lists.json)
const HOME_VIDEOS_LIMIT = 5; // عدد القصص في الرئيسية، والباقي في صفحة prophets.html

function renderVideos() {
  const container = document.getElementById('videosScroll');
  if (!container) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const draw = list => {
    container.textContent = '';
    list.forEach(v => {
      const card = document.createElement('div');
      card.className = 'video-card';
      card.setAttribute('data-new-key', 'video:' + v.id);
      card.innerHTML = `
      <div class="video-thumb">
        <img src="https://img.youtube.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg" alt="${esc(v.title)}" loading="lazy" decoding="async" width="320" height="180">
        <div class="play-btn"><div class="play-circle">▶</div></div>
      </div>
      <div class="video-info">
        <div class="video-title">${esc(v.title)}</div>
        <div class="video-channel">${esc((v.channel && v.channel.name) || 'قصص الأنبياء')}</div>
      </div>`;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.addEventListener('click', () => openVideo(v.id));
      card.addEventListener('keydown', e => { if (e.key === 'Enter') openVideo(v.id); });
      container.appendChild(card);
    });
  };

  // الإعدادات (القائمة والعدد والشكل والفيديو المثبّت) من لوحة التحكم: data/ui.json ← videos
  const json = url => fetch(url, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
  Promise.all([json('data/videos.json'), json('data/ui.json')]).then(([list, ui]) => {
    const cfg = (ui && ui.videos) || {};
    const source = cfg.list === undefined ? HOME_VIDEOS_LIST : cfg.list; // '' = أحدث الفيديوهات كلها
    const count = Math.min(30, Math.max(1, Number(cfg.count) || HOME_VIDEOS_LIMIT));
    container.dataset.layout = ['cinema', 'grid', 'list', 'row'].includes(cfg.layout) ? cfg.layout : 'cinema';
    const all = (list || []).filter(v => v && v.id && v.title && v.kind !== 'audio');
    let mine = source ? all.filter(v => (v.lists || []).includes(source)) : all;
    const pinned = all.find(v => v.id === cfg.featured);
    if (pinned) mine = [pinned].concat(mine.filter(v => v.id !== pinned.id));
    draw((mine.length ? mine : VIDEOS).slice(0, count));
    const more = document.querySelector('[data-section="videos"] .see-all');
    if (more) more.href = source ? 'prophets.html?list=' + encodeURIComponent(source) : 'prophets.html';
  });
}

/* ============================================
   VIDEO MODAL
============================================ */
function openVideo(id) {
  document.getElementById('videoIframe').src = `https://www.youtube.com/embed/${id}?autoplay=1`;
  document.getElementById('videoModal').classList.add('open');
}

function closeVideo() {
  document.getElementById('videoIframe').src = '';
  document.getElementById('videoModal').classList.remove('open');
}

const videoCloseButton = document.getElementById('videoClose');
const videoModal = document.getElementById('videoModal');

if (videoCloseButton) {
  videoCloseButton.addEventListener('click', closeVideo);
}

if (videoModal) {
  videoModal.addEventListener('click', e => {
    if (e.target === videoModal) closeVideo();
  });
}

/* ============================================
   THEME
============================================ */
function initTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.textContent = saved === 'dark' ? '☀️' : '🌙';
}

function initAudioPlayerControls() {
  const audioPlayer = document.getElementById('quran-audio');
  if (!audioPlayer) return;

  const playBtn = document.getElementById('play-pause');
  const repeatBtn = document.getElementById('repeat-btn');
  const downloadBtn = document.getElementById('download-btn');
  const progress = document.getElementById('progress');
  const currentTimeEl = document.getElementById('current-time');
  const durationEl = document.getElementById('duration');
  const disc = document.querySelector('.disc');
  const discImage = document.querySelector('.disc-image');

  const formatTime = s => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (audioPlayer.paused) audioPlayer.play(); else audioPlayer.pause();
    });
  }

  if (repeatBtn) {
    repeatBtn.addEventListener('click', function () {
      audioPlayer.loop = !audioPlayer.loop;
      this.classList.toggle('active', audioPlayer.loop);
    });
  }

  audioPlayer.addEventListener('loadedmetadata', () => {
    if (durationEl) durationEl.textContent = formatTime(audioPlayer.duration || 0);
    if (downloadBtn) downloadBtn.href = audioPlayer.currentSrc || audioPlayer.src || '#';
  });

  audioPlayer.addEventListener('timeupdate', () => {
    if (progress) {
      const pct = (audioPlayer.currentTime / (audioPlayer.duration || 1)) * 100;
      progress.value = pct || 0;
    }
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audioPlayer.currentTime || 0);
  });

  if (progress) {
    progress.addEventListener('input', () => {
      if (!audioPlayer.duration) return;
      audioPlayer.currentTime = (progress.value / 100) * audioPlayer.duration;
    });
  }

  audioPlayer.addEventListener('play', () => {
    if (playBtn) playBtn.querySelector('i')?.classList.replace('fa-play', 'fa-pause');
    if (disc) disc.classList.add('playing');
    if (discImage) discImage.classList.add('playing');
    if (downloadBtn) downloadBtn.href = audioPlayer.currentSrc || audioPlayer.src || '#';
  });

  audioPlayer.addEventListener('pause', () => {
    if (playBtn) playBtn.querySelector('i')?.classList.replace('fa-pause', 'fa-play');
    if (disc) disc.classList.remove('playing');
    if (discImage) discImage.classList.remove('playing');
  });

  audioPlayer.addEventListener('ended', () => {
    if (!audioPlayer.loop) {
      if (playBtn) playBtn.querySelector('i')?.classList.replace('fa-pause', 'fa-play');
      if (disc) disc.classList.remove('playing');
      if (discImage) discImage.classList.remove('playing');
    }
  });
}

/* ============================================
   HEADER SCROLL
============================================ */
const header = document.getElementById('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });
}

/* ============================================
   SEARCH — انتقل إلى js/search.js (يُحمَّل من components.js)
============================================ */

/* ============================================
   QIBLA (simple compass direction)
============================================ */
function showQibla() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: lat, longitude: lon } = pos.coords;
      const kLat = 21.4225, kLon = 39.8262;
      const dLon = (kLon - lon) * Math.PI / 180;
      const lat1 = lat * Math.PI / 180;
      const lat2 = kLat * Math.PI / 180;
      const x = Math.sin(dLon) * Math.cos(lat2);
      const y = Math.cos(lat1)*Math.sin(lat2) - Math.sin(lat1)*Math.cos(lat2)*Math.cos(dLon);
      const angle = Math.round(Math.atan2(x, y) * 180 / Math.PI + 360) % 360;
      alert(`اتجاه القبلة: ${angle}° من الشمال`);
    }, () => alert('تعذّر تحديد موقعك'));
  } else { alert('المتصفح لا يدعم تحديد الموقع'); }
}

function scrollToDua() {
  document.getElementById('duaSection')?.scrollIntoView({ behavior: 'smooth' });
}

function scrollScholars(distance) {
  const bar = document.getElementById('scholarsBar');
  if (!bar) return;
  bar.scrollBy({ left: distance, behavior: 'smooth' });
}

function scrollHorizontalBar(barId, distance) {
  const bar = document.getElementById(barId);
  if (!bar) return;
  bar.scrollBy({ left: distance, behavior: 'smooth' });
}

function initScrollButtons() {
  document.querySelectorAll('.scroll-nav').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      const step = Number(btn.dataset.step) || 220;
      scrollHorizontalBar(target, step);
    });
  });
}

function initScholarsCarousel() {
  const bar = document.getElementById('scholarsBar');
  if (!bar) return;
  const leftBtn = document.querySelector('.scholar-nav-left');
  const rightBtn = document.querySelector('.scholar-nav-right');
  // اتجاه RTL: التمرير لليسار قيمته سالبة
  const step = Math.max(bar.clientWidth * 0.6, 220);
  leftBtn?.addEventListener('click', () => scrollScholars(-step));
  rightBtn?.addEventListener('click', () => scrollScholars(step));
}

function initWhatsAppContact() {
  // زر واتساب انتقل إلى القائمة الجانبية (data/site.json)، ونُبقي تنظيف الزر العائم القديم فقط
  document.querySelector('.whatsapp-float')?.remove();
}

/* ============================================
   INIT
============================================ */
initTheme();
initAudioPlayerControls();
renderScholars();
renderVideos();
loadPrayerTimes();
initScholarsCarousel();
initScrollButtons();
initWhatsAppContact();
