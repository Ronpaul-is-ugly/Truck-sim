import { describe, expect, it } from 'vitest';
import { LABS, LAB_FOR_AREA, LESSON_MODELS } from '../src/curriculum/flow';
import { lessonById } from '../src/curriculum';

describe('learning path', () => {
  it('every concept model points at a real lesson, and each model is shown in one lesson only', () => {
    for (const m of LESSON_MODELS) expect(lessonById.has(m.lesson), m.lesson).toBe(true);
    const els = LESSON_MODELS.map((m) => m.el);
    expect(new Set(els).size).toBe(els.length);
  });
  it('every lab lists real lessons to read first, and Whole truck comes last', () => {
    for (const lab of LABS) for (const id of lab.read || []) expect(lessonById.has(id), id).toBe(true);
    expect(LABS[LABS.length - 1].tab).toBe('truck');
  });
  it('each course unit with a lab points at a lab that exists', () => {
    for (const tab of Object.values(LAB_FOR_AREA)) expect(LABS.some((l) => l.tab === tab)).toBe(true);
  });
});
