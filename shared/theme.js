// Runs in <head>, before anything is drawn, so the page never flashes the wrong mode. Light unless someone chose dark here.
document.documentElement.dataset.mode = (() => {
  const ok = (t) => t === 'dark' || t === 'light';
  const q = new URLSearchParams(location.search).get('theme');
  if (ok(q)) return q;
  try { const s = localStorage.getItem('ml-mode'); if (ok(s)) return s; } catch {}
  return 'light';
})();
