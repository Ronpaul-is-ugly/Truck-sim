// Integrity checks for the course data: unique ids, valid quiz answers, known sources, and minimum depth per lesson.
import { describe, expect, it } from 'vitest';
import { AREAS, LESSONS, SOURCES, EXTRAS, sourceById, lessonWords } from '../src/curriculum';
import { FIGURES } from '../src/curriculum/figures';

describe('curriculum data', () => {
  it('has unique lesson, source and procedure ids', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length);
    const procs = LESSONS.flatMap((l) => (l.procedures || []).map((p) => p.id));
    expect(new Set(procs).size).toBe(procs.length);
  });

  it('puts every lesson in a known area', () => {
    const areas = new Set(AREAS.map((a) => a.id));
    LESSONS.forEach((l) => expect(areas.has(l.area), l.id).toBe(true));
  });

  it('cites only sources that exist', () => {
    LESSONS.forEach((l) => {
      expect(l.sources.length, l.id).toBeGreaterThan(0);
      l.sources.forEach((s) => expect(sourceById.has(s), `${l.id} → ${s}`).toBe(true));
    });
  });

  it('has well-formed quizzes', () => {
    LESSONS.forEach((l) => {
      expect(l.quiz.length, l.id).toBeGreaterThanOrEqual(4);
      l.quiz.forEach((q, i) => {
        const tag = `${l.id} Q${i + 1}`;
        expect(q.choices.length, tag).toBeGreaterThanOrEqual(3);
        expect(q.answer, tag).toBeGreaterThanOrEqual(0);
        expect(q.answer, tag).toBeLessThan(q.choices.length);
        expect(new Set(q.choices).size, tag).toBe(q.choices.length);
        expect(q.why.length, tag).toBeGreaterThan(10);
      });
    });
  });

  it('gives each lesson real depth', () => {
    LESSONS.forEach((l) => {
      expect(l.objectives.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.sections.length, l.id).toBeGreaterThanOrEqual(2);
      expect(lessonWords(l), l.id).toBeGreaterThan(600);
    });
  });

  it('links only to simulator pages that exist', () => {
    const pages = ['#learn', '#circuits', '#engine', '#air', '#drive', '#meter', '#bus', '#can', '#scan', '#faults', '#codes', '#reference', '#tools'];
    LESSONS.forEach((l) => (l.sim || []).forEach((s) => expect(pages, l.id).toContain(s.href)));
  });
  it('references only diagrams that exist', () => {
    LESSONS.forEach((l) => l.sections.forEach((s) => { if (s.fig) expect(Object.keys(FIGURES), l.id).toContain(s.fig); }));
    Object.values(FIGURES).forEach((f) => expect(f.svg.startsWith('<svg')).toBe(true));
  });
  it('adds extra reading only to lessons that exist', () => {
    const ids = new Set(LESSONS.map((l) => l.id));
    Object.keys(EXTRAS).forEach((id) => expect(ids.has(id), id).toBe(true));
    Object.values(EXTRAS).forEach((x) => x.sections.forEach((s) => expect(s.p.length + (s.list || []).length).toBeGreaterThan(0)));
  });
});
