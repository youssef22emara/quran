/* صفحة الإعدادات: المظهر والخط. دوال الخط نفسها في components.js */
(function () {
  const prefs = window.NoorPrefs;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;

  const themeButtons = Array.from(document.querySelectorAll("#stTheme button"));
  const showTheme = () => {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    themeButtons.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.themeValue === current)));
  };
  themeButtons.forEach((b) => b.addEventListener("click", () => {
    root.setAttribute("data-theme", b.dataset.themeValue);
    try { localStorage.setItem("theme", b.dataset.themeValue); } catch (e) {}
    showTheme();
  }));

  const range = $("stSize");
  const showSize = (percent) => { range.value = String(percent); $("stSizeValue").textContent = percent + "%"; };
  const setSize = (percent) => showSize(prefs.applySize(percent));
  range.addEventListener("input", () => setSize(range.value));
  $("stMinus").addEventListener("click", () => setSize(Number(range.value) - 5));
  $("stPlus").addEventListener("click", () => setSize(Number(range.value) + 5));

  const box = $("stFonts");
  const showFont = () => {
    const current = root.getAttribute("data-font") || "default";
    box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.id === current)));
  };
  prefs.fonts.forEach((font) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.id = font.id;
    b.setAttribute("role", "radio");
    if (font.family) b.style.fontFamily = '"' + font.family + '", "Alexandria", sans-serif';
    const name = document.createElement("b");
    name.textContent = font.name;
    const sample = document.createElement("span");
    sample.textContent = "بسم الله";
    b.append(sample, name);
    b.addEventListener("click", () => { prefs.applyFont(font.id); showFont(); });
    box.appendChild(b);
  });
  $("stReset").addEventListener("click", () => { prefs.applyFont("default"); showFont(); setSize(100); });

  prefs.loadPreviewFonts();
  showTheme();
  showSize(Number(root.getAttribute("data-fs")) || 100);
  showFont();
})();
