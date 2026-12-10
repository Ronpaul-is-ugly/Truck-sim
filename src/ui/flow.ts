// Learning path wiring (data in src/curriculum/flow.ts). Runs after every page has mounted:
//  1. Concept models move off the lab pages onto a hidden shelf inside the Course page, and from there into the
//     lesson that teaches the same idea whenever that lesson is open. They stay in the document the whole time, so
//     code that finds them by id keeps working.
//  2. Each lab gets a "Before this lab" strip (the lessons to read first) and a "Next" link to the following lab.
import './flow.css';
import { LABS, LESSON_MODELS } from '../curriculum/flow';
import { lessonById } from '../curriculum';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const byId = (id: string) => document.getElementById(id);

// ---- 1. concept models live in lessons ----
const shelf = document.createElement('div');
shelf.id = 'lnShelf';
shelf.hidden = true;
byId('sec-learn')?.appendChild(shelf);

for (const m of LESSON_MODELS) {
  const el = byId(m.el);
  if (!el) continue;
  el.classList.add('lnModelPanel');
  el.classList.remove('collapsed');
  // page-scoped panels (data-pages) would be hidden on every page but their own; inside a lesson they always show
  delete el.dataset.pages;
  el.hidden = false;
  // its lab page loses the panel; a jump link to it would now point nowhere
  document.querySelectorAll(`a[href="#${m.el}"]`).forEach((a) => a.remove());
  shelf.appendChild(el);
}
// a two-column row that lost one of its panels lets the other use the full width (CSS :only-child handles it)

/** Put each model whose lesson is open into its slot; everything else goes back on the shelf. */
export function attachModels() {
  const slots = document.querySelectorAll<HTMLElement>('#sec-learn [data-model]');
  const used = new Set<string>();
  slots.forEach((slot) => {
    const el = byId(slot.dataset.model!);
    if (el && el.parentElement !== slot) slot.appendChild(el);
    used.add(slot.dataset.model!);
  });
  for (const m of LESSON_MODELS) {
    const el = byId(m.el);
    if (el && !used.has(m.el) && el.parentElement !== shelf) shelf.appendChild(el);
  }
  window.dispatchEvent(new Event('resize'));
}
window.addEventListener('tek:lesson-rendered', attachModels);
attachModels();

// ---- 2. labs: read first, then practise, then move on ----
const tabTitle = (tab: string) => LABS.find((l) => l.tab === tab)?.title || tab;
LABS.forEach((lab, i) => {
  const sec = byId('sec-' + lab.tab);
  if (!sec) return;
  const read = (lab.read || []).map((id) => lessonById.get(id)).filter(Boolean);
  const next = LABS[i + 1];
  const page = lab.tab === 'bus' ? 'can' : lab.tab;
  const strip = document.createElement('section');
  strip.className = 'panel flowStrip';
  strip.dataset.pages = page;
  strip.hidden = document.body.dataset.page !== page;
  strip.innerHTML = `<div class="flowStep">${String(i + 2).padStart(2, "0")} · ${esc(lab.title)}</div>
    <div class="flowRead"><span class="lab">Read first</span>${read.map((l) => `<a href="#learn" data-lesson="${l!.id}">${esc(l!.title)}</a>`).join('')}</div>`;
  byId('ctrlCard')!.before(strip);
  const foot = document.createElement('div');
  foot.className = 'flowNext';
  foot.innerHTML = next
    ? `<span class="muted">Finished this lab?</span><a href="#${next.tab}" class="flowGo">Next: ${esc(tabTitle(next.tab))} ▸</a>`
    : `<span class="muted">This is the last step. Go back to any lab or lesson to practise a weak spot.</span><a href="#learn" class="flowGo">Back to the course ▸</a>`;
  sec.appendChild(foot);
});

// any "#learn" link that names a lesson opens that lesson
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a[data-lesson]') as HTMLElement | null;
  if (!a || a.closest('#sec-circuits')) return; // the Circuits page already handles its own links
  window.dispatchEvent(new CustomEvent('tek:lesson', { detail: a.dataset.lesson }));
});
