/* =========================================================
   صفحة الشيخ ياسر الدوسري — منطق المشغل فقط (بيانات + تشغيل)
   كل الشكل والانيميشن (toast، حالة التشغيل، تعبئة شريط التقدم،
   تبويبات التلاوة، قفل السور) موجود في js/site-ui.js
   ========================================================= */

/* ---------------------------------------------------------
   إعدادات التلاوات
   --------------------------------------------------------- */

// التلاوة المرتلة: حط رابط كل سورة اتسجلت هنا (رقم السورة: الرابط).
// أي سورة مالهاش رابط بتفضل مقفولة وعليها "جاري التسجيل".
const MURATTAL_LINKS = {
    1: 'https://tilawatalharamain1.com/uploads/makki/1447/4-47-/yaldosry/2025-10-03-17-08-44-3889292.mp3', // الفاتحة
    2: 'https://media.altilawat.com/YaserSuratAlBaqarah0.mp3' // البقرة
};

const pad3 = (n) => String(n).padStart(3, '0');

const RECITATIONS = {
    main: {
        label: 'التلاوة الأساسية',
        // كل السور من MP3Quran
        url: (n) => `https://server11.mp3quran.net/yasser/${pad3(n)}.mp3`
    },
    murattal: {
        label: 'التلاوة المرتلة',
        url: (n) => MURATTAL_LINKS[n] || null
    }
};

const SURAHS = [
    'الفاتحة', 'البقرة', 'آل عمران', 'النساء', 'المائدة', 'الأنعام', 'الأعراف', 'الأنفال', 'التوبة', 'يونس',
    'هود', 'يوسف', 'الرعد', 'إبراهيم', 'الحجر', 'النحل', 'الإسراء', 'الكهف', 'مريم', 'طه',
    'الأنبياء', 'الحج', 'المؤمنون', 'النور', 'الفرقان', 'الشعراء', 'النمل', 'القصص', 'العنكبوت', 'الروم',
    'لقمان', 'السجدة', 'الأحزاب', 'سبأ', 'فاطر', 'يس', 'الصافات', 'ص', 'الزمر', 'غافر',
    'فصلت', 'الشورى', 'الزخرف', 'الدخان', 'الجاثية', 'الأحقاف', 'محمد', 'الفتح', 'الحجرات', 'ق',
    'الذاريات', 'الطور', 'النجم', 'القمر', 'الرحمن', 'الواقعة', 'الحديد', 'المجادلة', 'الحشر', 'الممتحنة',
    'الصف', 'الجمعة', 'المنافقون', 'التغابن', 'الطلاق', 'التحريم', 'الملك', 'القلم', 'الحاقة', 'المعارج',
    'نوح', 'الجن', 'المزمل', 'المدثر', 'القيامة', 'الإنسان', 'المرسلات', 'النبأ', 'النازعات', 'عبس',
    'التكوير', 'الانفطار', 'المطففين', 'الانشقاق', 'البروج', 'الطارق', 'الأعلى', 'الغاشية', 'الفجر', 'البلد',
    'الشمس', 'الليل', 'الضحى', 'الشرح', 'التين', 'العلق', 'القدر', 'البينة', 'الزلزلة', 'العاديات',
    'القارعة', 'التكاثر', 'العصر', 'الهمزة', 'الفيل', 'قريش', 'الماعون', 'الكوثر', 'الكافرون', 'النصر',
    'المسد', 'الإخلاص', 'الفلق', 'الناس'
];

const STORAGE_KEY = 'yaser-recitation';

document.addEventListener('DOMContentLoaded', function () {
    const audio = document.getElementById('quran-audio');
    const listEl = document.getElementById('surah-list');
    if (!audio || !listEl) return;

    const playBtn = document.getElementById('play-pause');
    const nextBtn = document.getElementById('next-btn');
    const prevBtn = document.getElementById('prev-btn');
    const repeatBtn = document.getElementById('repeat-btn');
    const downloadBtn = document.getElementById('download-btn');
    const progress = document.getElementById('progress');
    const curTimeEl = document.getElementById('current-time');
    const durEl = document.getElementById('duration');
    const titleEl = document.getElementById('current-surah');
    const subEl = document.getElementById('current-sub');
    const searchEl = document.getElementById('surah-search');
    const countEl = document.getElementById('surah-count');
    const noteEl = document.getElementById('gl-note');
    const noteTextEl = document.getElementById('gl-note-text');
    const tabBtns = document.querySelectorAll('#rec-tabs .gl-tab');

    const state = { rec: 'main', surah: null };

    /* ---------- أدوات ---------- */
    const rec = () => RECITATIONS[state.rec];
    const surahUrl = (n) => rec().url(n);

    function fmt(s) {
        if (!isFinite(s)) return '00:00';
        const m = Math.floor(s / 60);
        const sec = Math.floor(s % 60);
        return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    }

    // توحيد الحروف للبحث (تجاهل الهمزات والتشكيل)
    function norm(str) {
        return String(str)
            .replace(/[\u064B-\u0652\u0640]/g, '')
            .replace(/[أإآٱ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .trim();
    }

    // الإشعارات بتتعرض من site-ui.js
    const toast = (msg, icon) => { if (window.NurUI) window.NurUI.toast(msg, icon); };

    function availableCount() {
        let c = 0;
        for (let n = 1; n <= SURAHS.length; n++) if (surahUrl(n)) c++;
        return c;
    }

    /* ---------- رسم قائمة السور ---------- */
    function renderList() {
        const q = norm(searchEl ? searchEl.value : '');
        const frag = document.createDocumentFragment();
        let shown = 0;

        SURAHS.forEach((name, idx) => {
            const n = idx + 1;
            if (q && !norm(name).includes(q) && String(n) !== q) return;

            const available = !!surahUrl(n);
            const li = document.createElement('li');
            li.className = 'gl-item' + (available ? '' : ' locked') + (state.surah === n ? ' active' : '');
            li.dataset.n = n;
            li.setAttribute('role', 'button');
            li.tabIndex = 0;
            if (!available) li.setAttribute('aria-disabled', 'true');

            li.innerHTML =
                `<span class="gl-num">${n}</span>` +
                `<span class="gl-name">سورة ${name}</span>` +
                (available ? '' : '<span class="gl-lock"><i class="fa-solid fa-lock"></i> جاري التسجيل</span>');

            frag.appendChild(li);
            shown++;
        });

        listEl.innerHTML = '';
        if (!shown) {
            listEl.innerHTML =
                '<li class="gl-empty"><i class="fa-solid fa-magnifying-glass"></i><strong>مفيش نتائج</strong><span>جرّب كلمة تانية</span></li>';
        } else {
            listEl.appendChild(frag);
        }

        // العداد والملاحظة
        const avail = availableCount();
        if (state.rec === 'murattal') {
            countEl.textContent = `${avail} من ${SURAHS.length} سورة`;
            noteTextEl.textContent =
                'التلاوة المرتلة قيد التسجيل، وبنضيف السور أول بأول. السور المقفولة جاري تسجيلها.';
            noteEl.classList.add('show');
        } else {
            countEl.textContent = `${SURAHS.length} سورة`;
            noteEl.classList.remove('show');
        }
    }

    /* ---------- تحميل وتشغيل سورة ---------- */
    function setActiveItem() {
        listEl.querySelectorAll('.gl-item').forEach((li) => {
            li.classList.toggle('active', Number(li.dataset.n) === state.surah);
        });
    }

    function loadSurah(n, opts) {
        opts = opts || {};
        const src = surahUrl(n);
        if (!src) {
            toast('هذه السورة جاري تسجيلها');
            return false;
        }
        state.surah = n;
        audio.src = src;
        audio.load();
        if (opts.time) {
            audio.addEventListener('loadedmetadata', function () {
                try { audio.currentTime = opts.time; } catch (e) {}
            }, { once: true });
        }
        titleEl.textContent = 'سورة ' + SURAHS[n - 1];
        subEl.textContent = rec().label;
        downloadBtn.href = src;
        setActiveItem();
        if (opts.autoplay !== false) audio.play().catch(() => {});
        return true;
    }

    function resetPlayer() {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        state.surah = null;
        titleEl.textContent = 'اختر سورة للاستماع';
        subEl.textContent = rec().label;
        downloadBtn.href = '#';
        progress.value = 0;
        curTimeEl.textContent = '00:00';
        durEl.textContent = '00:00';
        setActiveItem();
    }

    // السورة التالية/السابقة المتاحة في التلاوة الحالية
    function step(dir, silent) {
        let n = state.surah == null ? (dir > 0 ? 0 : SURAHS.length + 1) : state.surah;
        while (true) {
            n += dir;
            if (n < 1 || n > SURAHS.length) {
                if (!silent) toast('مفيش سورة متاحة في الاتجاه ده', 'fa-circle-info');
                return false;
            }
            if (surahUrl(n)) return loadSurah(n);
        }
    }

    /* ---------- تبديل نوع التلاوة ---------- */
    function setRecitation(key, initial) {
        if (!RECITATIONS[key]) key = 'main';
        if (!initial && key === state.rec) return;

        const wasPlaying = !audio.paused;
        const t = audio.currentTime || 0;
        state.rec = key;

        try { localStorage.setItem(STORAGE_KEY, key); } catch (e) {}

        // site-ui.js بيحدّث شكل التبويبات من الحدث ده
        document.dispatchEvent(new CustomEvent('recitationchange', { detail: { key: key } }));

        renderList();
        subEl.textContent = rec().label;

        if (initial || state.surah == null) return;

        // نكمل نفس السورة في التلاوة الجديدة من نفس المكان لو متاحة
        if (surahUrl(state.surah)) {
            loadSurah(state.surah, { time: t, autoplay: wasPlaying });
        } else {
            const name = SURAHS[state.surah - 1];
            resetPlayer();
            toast(`سورة ${name} جاري تسجيلها في ${rec().label}`);
        }
    }

    tabBtns.forEach((b) => b.addEventListener('click', () => setRecitation(b.dataset.rec)));

    /* ---------- أحداث القائمة ---------- */
    function activateItem(li) {
        if (!li || !li.dataset.n) return;
        const n = Number(li.dataset.n);
        if (li.classList.contains('locked')) return; // رسالة "جاري التسجيل" من site-ui.js
        loadSurah(n);
    }

    listEl.addEventListener('click', (e) => activateItem(e.target.closest('.gl-item')));
    listEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            const li = e.target.closest('.gl-item');
            if (li) { e.preventDefault(); activateItem(li); }
        }
    });

    let searchT;
    if (searchEl) searchEl.addEventListener('input', function () {
        clearTimeout(searchT);
        searchT = setTimeout(renderList, 120);
    });

    /* ---------- أزرار التحكم ---------- */
    playBtn.addEventListener('click', function () {
        if (state.surah == null) { step(1); return; }
        if (audio.paused) audio.play().catch(() => {}); else audio.pause();
    });

    nextBtn.addEventListener('click', () => step(1));
    prevBtn.addEventListener('click', () => step(-1));

    repeatBtn.addEventListener('click', function () {
        audio.loop = !audio.loop;
        this.classList.toggle('active', audio.loop);
        this.setAttribute('aria-pressed', String(audio.loop));
    });

    downloadBtn.addEventListener('click', function (e) {
        if (state.surah == null) {
            e.preventDefault();
            toast('اختر سورة الأول عشان تحمّلها', 'fa-circle-info');
        }
    });

    /* ---------- أحداث الصوت ---------- */
    audio.addEventListener('ended', function () {
        if (!audio.loop) step(1, true); // يكمل على السورة التالية المتاحة
    });

    audio.addEventListener('loadedmetadata', () => {
        durEl.textContent = fmt(audio.duration);
    });

    audio.addEventListener('timeupdate', function () {
        const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
        progress.value = pct;
        curTimeEl.textContent = fmt(audio.currentTime);
    });

    progress.addEventListener('input', function () {
        if (!audio.duration) return;
        audio.currentTime = (progress.value / 100) * audio.duration;
    });

    audio.addEventListener('error', function () {
        if (state.surah != null && audio.getAttribute('src')) {
            toast('تعذّر تحميل الملف، جرّب مرة تانية', 'fa-triangle-exclamation');
        }
    });

    /* ---------- بداية الصفحة ---------- */
    let saved = 'main';
    try { saved = localStorage.getItem(STORAGE_KEY) || 'main'; } catch (e) {}
    setRecitation(saved, true);
});