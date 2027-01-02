(function () {
  const N = window.NurDownloads;
  const list = document.getElementById('nh-list');
  const player = document.getElementById('nh-player');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  let shown = '';

  function render() {
    const { done, pending } = N.read();
    const all = Object.entries(done);
    document.getElementById('nh-size').textContent = N.mb(all.reduce((sum, [, d]) => sum + d.size, 0));
    document.getElementById('nh-count').textContent = `عدد السور المنزّلة: ${all.length}`;
    const groups = {};
    all.forEach(([url, d]) => (groups[d.group] ||= []).push([url, d, true]));
    Object.entries(pending).forEach(([url, d]) => (groups[d.group] ||= []).push([url, d, false]));
    const html = Object.entries(groups).map(([group, items]) => {
      const size = items.reduce((sum, [, d]) => sum + (d.size || 0), 0);
      const rows = items.sort((a, b) => a[1].n - b[1].n).map(([url, d, ok]) => `
        <div class="nh-row" data-url="${esc(url)}">
          <span>سورة ${N.SURAHS[d.n - 1]}<small>${ok ? `منزّلة ✓ · ${N.mb(d.size)}` : 'لم يكتمل التنزيل بعد'}</small></span>
          <button data-act="${ok ? 'play' : 'retry'}">${ok ? 'تشغيل' : 'إعادة'}</button>
          <button data-act="delete">حذف</button>
        </div>`).join('');
      return `<h2><span>${esc(group)} · ${N.mb(size)}</span><button data-act="delete-all" data-group="${esc(group)}">حذف الكل</button></h2>${rows}`;
    }).join('') || '<p>لا توجد سور منزّلة. افتح صفحة قارئ، شغّل سورة، ثم اضغط «تنزيل».</p>';
    if (html !== shown) list.innerHTML = shown = html;
  }

  list.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const url = button.closest('.nh-row')?.dataset.url;
    const { done, pending } = N.read();
    if (button.dataset.act === 'play') {
      player.hidden = false;
      player.src = url;
      player.play().catch(() => {});
    } else if (button.dataset.act === 'retry') {
      const item = pending[url];
      await N.remove(url);
      N.download({ url, n: item.n, group: item.group }).then(render);
    } else if (button.dataset.act === 'delete') {
      if (confirm('حذف هذه السورة من الهاتف؟')) await N.remove(url);
    } else if (confirm('حذف كل سور هذا القارئ من الهاتف؟')) {
      for (const [u, d] of Object.entries({ ...done, ...pending })) if (d.group === button.dataset.group) await N.remove(u);
    }
    render();
  });

  const tick = () => N.reconcile().then(render);
  tick();
  setInterval(tick, 2000);
})();
