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

    themeBtn?.addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-theme');
      const next = curr === 'dark' ? 'light' : 'dark';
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

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initHeader();
    initSearch();
    initWhatsAppContact();
  });
})();
