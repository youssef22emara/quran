// التطبيق يملأ الشاشة كلها: الصفحة تُرسم خلف شريط الحالة وشريط التنقل
import { SystemBars, SystemBarsStyle } from '@capacitor/core';

export function startScreen() {
  document.addEventListener('DOMContentLoaded', () => {
    const top = document.createElement('div');
    top.id = 'nh-statusbg';
    const bottom = document.createElement('div');
    bottom.id = 'nh-navbg';
    document.body.append(top, bottom);

    // لون أيقونات الساعة والبطارية يتبع مظهر الصفحة
    let last;
    const paint = () => {
      const light = document.documentElement.getAttribute('data-theme') !== 'dark' && top.offsetHeight > 0
        && isLight(getComputedStyle(top).backgroundColor);
      const style = light ? SystemBarsStyle.Light : SystemBarsStyle.Dark;
      if (style === last) return;
      last = style;
      SystemBars.setStyle({ style }).catch(() => {});
    };
    new MutationObserver(() => setTimeout(paint, 450))
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    setTimeout(paint, 300);
    window.addEventListener('load', paint);
  });
}

function isLight(color) {
  const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
  return a > 0.5 && (r * 299 + g * 587 + b * 114) / 1000 > 150;
}
