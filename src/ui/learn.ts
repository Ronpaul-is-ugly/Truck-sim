// Course page (#learn): the textbook side of the simulator. All content is data in src/curriculum; this file only
// renders it. Lesson tabs: reading, specs, procedures, troubleshooting, terms, quiz and sources. Quiz scores and
// the last lesson opened are kept in localStorage (per browser only).
import './learn.css';
import { AREAS, LESSONS, lessonById, lessonsIn, lessonWords, sourceById, type AreaId, type Lesson } from '../curriculum';
import { FIGURES } from '../curriculum/figures';
import { LESSON_MODELS, LAB_FOR_AREA, LABS } from '../curriculum/flow';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KEY = 'tek.learn.v1';

interface Saved { area: AreaId; lesson: string; best: Record<string, number> }
function load(): Saved {
  const d: Saved = { area: 'foundations', lesson: LESSONS[0].id, best: {} };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && lessonById.has(s.lesson)) return { ...d, ...s, best: s.best || {} };
  } catch { /* storage unavailable */ }
  return d;
}
const st = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* ignore */ } };

type Tab = 'read' | 'specs' | 'proc' | 'trouble' | 'terms' | 'quiz' | 'sources';
let tab: Tab = 'read';
let query = '';
let answers: (number | null)[] = [];

const root = document.getElementById('sec-learn')!;
const totalWords = LESSONS.reduce((n, l) => n + lessonWords(l), 0);
const totalQs = LESSONS.reduce((n, l) => n + l.quiz.length, 0);

root.innerHTML = `<section class="panel" style="--c:var(--k-14)">
  <div class="lnTop">
    <div class="lnStats"><span><b>${LESSONS.length}</b>lessons</span><span><b>${totalWords.toLocaleString()}</b>words</span><span><b>${totalQs}</b>quiz questions</span><span><b id="lnDone">0</b>passed</span></div>
    <input class="lnSearch" id="lnSearch" type="search" placeholder="Search the course: e.g. liner protrusion, FMI 4, DEF" aria-label="Search the course">
  </div>
  <div class="lnAreas" id="lnAreas"></div>
  <div class="lnGrid"><div class="lnList" id="lnList"></div><div class="lnBody" id="lnBody"></div></div>
</section>`;

const $ = (id: string) => document.getElementById(id)!;

function renderAreas() {
  $('lnAreas').innerHTML = AREAS.map((a) => {
    const n = lessonsIn(a.id).length;
    return `<button data-a="${a.id}" style="--ac:${a.color}" class="${a.id === st.area && !query ? 'on' : ''} ${n ? '' : 'soon'}"><b>${esc(a.title)}</b><span>${esc(a.ase)} · ${n ? n + ' lessons' : 'in progress'}</span></button>`;
  }).join('');
  const passed = LESSONS.filter((l) => (st.best[l.id] || 0) >= 0.8).length;
  $('lnDone').textContent = String(passed);
}

function renderList() {
  const ls = lessonsIn(st.area);
  $('lnList').innerHTML = ls.length
    ? ls.map((l, i) => {
      const b = st.best[l.id];
      return `<button data-l="${l.id}" class="${l.id === st.lesson ? 'on' : ''}"><b>${i + 1} · ${esc(l.title)}</b><small>${esc(l.task.split('·').slice(-1)[0].trim())}${b !== undefined ? ` · <span class="${b >= 0.8 ? 'done' : ''}">quiz ${Math.round(b * 100)}%</span>` : ''}</small></button>`;
    }).join('')
    : '';
}

function tabsFor(l: Lesson): [Tab, string][] {
  const t: [Tab, string][] = [['read', 'Reading']];
  if (l.specs?.length) t.push(['specs', 'Specs']);
  if (l.procedures?.length) t.push(['proc', 'Procedures']);
  if (l.faults?.length) t.push(['trouble', 'Troubleshooting']);
  if (l.terms?.length) t.push(['terms', 'Terms']);
  t.push(['quiz', `Quiz (${l.quiz.length})`], ['sources', 'Sources']);
  return t;
}

function modelsHTML(l: Lesson): string {
  const ms = LESSON_MODELS.filter((m) => m.lesson === l.id);
  if (!ms.length) return '';
  return `<div class="lnModels">${ms.map((m) => `<div class="lnModel"><div class="lnModelTag">Interactive model</div><div data-model="${m.el}"></div></div>`).join('')}</div>`;
}

/** Concept models sit inside the lesson body; put them back on the shelf before the body is rebuilt. */
function rescueModels() {
  const shelf = document.getElementById('lnShelf');
  if (shelf) document.querySelectorAll('#lnBody .lnModelPanel').forEach((el) => shelf.appendChild(el));
}

function labLink(area: AreaId): string {
  const tab = LAB_FOR_AREA[area];
  const lab = LABS.find((x) => x.tab === tab);
  return lab ? `<div class="lnLab"><span class="muted">After these lessons, practise on the truck:</span><a href="#${lab.tab}">${esc(lab.title)} ▸</a></div>` : '';
}

function bodyHTML(l: Lesson): string {
  switch (tab) {
    case 'read':
      return `<div class="lnSec"><h4>You will be able to</h4><ul class="lnObj">${l.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
        ${modelsHTML(l)}
        ${l.sections.map((s) => `<h5>${esc(s.h)}</h5>${s.p.map((p) => `<p>${esc(p)}</p>`).join('')}${s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${s.fig && FIGURES[s.fig] ? `<figure class="lnFig">${FIGURES[s.fig].svg}<figcaption>${esc(FIGURES[s.fig].caption)}</figcaption></figure>` : ''}`).join('')}
        ${l.sim?.length ? `<h4>Practise in the simulator</h4><div class="lnSims">${l.sim.map((s) => `<a href="${esc(s.href)}">${esc(s.label)} ▸</a>`).join('')}</div>` : ''}</div>`;
    case 'specs':
      return `<p class="muted small">Typical values for teaching. Always work to the OEM specification for the exact engine or component.</p><table class="syFacts">${(l.specs || []).map((s) => `<tr><th>${esc(s.item)}</th><td>${esc(s.value)}${s.note ? `<div class="muted small" style="font-family:inherit">${esc(s.note)}</div>` : ''}</td></tr>`).join('')}</table>`;
    case 'proc':
      return (l.procedures || []).map((p) => `<div class="lnProc"><h5 style="margin-top:0">${esc(p.title)}</h5><div class="muted">${esc(p.purpose)}</div>
        ${p.tools?.length ? `<div class="small" style="margin-top:6px"><span class="lnTask">Tools</span> ${esc(p.tools.join(' · '))}</div>` : ''}
        <ol>${p.steps.map((s) => `<li>${esc(s.text)}${s.caution ? `<span class="lnCaution">${esc(s.caution)}</span>` : ''}</li>`).join('')}</ol></div>`).join('');
    case 'trouble':
      return (l.faults || []).map((f) => `<div class="lnFault"><b>${esc(f.symptom)}</b>
        <span class="k">Possible causes</span><ul>${f.causes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <span class="k">Check first</span><ul>${f.checks.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        ${f.codes?.length ? `<span class="k">Related codes</span>${esc(f.codes.join(' · '))}` : ''}</div>`).join('');
    case 'terms':
      return `<dl class="lnTerms">${(l.terms || []).map((t) => `<dt>${esc(t.term)}</dt><dd>${esc(t.def)}</dd>`).join('')}</dl>`;
    case 'quiz': {
      const n = answers.filter((a) => a !== null).length;
      const right = answers.filter((a, i) => a === l.quiz[i].answer).length;
      return `<div class="lnScore">${n}/${l.quiz.length} answered · ${right} correct${st.best[l.id] !== undefined ? ` · best ${Math.round(st.best[l.id] * 100)}%` : ''} · 80% to pass</div>
        ${l.quiz.map((q, i) => {
          const a = answers[i];
          return `<div class="lnQ"><div class="qq">${i + 1}. ${esc(q.q)}</div>${q.choices.map((c, j) => `<button data-q="${i}" data-c="${j}" ${a !== null ? 'disabled' : ''} class="${a === null ? '' : j === q.answer ? 'right' : j === a ? 'wrong' : ''}">${String.fromCharCode(65 + j)}. ${esc(c)}</button>`).join('')}
            ${a !== null ? `<div class="why">${a === q.answer ? 'Correct. ' : 'Not quite. '}${esc(q.why)}</div>` : ''}</div>`;
        }).join('')}
        <div class="bar"><button id="lnRetry">Start the quiz again</button></div>`;
    }
    case 'sources':
      return `<p class="muted small">This lesson is original writing based on these public sources. Regulations change: check the current eCFR text before relying on a number.</p><ol class="lnSrc">${l.sources.map((id) => {
        const s = sourceById.get(id);
        return s ? `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}, ${esc(s.publisher)}${s.note ? `. <span class="muted">${esc(s.note)}</span>` : ''}</li>` : '';
      }).join('')}</ol>`;
  }
}

function renderBody() {
  rescueModels();
  const body = $('lnBody');
  if (query) { renderSearch(); return; }
  const ls = lessonsIn(st.area);
  if (!ls.length) {
    const a = AREAS.find((x) => x.id === st.area)!;
    body.innerHTML = `<h3>${esc(a.title)}</h3><p class="lnLead">${esc(a.blurb)}</p><div class="lnSoon">Lessons for this area are being written and will appear here. The simulator pages for this system already work: try the Air brakes, Multimeter and CAN network pages.</div>`;
    return;
  }
  if (!ls.some((l) => l.id === st.lesson)) st.lesson = ls[0].id;
  const l = lessonById.get(st.lesson)!;
  if (!tabsFor(l).some(([t]) => t === tab)) tab = 'read';
  if (answers.length !== l.quiz.length) answers = l.quiz.map(() => null);
  const i = ls.indexOf(l);
  body.innerHTML = `${labLink(l.area)}<div class="lnTask">${esc(l.task)}</div><h3>${esc(l.title)}</h3><p class="lnLead">${esc(l.summary)}</p>
    <div class="lnTabs">${tabsFor(l).map(([t, n]) => `<button data-t="${t}" class="${t === tab ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div id="lnTabBody">${bodyHTML(l)}</div>
    <div class="bar" style="margin-top:16px">${i > 0 ? '<button data-step="-1">◂ Previous lesson</button>' : ''}${i < ls.length - 1 ? '<button data-step="1" class="dark">Next lesson ▸</button>' : ''}</div>`;
  window.dispatchEvent(new Event('tek:lesson-rendered'));
}

function searchText(l: Lesson): string {
  return [l.title, l.summary, ...l.sections.flatMap((s) => [s.h, ...s.p]), ...(l.terms || []).flatMap((t) => [t.term, t.def]), ...(l.faults || []).flatMap((f) => [f.symptom, ...(f.codes || [])]), ...(l.specs || []).map((s) => s.item + ' ' + s.value)].join(' \n ');
}
const INDEX = LESSONS.map((l) => ({ l, t: searchText(l).toLowerCase() }));

function renderSearch() {
  rescueModels();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = INDEX.filter((x) => words.every((w) => x.t.includes(w))).map((x) => {
    const pos = x.t.indexOf(words[0]);
    const raw = searchText(x.l);
    const snip = raw.slice(Math.max(0, pos - 80), pos + 160).replace(/\s+/g, ' ');
    return { l: x.l, snip };
  });
  $('lnBody').innerHTML = `<h3>Search: ${esc(query)}</h3><p class="muted">${hits.length} lesson${hits.length === 1 ? '' : 's'} found.</p>
    <div class="lnHits">${hits.map((h) => `<button data-l="${h.l.id}" data-area="${h.l.area}"><b>${esc(h.l.title)}</b><small>${esc(AREAS.find((a) => a.id === h.l.area)!.title)} · …${esc(h.snip)}…</small></button>`).join('')}</div>`;
}

function openLesson(id: string, area?: AreaId) {
  if (area) st.area = area;
  st.lesson = id; tab = 'read'; answers = []; query = '';
  ($('lnSearch') as HTMLInputElement).value = '';
  save(); renderAll();
  root.scrollIntoView({ block: 'start' });
}

function renderAll() { renderAreas(); renderList(); renderBody(); }

$('lnAreas').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-a]') as HTMLElement | null;
  if (!b) return;
  st.area = b.dataset.a as AreaId; query = ''; ($('lnSearch') as HTMLInputElement).value = '';
  const ls = lessonsIn(st.area); if (ls.length) st.lesson = ls[0].id;
  tab = 'read'; answers = []; save(); renderAll();
});
$('lnList').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button[data-l]') as HTMLElement | null;
  if (b) openLesson(b.dataset.l!);
});
$('lnSearch').addEventListener('input', (e) => {
  query = (e.target as HTMLInputElement).value.trim();
  renderAreas(); renderBody();
});
$('lnBody').addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const hit = t.closest('.lnHits button[data-l]') as HTMLElement | null;
  if (hit) { openLesson(hit.dataset.l!, hit.dataset.area as AreaId); return; }
  const tb = t.closest('button[data-t]') as HTMLElement | null;
  if (tb) { tab = tb.dataset.t as Tab; renderBody(); return; }
  const step = t.closest('button[data-step]') as HTMLElement | null;
  if (step) { const ls = lessonsIn(st.area); openLesson(ls[ls.findIndex((l) => l.id === st.lesson) + +step.dataset.step!].id); return; }
  if (t.id === 'lnRetry') { answers = answers.map(() => null); renderBody(); return; }
  const qb = t.closest('button[data-q]') as HTMLElement | null;
  if (qb) {
    const l = lessonById.get(st.lesson)!;
    answers[+qb.dataset.q!] = +qb.dataset.c!;
    if (answers.every((a) => a !== null)) {
      const score = answers.filter((a, i) => a === l.quiz[i].answer).length / l.quiz.length;
      st.best[l.id] = Math.max(st.best[l.id] || 0, score); save(); renderAreas(); renderList();
    }
    const y = window.scrollY; renderBody(); window.scrollTo({ top: y });
  }
});

renderAll();

// Other pages link straight to a lesson (the Circuits page's "Read the lesson" links).
window.addEventListener('tek:lesson', (e) => {
  const l = lessonById.get((e as CustomEvent).detail);
  if (l) openLesson(l.id, l.area);
});
