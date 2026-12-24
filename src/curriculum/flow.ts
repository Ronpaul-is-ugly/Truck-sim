// The learning path: which lab follows which course unit, and which concept models live inside lessons.
//
// Rule of thumb used to split things:
//   Lessons (Course page) hold the concept models: animations and 2D workbenches that explain ONE idea
//   (how the four strokes work, Ohm's law, how CAN works, how gears multiply torque). They sit next to the
//   reading that explains the same idea, so the idea is only taught in one place.
//   Labs (system pages) hold the equipment: 3D models, live data from the running truck, hands-on checks,
//   mystery faults and specs. Labs are for practice, not for reading.
//   Whole truck is the final step: every system together, diagnosed with the real tools.
import type { AreaId } from './types';

export interface LessonModel {
  /** id of the panel on the lab page that is moved into the lesson */
  el: string;
  /** lesson that shows it */
  lesson: string;
  /** short label shown above the model inside the lesson */
  title: string;
}

export const LESSON_MODELS: LessonModel[] = [
  { el: 'eg-physics', lesson: 'eng-principles', title: 'How an engine works · the basic physics' },
  { el: 'egCyclePanel', lesson: 'eng-principles', title: 'Four-stroke cycle · compression ignition' },
  { el: 'eg-systems', lesson: 'eng-principles', title: 'Diesel engine systems at a glance' },
  { el: 'egTimingPanel', lesson: 'eng-head', title: 'Companion cylinders and camshaft timing' },
  { el: 'ck-laws', lesson: 'elec-ohm', title: "Ohm's law, Watt's law and the circuit rules" },
  { el: 'ck-ohm', lesson: 'elec-ohm', title: 'Ohm\'s law workbench · E, I, R and P' },
  { el: 'canCard', lesson: 'elec-network', title: 'Understanding CAN' },
  { el: 'dtFlowPanel', lesson: 'pt-gearing', title: 'Follow the power · gears and torque' },
  { el: 'chSteerPanel', lesson: 'ss-steering', title: 'Steering linkage · Ackermann and lash' },
  { el: 'chHcvPanel', lesson: 'ss-suspension', title: 'Leveling valve · holding ride height' },
  { el: 'chAlignPanel', lesson: 'ss-alignment', title: 'Caster, camber and toe' },
];

export interface Lab {
  /** simulator tab id */
  tab: string;
  title: string;
  /** course areas whose lessons come before this lab */
  areas: AreaId[];
  /** lessons to read before the lab, in order (ids). Empty = every lesson in the areas that links to this lab. */
  read?: string[];
}

/** Labs in the order a student should work through them. Whole truck is always last. */
export const LABS: Lab[] = [
  { tab: 'engine', title: 'Engine lab', areas: ['engine'], read: ['eng-principles', 'eng-head', 'eng-block', 'eng-diagnosis'] },
  { tab: 'egr', title: 'EGR lab', areas: ['engine'], read: ['eng-emissions'] },
  { tab: 'after', title: 'Aftertreatment lab', areas: ['engine'], read: ['eng-emissions'] },
  { tab: 'circuits', title: 'Circuits lab', areas: ['electrical'], read: ['elec-ohm', 'elec-circuits', 'elec-vdrop', 'elec-relays'] },
  { tab: 'bus', title: 'CAN network lab', areas: ['electrical'], read: ['elec-network', 'eng-spn'] },
  { tab: 'air', title: 'Air brakes lab', areas: ['brakes'], read: ['brk-air-supply', 'brk-valves', 'brk-parking', 'brk-troubleshoot'] },
  { tab: 'drive', title: 'Powertrain lab', areas: ['drivetrain'], read: ['pt-gearing', 'dt-clutch', 'dt-manual', 'dt-axles'] },
  { tab: 'chassis', title: 'Suspension & steering lab', areas: ['suspension'], read: ['ss-steering', 'ss-suspension', 'ss-alignment', 'ss-frame-coupling'] },
  { tab: 'truck', title: 'Whole truck diagnosis', areas: [], read: ['service-info', 'eng-electronics', 'elec-diagrams'] },
];

/** The lab that goes with a course area, for the "practice this" link at the top of a unit. */
export const LAB_FOR_AREA: Partial<Record<AreaId, string>> = { engine: 'engine', electrical: 'circuits', brakes: 'air', drivetrain: 'drive', suspension: 'chassis' };
