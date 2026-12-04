// Course catalog: areas in teaching order and every lesson, plus small lookup helpers for the Learn page and tests.
import type { Area, AreaId, Lesson, LessonExtra } from './types';
import { FOUNDATIONS } from './foundations';
import { FOUNDATIONS_B } from './foundations-b';
import { ENGINE_A } from './engine-a';
import { ENGINE_B } from './engine-b';
import { ENGINE_C } from './engine-c';
import { BRAKES } from './brakes';
import { BRAKES_B } from './brakes-b';
import { ELECTRICAL } from './electrical';
import { CIRCUITS_A } from './circuits-a';
import { CIRCUITS_B } from './circuits-b';
import { ELECTRICAL_B, HVAC_B } from './electrical-b';
import { DRIVETRAIN } from './drivetrain';
import { POWERTRAIN } from './powertrain';
import { SUSPENSION } from './suspension';
import { SUSPENSION_B, BRAKES_C } from './chassis-b';
import { HVAC, PMI } from './hvac-pmi';
import { PMI_B } from './pmi-b';
import { ENGINE_D } from './fuel-mech';
import { DEEP_1A } from './deep-1a';
import { DEEP_1B } from './deep-1b';
import { DEEP_2 } from './deep-2';
import { DEEP_3 } from './deep-3';
import { DEEP_4 } from './deep-4';
import { DEEP_5 } from './deep-5';
import { DEEP_6 } from './deep-6';

export * from './types';
export { SOURCES, sourceById } from './sources';

export const AREAS: Area[] = [
  { id: 'foundations', title: 'Shop foundations', ase: 'All areas', blurb: 'Safety, tools and measurement, fasteners and the diagnostic process.', color: '#f2f2f2' },
  { id: 'engine', title: 'Diesel engines', ase: 'ASE Diesel Engines (Entry-Level) · T2', blurb: 'Construction, lubrication, cooling, air, fuel, emissions and engine electronics.', color: '#4ea4ff' },
  { id: 'electrical', title: 'Electrical / electronic systems', ase: 'ASE Electrical/Electronic Systems · T6', blurb: 'Circuits, batteries, starting, charging, lighting, instruments, networks.', color: '#ffb020' },
  { id: 'brakes', title: 'Brakes', ase: 'ASE Brakes · T4', blurb: 'Air brakes, hydraulic brakes, ABS/ATC/ESC and wheel bearings.', color: '#ff3b30' },
  { id: 'drivetrain', title: 'Powertrain', ase: 'ASE Drive Train · T3', blurb: 'Clutches, manual and automated transmissions, driveshafts and drive axles.', color: '#3fd47f' },
  { id: 'suspension', title: 'Suspension and steering', ase: 'ASE Suspension and Steering · T5', blurb: 'Steering gears and linkage, springs, air suspension, alignment, wheels, tires, frames and fifth wheels.', color: '#d4c6ff' },
  { id: 'hvac', title: 'Heating, ventilation and A/C', ase: 'ASE HVAC · T7', blurb: 'Refrigeration cycle, A/C service, heating and cab climate controls.', color: '#3fd47f' },
  { id: 'pmi', title: 'Preventive maintenance and inspection', ase: 'ASE Inspection, Maintenance & Minor Repair · T8', blurb: 'PM schedules, annual inspection, out-of-service criteria and DVIRs.', color: '#ffb020' },
];

/** Extra reading written after a lesson's first draft, keyed by lesson id (deep-*.ts). */
export const EXTRAS: Record<string, LessonExtra> = { ...DEEP_1A, ...DEEP_1B, ...DEEP_2, ...DEEP_3, ...DEEP_4, ...DEEP_5, ...DEEP_6 };

function withExtra(l: Lesson): Lesson {
  const x = EXTRAS[l.id];
  if (!x) return l;
  return {
    ...l,
    sections: [...l.sections, ...x.sections],
    terms: [...(l.terms || []), ...(x.terms || [])],
    quiz: [...l.quiz, ...(x.quiz || [])],
    sources: [...new Set([...l.sources, ...(x.sources || [])])],
  };
}

const BASE: Lesson[] = [...FOUNDATIONS, ...FOUNDATIONS_B, ...ENGINE_A, ...ENGINE_B, ...ENGINE_C, ...ENGINE_D, ...CIRCUITS_A, ...CIRCUITS_B, ...ELECTRICAL, ...ELECTRICAL_B, ...BRAKES, ...BRAKES_B, ...BRAKES_C, ...DRIVETRAIN, ...POWERTRAIN, ...SUSPENSION, ...SUSPENSION_B, ...HVAC, ...HVAC_B, ...PMI, ...PMI_B];
export const LESSONS: Lesson[] = BASE.map(withExtra);

export const lessonById = new Map(LESSONS.map((l) => [l.id, l]));
export const lessonsIn = (a: AreaId) => LESSONS.filter((l) => l.area === a);

/** Rough word count of a lesson's reading content (used for the course size readout). */
export function lessonWords(l: Lesson): number {
  const txt: string[] = [l.summary, ...l.objectives];
  l.sections.forEach((s) => txt.push(s.h, ...s.p, ...(s.list || [])));
  (l.procedures || []).forEach((p) => txt.push(p.purpose, ...p.steps.map((s) => s.text + ' ' + (s.caution || ''))));
  (l.faults || []).forEach((f) => txt.push(f.symptom, ...f.causes, ...f.checks));
  (l.terms || []).forEach((t) => txt.push(t.term, t.def));
  l.quiz.forEach((q) => txt.push(q.q, ...q.choices, q.why));
  (l.specs || []).forEach((s) => txt.push(s.item, s.value, s.note || ''));
  return txt.join(' ').split(/\s+/).filter(Boolean).length;
}
