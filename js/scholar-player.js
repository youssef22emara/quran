/* =========================================================
   مشغّل صفحات القرّاء المُنشأة من لوحة التحكم (نفس تصميم صفحة الشيخ ياسر الدوسري)
   يقرأ window.RECITER = { id, name, audioServer, extra?: { label, audioServer } }
   - رابط كل سورة = audioServer + 001.mp3 ... 114.mp3
   - extra اختياري: تلاوة ثانية تظهر في تبويب بجانب الأساسية
   الشكل والحركة (toast، حالة التشغيل، تبويبات التلاوة) في js/site-ui.js
   ========================================================= */
(function () {
    'use strict';

    var R = window.RECITER || {};
    var pad3 = function (n) { return String(n).padStart(3, '0'); };
    var folder = function (s) {
        s = String(s || '').trim();
        return s && !/\/$/.test(s) ? s + '/' : s;
    };

    var RECITATIONS = {
        main: {
            label: 'التلاوة الأساسية',
            base: folder(R.audioServer)
        }
    };
    if (R.extra && R.extra.audioServer) {
        RECITATIONS.extra = { label: R.extra.label || 'تلاوة أخرى', base: folder(R.extra.audioServer) };
    }
    Object.keys(RECITATIONS).forEach(function (k) {
        var rec = RECITATIONS[k];
        rec.url = function (n) { return rec.base ? rec.base + pad3(n) + '.mp3' : null; };
    });

    var SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

    var STORAGE_KEY = 'recitation-' + (R.id || 'reciter');

    document.addEventListener('DOMContentLoaded', function () {
        var audio = document.getElementById('quran-audio');
        var listEl = document.getElementById('surah-list');
        if (!audio || !listEl) return;

        var playBtn = document.getElementById('play-pause');
        var nextBtn = document.getElementById('next-btn');
        var prevBtn = document.getElementById('prev-btn');
        var repeatBtn = document.getElementById('repeat-btn');
        var downloadBtn = document.getElementById('download-btn');
        var progress = document.getElementById('progress');
        var curTimeEl = document.getElementById('current-time');
        var durEl = document.getElementById('duration');
        var titleEl = document.getElementById('current-surah');
        var subEl = document.getElementById('current-sub');
        var searchEl = document.getElementById('surah-search');
        var tabBtns = document.querySelectorAll('#rec-tabs .gl-tab');

        var state = { rec: 'main', surah: null };

        function rec() { return RECITATIONS[state.rec]; }
        function surahUrl(n) { return rec().url(n); }
        function toast(msg, icon) { if (window.NurUI) window.NurUI.toast(msg, icon); }

        function fmt(s) {
            if (!isFinite(s)) return '00:00';
            return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
        }
        // توحيد الحروف للبحث (تجاهل الهمزات والتشكيل)
        function norm(str) {
            return String(str).replace(/[\u064B-\u0652\u0640]/g, '')
                .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
        }

        /* ---------- قائمة السور ---------- */
        function renderList() {
            var q = norm(searchEl ? searchEl.value : '');
            var frag = document.createDocumentFragment();
            var shown = 0;
            SURAHS.forEach(function (name, idx) {
                var n = idx + 1;
                if (q && norm(name).indexOf(q) === -1 && String(n) !== q) return;
                var li = document.createElement('li');
                li.className = 'gl-item' + (state.surah === n ? ' active' : '');
                li.dataset.n = n;
                li.setAttribute('role', 'button');
                li.tabIndex = 0;
                li.innerHTML = '<span class="gl-num">' + n + '</span><span class="gl-name">سورة ' + name + '</span>';
                frag.appendChild(li);
                shown++;
            });
            listEl.innerHTML = '';
            if (!shown) {
                listEl.innerHTML = '<li class="gl-empty"><i class="fa-solid fa-magnifying-glass"></i><strong>لا توجد نتائج</strong><span>جرّب كلمة أخرى</span></li>';
            } else {
                listEl.appendChild(frag);
            }
        }

        function setActiveItem() {
            listEl.querySelectorAll('.gl-item').forEach(function (li) {
                li.classList.toggle('active', Number(li.dataset.n) === state.surah);
            });
        }

        /* ---------- تحميل وتشغيل ---------- */
        function loadSurah(n, opts) {
            opts = opts || {};
            var src = surahUrl(n);
            if (!src) { toast('لم يُضبط رابط الصوت لهذا القارئ بعد', 'fa-circle-info'); return false; }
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
            if (opts.autoplay !== false) audio.play().catch(function () {});
            return true;
        }

        function step(dir, silent) {
            var n = state.surah == null ? (dir > 0 ? 0 : SURAHS.length + 1) : state.surah;
            n += dir;
            if (n < 1 || n > SURAHS.length) {
                if (!silent) toast('لا توجد سورة في هذا الاتجاه', 'fa-circle-info');
                return false;
            }
            return loadSurah(n);
        }

        /* ---------- تبديل نوع التلاوة (لو وُجدت تلاوة إضافية) ---------- */
        function setRecitation(key, initial) {
            if (!RECITATIONS[key]) key = 'main';
            if (!initial && key === state.rec) return;
            var wasPlaying = !audio.paused;
            var t = audio.currentTime || 0;
            state.rec = key;
            try { localStorage.setItem(STORAGE_KEY, key); } catch (e) {}
            document.dispatchEvent(new CustomEvent('recitationchange', { detail: { key: key } }));
            renderList();
            subEl.textContent = rec().label;
            if (initial || state.surah == null) return;
            loadSurah(state.surah, { time: t, autoplay: wasPlaying });
        }
        tabBtns.forEach(function (b) { b.addEventListener('click', function () { setRecitation(b.dataset.rec); }); });

        /* ---------- الأحداث ---------- */
        function activateItem(li) { if (li && li.dataset.n) loadSurah(Number(li.dataset.n)); }
        listEl.addEventListener('click', function (e) { activateItem(e.target.closest('.gl-item')); });
        listEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                var li = e.target.closest('.gl-item');
                if (li) { e.preventDefault(); activateItem(li); }
            }
        });

        var searchT;
        if (searchEl) searchEl.addEventListener('input', function () {
            clearTimeout(searchT);
            searchT = setTimeout(renderList, 120);
        });

        playBtn.addEventListener('click', function () {
            if (state.surah == null) { step(1); return; }
            if (audio.paused) audio.play().catch(function () {}); else audio.pause();
        });
        nextBtn.addEventListener('click', function () { step(1); });
        prevBtn.addEventListener('click', function () { step(-1); });
        repeatBtn.addEventListener('click', function () {
            audio.loop = !audio.loop;
            this.classList.toggle('active', audio.loop);
            this.setAttribute('aria-pressed', String(audio.loop));
        });
        downloadBtn.addEventListener('click', function (e) {
            if (state.surah == null) { e.preventDefault(); toast('اختر سورة أولاً لتحميلها', 'fa-circle-info'); }
        });

        audio.addEventListener('ended', function () { if (!audio.loop) step(1, true); });
        audio.addEventListener('loadedmetadata', function () { durEl.textContent = fmt(audio.duration); });
        audio.addEventListener('timeupdate', function () {
            progress.value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
            curTimeEl.textContent = fmt(audio.currentTime);
        });
        progress.addEventListener('input', function () {
            if (audio.duration) audio.currentTime = (progress.value / 100) * audio.duration;
        });
        audio.addEventListener('error', function () {
            if (state.surah != null && audio.getAttribute('src')) toast('تعذّر تحميل الملف، جرّب مرة أخرى', 'fa-triangle-exclamation');
        });

        /* ---------- بداية الصفحة ---------- */
        var saved = 'main';
        try { saved = localStorage.getItem(STORAGE_KEY) || 'main'; } catch (e) {}
        setRecitation(saved, true);
    });
})();
