(function () {
  const root = document.documentElement.dataset.root || '.';

  function withRoot(path) {
    return `${root}/${path}`.replace(/\/{2,}/g, '/').replace(/^\.\//, './');
  }

  function initTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn) themeBtn.textContent = saved === 'dark' ? '☀️' : '🌙';

    // زر الهيدر المشترك يربطه components.js؛ هنا فقط للصفحات التي تكتب الزر بنفسها
    if (themeBtn && !themeBtn.closest('site-header')) themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      themeBtn.textContent = next === 'dark' ? '☀️' : '🌙';
    });

  }

  function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }, { passive: true });
  }

  function initSearch() {
    // البحث انتقل إلى js/search.js (يُحمَّل عند أول ضغط على زر البحث من components.js)
  }

  function initWhatsAppContact() {
    // زر واتساب انتقل إلى القائمة الجانبية (data/site.json)، ونُبقي تنظيف الزر العائم القديم فقط
    document.querySelector('.whatsapp-float')?.remove();
  }

  /* ============================================
     صفحات القرّاء — الشكل والانيميشن (مشترك لكل القرّاء)
     scholar.js بيبعت الأحداث وهنا بنحدّث الواجهة
  ============================================ */
  const NurUI = (window.NurUI = window.NurUI || {});

  // إشعار صغير أسفل الشاشة (عنصر #gl-toast في الصفحة)
  let toastTimer;
  NurUI.toast = function (msg, icon) {
    const el = document.getElementById('gl-toast');
    const txt = document.getElementById('gl-toast-text');
    if (!el || !txt) return;
    txt.textContent = msg;
    const i = el.querySelector('i');
    if (i) i.className = 'fa-solid ' + (icon || 'fa-lock');
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  };

  // تبويبات نوع التلاوة: تلوين النشط + حركة المؤشر
  document.addEventListener('recitationchange', event => {
    const tabsEl = document.getElementById('rec-tabs');
    if (!tabsEl) return;
    const tabs = Array.from(tabsEl.querySelectorAll('.gl-tab'));
    tabs.forEach(tab => {
      const on = tab.dataset.rec === event.detail.key;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    tabsEl.dataset.active = String(Math.max(0, tabs.findIndex(tab => tab.dataset.rec === event.detail.key)));
  });

  // السور المقفولة: رسالة "جاري التسجيل" (ماوس أو كيبورد)
  const lockedMsg = 'جاري التسجيل — السورة دي هتتضاف قريبًا';
  document.addEventListener('click', event => {
    if (event.target.closest && event.target.closest('.gl-item.locked')) NurUI.toast(lockedMsg);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target.closest && event.target.closest('.gl-item.locked')) {
      event.preventDefault();
      NurUI.toast(lockedMsg);
    }
  });

  // حالة التشغيل (دوران القرص + أيقونة play/pause) وتعبئة شريط التقدم
  function initReaderUI() {
    const audio = document.getElementById('quran-audio');
    const player = document.getElementById('gl-player');
    if (!audio || !player) return;

    const playIcon = document.querySelector('#play-pause i');
    const progress = document.getElementById('progress');

    const setPlaying = on => {
      player.classList.toggle('is-playing', on);
      if (playIcon) {
        playIcon.classList.toggle('fa-pause', on);
        playIcon.classList.toggle('fa-play', !on);
      }
    };
    const fill = () => progress && progress.style.setProperty('--p', progress.value + '%');

    audio.addEventListener('play', () => setPlaying(true));
    ['pause', 'ended', 'emptied'].forEach(name => audio.addEventListener(name, () => setPlaying(false)));
    ['timeupdate', 'loadedmetadata', 'emptied'].forEach(name => audio.addEventListener(name, fill));
    if (progress) progress.addEventListener('input', fill);
  }


  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initHeader();
    initSearch();
    initWhatsAppContact();
    initReaderUI();
  });
})();