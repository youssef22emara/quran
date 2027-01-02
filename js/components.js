/* =========================================================
   مكوّنات الموقع المشتركة: الهيدر، القائمة الجانبية، الشريط السفلي
   - الهوية (الاسم والشعار) وروابط القائمة تُبنى من data/site.json،
     والشريط السفلي من data/nav.json، وكلاهما تتحكم فيه لوحة التحكم.
   - يُعرض كل شيء فوراً من نسخة محفوظة في المتصفح أو من الإعداد الافتراضي
     في هذا الملف، ثم يُحدَّث إن اختلف الملف المنشور، فلا يحدث وميض.
   - تفضيلات القارئ (نوع الخط وحجمه) تُحفظ في المتصفح وتُطبَّق على كل الصفحات.
   ========================================================= */
const NAV_CACHE_KEY = "noor_nav_v1";
const DEFAULT_NAV = {
    "showLabels": false,
    "items": [
        {
            "id": "home",
            "label": "الرئيسية",
            "icon": "fa-solid fa-house",
            "href": "/index.html",
            "visible": true
        },
        {
            "id": "quran",
            "label": "المصحف",
            "icon": "fa-solid fa-book-quran",
            "href": "/المصحف/quran.html",
            "visible": true
        },
        {
            "id": "tasbeeh",
            "label": "سبحة",
            "icon": "fa-solid fa-hands-praying",
            "href": "/tasbeeh/tasbeeh.html",
            "visible": true
        },
        {
            "id": "azkar",
            "label": "الأذكار",
            "icon": "fa-solid fa-person-praying",
            "href": "/zekr/azkar.html",
            "visible": true
        },
        {
            "id": "videos",
            "label": "القصص",
            "icon": "fa-solid fa-circle-play",
            "href": "/prophets.html",
            "visible": true
        },
        {
            "id": "prayer",
            "label": "الصلاة",
            "icon": "fa-solid fa-alarm-clock",
            "href": "/prayer-times.html",
            "visible": true
        },
        {
            "id": "ramadan",
            "label": "رمضان",
            "icon": "fa-solid fa-moon",
            "href": "/ramadan.html",
            "visible": true
        }
    ]
};


const SITE_CACHE_KEY = "noor_site_v1";
const DEFAULT_SITE = {
    "brand": {
        "name": "نور الحياة",
        "sub": "Noor Al-Hayat",
        "logo": "imges/logo.ico"
    },
    "groups": [
        {
            "id": "sections",
            "title": "الأقسام",
            "items": [
                {
                    "id": "home",
                    "label": "الرئيسية",
                    "icon": "fa-solid fa-house",
                    "href": "/index.html",
                    "visible": true
                },
                {
                    "id": "quran",
                    "label": "المصحف الإلكتروني",
                    "icon": "fa-solid fa-book-quran",
                    "href": "/المصحف/quran.html",
                    "visible": true
                },
                {
                    "id": "reciters",
                    "label": "القرّاء",
                    "icon": "fa-solid fa-microphone-lines",
                    "href": "/reciters.html",
                    "visible": true
                },
                {
                    "id": "videos",
                    "label": "الفيديو والقصص",
                    "icon": "fa-solid fa-circle-play",
                    "href": "/prophets.html",
                    "visible": true
                },
                {
                    "id": "azkar",
                    "label": "الأذكار",
                    "icon": "fa-solid fa-person-praying",
                    "href": "/zekr/azkar.html",
                    "visible": true
                },
                {
                    "id": "azkar-morning",
                    "label": "أذكار الصباح",
                    "icon": "fa-solid fa-sun",
                    "href": "/zekr/azkar.html?c=morning",
                    "visible": true
                },
                {
                    "id": "azkar-evening",
                    "label": "أذكار المساء",
                    "icon": "fa-solid fa-cloud-moon",
                    "href": "/zekr/azkar.html?c=evening",
                    "visible": true
                },
                {
                    "id": "azkar-sleep",
                    "label": "أذكار النوم",
                    "icon": "fa-solid fa-bed",
                    "href": "/zekr/azkar.html?c=sleep",
                    "visible": true
                },
                {
                    "id": "tasbeeh",
                    "label": "السبحة",
                    "icon": "fa-solid fa-hands-praying",
                    "href": "/tasbeeh/tasbeeh.html",
                    "visible": true
                },
                {
                    "id": "prayer",
                    "label": "مواقيت الصلاة",
                    "icon": "fa-solid fa-alarm-clock",
                    "href": "/prayer-times.html",
                    "visible": true
                },
                {
                    "id": "ramadan",
                    "label": "رمضان",
                    "icon": "fa-solid fa-moon",
                    "href": "/ramadan.html",
                    "visible": true
                },
                {
                    "id": "eid",
                    "label": "العيد",
                    "icon": "fa-solid fa-gift",
                    "href": "/eid.html",
                    "visible": true
                },
                {
                    "id": "about",
                    "label": "من نحن",
                    "icon": "fa-solid fa-circle-info",
                    "href": "/aboutme.html",
                    "visible": true
                }
            ]
        },
        {
            "id": "app",
            "title": "التطبيق",
            "items": [
                {
                    "id": "site",
                    "label": "موقع نور الحياة",
                    "icon": "fa-solid fa-mobile-screen",
                    "href": "https://app-nouralhayat.vercel.app",
                    "visible": true,
                    "sub": "app-nouralhayat.vercel.app"
                },
                {
                    "id": "facebook",
                    "label": "الفيسبوك",
                    "icon": "fa-brands fa-facebook",
                    "href": "https://www.facebook.com/share/1AFnfeVyGV/",
                    "visible": true
                },
                {
                    "id": "whatsapp-channel",
                    "label": "الواتساب (القناة)",
                    "icon": "fa-brands fa-whatsapp",
                    "href": "https://whatsapp.com/channel/0029VbEY5Gl30LKHn7HNwy0h",
                    "visible": true
                },
                {
                    "id": "telegram",
                    "label": "التلجرام",
                    "icon": "fa-brands fa-telegram",
                    "href": "https://t.me/nour_alhayat_ar",
                    "visible": true
                },
                {
                    "id": "tiktok",
                    "label": "التيك توك",
                    "icon": "fa-brands fa-tiktok",
                    "href": "https://www.tiktok.com/@nour.alhayat.ar",
                    "visible": true
                }
            ]
        },
        {
            "id": "contact",
            "title": "تواصل معنا",
            "items": [
                {
                    "id": "whatsapp-contact",
                    "label": "تواصل عبر واتساب",
                    "icon": "fa-brands fa-whatsapp",
                    "href": "https://wa.me/201505990443?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C%20%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D8%A8%D8%AE%D8%B5%D9%88%D8%B5%20%D9%85%D9%88%D9%82%D8%B9%20%D9%86%D9%88%D8%B1%20%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9.",
                    "visible": true,
                    "sub": "رسالة مباشرة"
                }
            ]
        }
    ]
};

const FONT_KEY = "noor_font";
const SIZE_KEY = "noor_fs";
const FONT_SAMPLE = "بسم الله الرحمن الرحيم";
const FONTS = [
    { id: "default", name: "الافتراضي", family: null, note: "خط الموقع" },
    { id: "amiri", name: "أميري", family: "Amiri", weights: "400;700", note: "نسخ كلاسيكي" },
    { id: "scheherazade", name: "شهرزاد", family: "Scheherazade New", weights: "400;700", note: "على نمط المصحف" },
    { id: "reem", name: "ريم كوفي", family: "Reem Kufi", weights: "400;700", note: "كوفي هندسي" },
    { id: "ruqaa", name: "عارف رقعة", family: "Aref Ruqaa", weights: "400;700", note: "خط الرقعة" }
];

function navSafeHref(h) {
    h = String(h || "").trim();
    return (/^\//.test(h) && !/^\/\//.test(h)) || /^https?:\/\//i.test(h) ? h : null;
}
function navSafeIcon(c) {
    c = String(c || "").trim();
    return /^[a-z0-9 -]{3,80}$/i.test(c) ? c : "fa-solid fa-circle";
}
function navDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
function navValid(d) { return !!d && Array.isArray(d.items) && d.items.length > 0; }
function siteValid(d) { return !!d && !!d.brand && typeof d.brand.name === "string" && Array.isArray(d.groups); }
function isExternal(href) {
    try { return /^https?:\/\//i.test(href) && new URL(href).origin !== location.origin; } catch (e) { return false; }
}
function mk(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}
function brandLogoUrl(p) {
    p = String(p || "");
    return /^https?:\/\//i.test(p) ? p : "/" + encodeURI(p.replace(/^\/+/, ""));
}

// درجة مطابقة الرابط للصفحة الحالية: 0 لا يطابق، وكلما زادت كانت المطابقة أدق
function navScore(href, path) {
    let hq = "";
    try {
        if (/^https?:\/\//i.test(href)) {
            const u = new URL(href);
            if (u.origin !== location.origin) return 0;
            hq = u.search.slice(1);
            href = u.pathname;
        } else {
            const qi = href.indexOf("?");
            if (qi > -1) hq = href.slice(qi + 1).split("#")[0];
        }
    } catch (e) { return 0; }
    // الرابط الذي فيه وسائط (مثل ?c=morning) لا يُعدّ نشطاً إلا إذا طابقتها الصفحة الحالية
    let bonus = 0;
    if (hq) {
        const want = new URLSearchParams(hq), have = new URLSearchParams(location.search);
        let ok = true;
        want.forEach((v, k) => { if (have.get(k) !== v) ok = false; });
        if (!ok) return 0;
        bonus = 3000;
    }
    const norm = (p) => (navDecode(p.split(/[?#]/)[0]).replace(/\/index\.html$/, "/") || "/");
    href = norm(href); path = norm(path);
    if (href === "/") return path === "/" ? 1000 + bonus : 0;
    if (path === href) return 2000 + href.length + bonus;
    const dir = href.slice(0, href.lastIndexOf("/") + 1);
    return dir.length > 1 && path.startsWith(dir) ? dir.length + bonus : 0;
}
function navIsActive(href, path) { return navScore(href, path) > 0; }

/* ---------- تفضيلات القارئ: الخط والحجم ---------- */
function applyFont(id) {
    const f = FONTS.find((x) => x.id === id) || FONTS[0];
    const root = document.documentElement;
    const old = document.getElementById("noor-font-link");
    if (old) old.remove();
    if (!f.family) {
        root.removeAttribute("data-font");
        root.style.removeProperty("--user-font");
    } else {
        const link = document.createElement("link");
        link.id = "noor-font-link";
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=" + f.family.replace(/ /g, "+") + ":wght@" + f.weights + "&display=swap";
        document.head.appendChild(link);
        root.setAttribute("data-font", f.id);
        root.style.setProperty("--user-font", '"' + f.family + '"');
    }
    try { localStorage.setItem(FONT_KEY, f.id); } catch (e) {}
    return f.id;
}
function applySize(pct) {
    pct = Math.min(130, Math.max(90, Math.round(Number(pct) / 5) * 5 || 100));
    const root = document.documentElement;
    if (pct === 100) {
        root.removeAttribute("data-fs");
        root.style.removeProperty("--noor-zoom");
    } else {
        root.setAttribute("data-fs", String(pct));
        root.style.setProperty("--noor-zoom", String(pct / 100));
    }
    try { localStorage.setItem(SIZE_KEY, String(pct)); } catch (e) {}
    return pct;
}
(function initPrefs() {
    let f = "default", s = 100;
    try {
        f = localStorage.getItem(FONT_KEY) || "default";
        s = Number(localStorage.getItem(SIZE_KEY)) || 100;
    } catch (e) {}
    if (f !== "default") applyFont(f);
    if (s !== 100) applySize(s);
})();

let previewFontsLoaded = false;
function loadPreviewFonts() {
    if (previewFontsLoaded) return;
    previewFontsLoaded = true;
    const fams = FONTS.filter((f) => f.family);
    const text = FONT_SAMPLE + fams.map((f) => f.name).join("");
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?" + fams.map((f) => "family=" + f.family.replace(/ /g, "+")).join("&") +
        "&text=" + encodeURIComponent(text) + "&display=swap";
    document.head.appendChild(link);
}

/* =========================================================
   الهيدر + القائمة الجانبية
   ========================================================= */
class SiteHeader extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
<header class="header">
  <div class="header-logo">
    <div class="logo-icon">
      <img id="brandLogo" src="/imges/logo.ico" alt="">
    </div>

    <div class="logo-name">
      <strong id="brandName">نور الحياة</strong>
      <span id="brandSub">Noor Al-Hayat</span>
    </div>
  </div>

  <div class="header-actions">
    <button class="icon-btn" id="searchBtn" aria-label="بحث"><i class="fa-solid fa-magnifying-glass"></i></button>
    <button class="icon-btn" id="menuBtn" type="button" aria-label="القائمة" aria-haspopup="dialog" aria-expanded="false" aria-controls="drawer">
      <i class="fa-solid fa-bars" aria-hidden="true"></i>
    </button>
  </div>
</header>

<div class="search-overlay" id="searchOverlay">
    <div class="search-box">
        <input class="search-input" id="searchInput" type="text">
        <div id="searchResults"></div>
    </div>
</div>

<div class="dr-ov" id="drOv"></div>
<aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drName" aria-hidden="true">
  <div class="dr-head">
    <div class="logo-icon dr-logo"><img id="drLogo" src="/imges/logo.ico" alt=""></div>
    <div class="dr-brand"><strong id="drName">نور الحياة</strong><span id="drSub">Noor Al-Hayat</span></div>
    <button class="icon-btn" id="drClose" type="button" aria-label="إغلاق القائمة"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
  </div>
  <div class="dr-scroll">
    <section class="dr-card" aria-label="المظهر والخط">
      <div class="dr-row"><span>المظهر (فاتح / داكن)</span><button class="icon-btn" id="themeBtn" type="button" aria-label="تبديل المظهر">🌙</button></div>
      <div class="dr-sub"><span>نوع الخط</span></div>
      <div class="dr-fonts" id="drFonts" role="radiogroup" aria-label="نوع الخط"></div>
      <div class="dr-sub"><span>حجم الخط</span><b id="fsVal">100%</b></div>
      <div class="dr-size">
        <button class="dr-sbtn" id="fsMinus" type="button" aria-label="تصغير الخط">أ-</button>
        <input type="range" id="fsRange" min="90" max="130" step="5" value="100" aria-label="حجم الخط">
        <button class="dr-sbtn" id="fsPlus" type="button" aria-label="تكبير الخط">أ+</button>
      </div>
      <button class="dr-reset" id="fsReset" type="button"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> إعادة ضبط الخط والحجم</button>
    </section>
    <div class="dr-groups" id="drGroups"></div>
  </div>
</aside>
`;
        this.bind();

        let data = DEFAULT_SITE;
        try {
            const cached = JSON.parse(localStorage.getItem(SITE_CACHE_KEY));
            if (siteValid(cached)) data = cached;
        } catch (e) {}
        this.apply(data);

        fetch("/data/site.json", { cache: "no-cache" })
            .then((r) => (r.ok ? r.json() : null))
            .then((fresh) => {
                if (!siteValid(fresh)) return;
                if (JSON.stringify(fresh) !== JSON.stringify(data)) {
                    try { localStorage.setItem(SITE_CACHE_KEY, JSON.stringify(fresh)); } catch (e) {}
                    this.apply(fresh);
                }
            })
            .catch(() => {});
    }

    q(sel) { return this.querySelector(sel); }

    /* الهوية: الاسم والشعار وعنوان التبويب والأيقونة */
    apply(data) {
        const b = data.brand || {};
        const name = b.name || DEFAULT_SITE.brand.name;
        const sub = b.sub || "";
        const logo = brandLogoUrl(b.logo || DEFAULT_SITE.brand.logo);

        ["#brandLogo", "#drLogo"].forEach((s) => {
            const img = this.q(s);
            if (img.getAttribute("src") !== logo) img.setAttribute("src", logo);
            img.alt = name;
        });
        this.q("#brandName").textContent = name;
        this.q("#drName").textContent = name;
        ["#brandSub", "#drSub"].forEach((s) => {
            const el = this.q(s);
            el.textContent = sub;
            el.hidden = !sub;
        });
        window.NoorSite = { name: name, sub: sub, logo: logo };

        if (this._title0 == null) this._title0 = document.title;
        document.title = this._title0.split(DEFAULT_SITE.brand.name).join(name);

        if ((b.logo || "") && b.logo !== DEFAULT_SITE.brand.logo) {
            let icon = document.querySelector('link[rel~="icon"]');
            if (!icon) { icon = document.createElement("link"); icon.rel = "icon"; document.head.appendChild(icon); }
            icon.href = logo;
        }
        this.renderMenu(data);
    }

    /* روابط القائمة: مجموعات، والعنصر الأدق مطابقةً للصفحة الحالية يُميَّز */
    renderMenu(data) {
        const box = this.q("#drGroups");
        box.textContent = "";
        const path = window.location.pathname;
        let best = null, bestScore = 0;

        data.groups.forEach((g) => {
            const items = (g.items || []).filter((i) => i && i.visible !== false && navSafeHref(i.href));
            if (!items.length) return;
            const sec = mk("section", "dr-group");
            sec.appendChild(mk("h3", "dr-title", g.title || ""));
            const ul = mk("ul", "dr-list");
            items.forEach((i) => {
                const href = navSafeHref(i.href);
                const ext = isExternal(href);
                const a = mk("a", "dr-item");
                a.href = href;
                if (ext) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
                const ic = mk("span", "dr-ic");
                const ie = mk("i");
                ie.className = navSafeIcon(i.icon);
                ie.setAttribute("aria-hidden", "true");
                ic.appendChild(ie);
                const lb = mk("span", "dr-lb", i.label || "");
                if (i.sub) lb.appendChild(mk("small", "", i.sub));
                const go = mk("span", "dr-go");
                const gi = mk("i", ext ? "fa-solid fa-arrow-up-right-from-square" : "fa-solid fa-chevron-left");
                gi.setAttribute("aria-hidden", "true");
                go.appendChild(gi);
                a.append(ic, lb, go);
                const li = mk("li");
                li.appendChild(a);
                ul.appendChild(li);
                const sc = navScore(href, path);
                if (sc > bestScore) { bestScore = sc; best = a; }
            });
            sec.appendChild(ul);
            box.appendChild(sec);
        });
        if (best) { best.classList.add("active"); best.setAttribute("aria-current", "page"); }
    }

    /* الفتح والإغلاق وتفضيلات الخط */
    bind() {
        const drawer = this.q("#drawer"), ov = this.q("#drOv"), menuBtn = this.q("#menuBtn"), closeBtn = this.q("#drClose");
        let last = null;

        const open = () => {
            last = document.activeElement;
            loadPreviewFonts();
            ov.classList.add("open");
            drawer.classList.add("open");
            drawer.setAttribute("aria-hidden", "false");
            menuBtn.setAttribute("aria-expanded", "true");
            document.documentElement.classList.add("dr-lock");
            setTimeout(() => closeBtn.focus(), 60);
        };
        const close = () => {
            ov.classList.remove("open");
            drawer.classList.remove("open");
            drawer.setAttribute("aria-hidden", "true");
            menuBtn.setAttribute("aria-expanded", "false");
            document.documentElement.classList.remove("dr-lock");
            if (last && last.focus) last.focus();
        };
        menuBtn.addEventListener("click", open);

        // المظهر الفاتح/الداكن: يُربط هنا مرة واحدة لأن الزر يُنشأ داخل هذا المكوّن
        const themeBtn = this.q("#themeBtn");
        const showTheme = () => { themeBtn.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "☀️" : "🌙"; };
        try { document.documentElement.setAttribute("data-theme", localStorage.getItem("theme") || "light"); } catch (e) {}
        showTheme();
        themeBtn.addEventListener("click", () => {
            const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", next);
            try { localStorage.setItem("theme", next); } catch (e) {}
            showTheme();
        });

        // البحث: محرّك البحث (js/search.js) يُحمَّل عند أول استخدام فقط، ويُجهَّز مسبقاً عند الاقتراب من الزر
        const searchBtn = this.q("#searchBtn");
        const loadSearch = () => new Promise((resolve, reject) => {
            if (window.NoorSearch) return resolve();
            let sc = document.getElementById("noor-search-js");
            if (!sc) {
                sc = document.createElement("script");
                sc.id = "noor-search-js";
                sc.src = "/js/search.js";
                document.head.appendChild(sc);
            }
            sc.addEventListener("load", () => resolve());
            sc.addEventListener("error", reject);
        });
        searchBtn.addEventListener("click", () => loadSearch().then(() => window.NoorSearch.open()).catch(() => {}));
        ["pointerenter", "touchstart", "focus"].forEach((ev) =>
            searchBtn.addEventListener(ev, () => { if (!window.NoorSearch) loadSearch().catch(() => {}); }, { once: true, passive: true }));
        closeBtn.addEventListener("click", close);
        ov.addEventListener("click", close);
        document.addEventListener("keydown", (e) => {
            if (!drawer.classList.contains("open")) return;
            if (e.key === "Escape") { close(); return; }
            if (e.key !== "Tab") return;
            const f = drawer.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])");
            if (!f.length) return;
            const first = f[0], lastEl = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
            else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
        });

        // أنواع الخط
        const fontsBox = this.q("#drFonts");
        const syncFonts = () => {
            const cur = document.documentElement.getAttribute("data-font") || "default";
            fontsBox.querySelectorAll(".dr-font").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.id === cur)));
        };
        FONTS.forEach((f) => {
            const b = mk("button", "dr-font");
            b.type = "button";
            b.dataset.id = f.id;
            b.setAttribute("role", "radio");
            if (f.family) b.style.fontFamily = '"' + f.family + '", "Alexandria", sans-serif';
            const t = mk("span", "dr-fn");
            t.appendChild(mk("b", "", f.name));
            t.appendChild(mk("small", "", f.note));
            b.append(t, mk("span", "dr-fs", FONT_SAMPLE));
            b.addEventListener("click", () => { applyFont(f.id); syncFonts(); });
            fontsBox.appendChild(b);
        });
        syncFonts();

        // الحجم
        const range = this.q("#fsRange"), val = this.q("#fsVal");
        const showSize = (p) => { range.value = String(p); val.textContent = p + "%"; };
        showSize(Number(document.documentElement.getAttribute("data-fs")) || 100);
        const setSize = (p) => showSize(applySize(p));
        range.addEventListener("input", () => setSize(range.value));
        this.q("#fsMinus").addEventListener("click", () => setSize(Number(range.value) - 5));
        this.q("#fsPlus").addEventListener("click", () => setSize(Number(range.value) + 5));
        this.q("#fsReset").addEventListener("click", () => { applyFont("default"); syncFonts(); setSize(100); });
    }
}

class BottomNav extends HTMLElement {
    connectedCallback() {
        let data = DEFAULT_NAV;
        try {
            const cached = JSON.parse(localStorage.getItem(NAV_CACHE_KEY));
            if (navValid(cached)) data = cached;
        } catch (e) {}
        this.render(data);

        fetch("/data/nav.json", { cache: "no-cache" })
            .then((r) => (r.ok ? r.json() : null))
            .then((fresh) => {
                if (!navValid(fresh)) return;
                if (JSON.stringify(fresh) !== JSON.stringify(data)) {
                    try { localStorage.setItem(NAV_CACHE_KEY, JSON.stringify(fresh)); } catch (e) {}
                    this.render(fresh);
                }
            })
            .catch(() => {});
    }

    render(data) {
        const items = data.items.filter((i) => i && i.visible !== false && navSafeHref(i.href));
        const nav = document.createElement("nav");
        nav.className = "bottom-nav" + (data.showLabels ? "" : " icons-only");
        nav.setAttribute("aria-label", "التنقل السفلي");

        const path = window.location.pathname;
        let found = false;
        items.forEach((i) => {
            const href = navSafeHref(i.href);
            const a = document.createElement("a");
            a.className = "nav-item";
            a.href = href;
            a.title = i.label || "";
            a.setAttribute("aria-label", i.label || "");
            if (/^https?:\/\//i.test(href)) {
                try {
                    if (new URL(href).origin !== location.origin) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
                } catch (e) {}
            }
            const iconWrap = document.createElement("span");
            iconWrap.className = "nav-icon";
            const icon = document.createElement("i");
            icon.className = navSafeIcon(i.icon);
            icon.setAttribute("aria-hidden", "true");
            iconWrap.appendChild(icon);
            const label = document.createElement("span");
            label.className = "nav-label";
            label.textContent = i.label || "";
            a.append(iconWrap, label);

            if (!found && navIsActive(href, path)) {
                a.classList.add("active");
                a.setAttribute("aria-current", "page");
                found = true;
            }
            nav.appendChild(a);
        });

        this.textContent = "";
        this.appendChild(nav);
    }
}


customElements.define("site-header", SiteHeader);
customElements.define("bottom-nav", BottomNav);

/* إضافات لوحة التحكم (الإعلان، فقاعة الذكر، «جديد») في كل الصفحات */
(function loadExtras() {
    if (!document.querySelector('link[href$="css/ui.css"]')) {
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = "/css/ui.css";
        document.head.appendChild(css);
    }
    const js = document.createElement("script");
    js.src = "/js/noor-extras.js";
    document.body.appendChild(js);
})();
