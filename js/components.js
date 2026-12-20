class SiteHeader extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
<header class="header">
  <div class="header-logo">
    <div class="logo-icon">
      <img src="/imges/logo.ico">
    </div>

    <div class="logo-name">
      نور الحياة
      <span>Noor Al-Hayat</span>
    </div>
  </div>

  <div class="header-actions">
    <button class="icon-btn" id="searchBtn"><i class="fa-solid fa-magnifying-glass"></i></button>
    <button class="icon-btn" id="themeBtn">🌙</button>
  </div>
</header>

<div class="search-overlay" id="searchOverlay">
    <div class="search-box">
        <input class="search-input" id="searchInput" type="text">
        <div id="searchResults"></div>
    </div>
</div>
`;
    }
}

customElements.define("site-header", SiteHeader);

/* =========================================================
   الشريط السفلي: يُبنى من data/nav.json (تتحكم فيه لوحة التحكم)
   - يُعرض فوراً من نسخة محفوظة في المتصفح أو من الإعداد الافتراضي أدناه،
     ثم يُحدَّث إن اختلف الملف المنشور، فلا يحدث وميض.
   - showLabels = false يُخفي الأسماء ويُبقي الأيقونات فقط.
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

// العنصر نشط إذا طابق مسار الصفحة، أو كانت الصفحة داخل مجلده (مثل صفحات الأذكار)
function navIsActive(href, path) {
    try {
        if (/^https?:\/\//i.test(href)) {
            const u = new URL(href);
            if (u.origin !== location.origin) return false;
            href = u.pathname;
        }
    } catch (e) { return false; }
    const norm = (p) => (navDecode(p.split(/[?#]/)[0]).replace(/\/index\.html$/, "/") || "/");
    href = norm(href); path = norm(path);
    if (href === "/") return path === "/";
    if (path === href) return true;
    const dir = href.slice(0, href.lastIndexOf("/") + 1);
    return dir.length > 1 && path.startsWith(dir);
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

customElements.define("bottom-nav", BottomNav);