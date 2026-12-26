// Runs before first paint so the theme never flashes.
// Light unless the visitor has chosen otherwise; every page opens in the mode of the previous one.
(() => {
  const root = document.documentElement, KEY = 'laurallavador-theme', TAG = KEY + ':';
  const valid = v => (v === 'dark' || v === 'light' ? v : null);
  // The tab itself remembers the last mode (window.name survives moving between pages);
  // localStorage covers new tabs and later visits.
  const recall = () => {
    const tab = window.name.startsWith(TAG) ? valid(window.name.slice(TAG.length)) : null;
    if (tab) return tab;
    try { return valid(localStorage.getItem(KEY)); } catch { return null; }
  };
  let theme = recall() || 'light';
  const paint = () => {
    if (root.dataset.theme !== theme) root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#17130f' : '#ffffff');
    document.querySelectorAll('.theme-toggle').forEach(b => { b.hidden = false; b.setAttribute('aria-checked', theme === 'dark'); });
  };
  const choose = next => {
    theme = next;
    window.name = TAG + theme;
    try { localStorage.setItem(KEY, theme); } catch {}
    paint();
  };
  root.classList.add('js');
  paint();
  // Only the switch decides the mode, not the system or the app showing the page.
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('DOMContentLoaded', () => {
    paint();
    document.querySelectorAll('.theme-toggle').forEach(b => b.addEventListener('click', () => choose(theme === 'dark' ? 'light' : 'dark')));
  });
  // Back and forward can restore a page exactly as it was left.
  addEventListener('pageshow', () => { theme = recall() || 'light'; paint(); });
  // Changed in another tab.
  addEventListener('storage', e => { if (e.key === KEY && valid(e.newValue)) { theme = e.newValue; window.name = TAG + theme; paint(); } });
})();
