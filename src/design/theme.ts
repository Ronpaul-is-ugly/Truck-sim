// Tek theme switch: dark (default) or light (PANTONE 11-4201 Cloud Dancer).
// The choice is saved per browser; with no saved choice the system setting decides.
const KEY = 'tek-theme';
type Theme = 'dark' | 'light';

function saved(): Theme | null {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch { return null; }
}
function system(): Theme {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}
export function setTheme(t: Theme, remember = true): void {
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'light' ? '#f0eee9' : '#000000');
  if (remember) { try { localStorage.setItem(KEY, t); } catch { /* storage blocked: keep for this visit only */ } }
  for (const b of document.querySelectorAll<HTMLButtonElement>('.tek-theme')) {
    b.textContent = t === 'light' ? 'Dark' : 'Light';
    b.setAttribute('aria-label', t === 'light' ? 'Switch to the dark theme' : 'Switch to the light theme');
  }
  window.dispatchEvent(new CustomEvent('tek-theme', { detail: t }));
}
export function initTheme(): void {
  setTheme(saved() ?? system(), false);
  for (const b of document.querySelectorAll<HTMLButtonElement>('.tek-theme')) {
    b.addEventListener('click', () => setTheme(currentTheme() === 'light' ? 'dark' : 'light'));
  }
  window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', () => { if (!saved()) setTheme(system(), false); });
}
