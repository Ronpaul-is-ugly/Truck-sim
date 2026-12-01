// Curriculum data model. Everything a learner reads on the Learn page is plain data in this folder, so the sims,
// the quiz engine and tests can all use it. Content is original writing based on public sources (see sources.ts):
// federal regulations, ASE test specifications, SAE/TMC practice and published OEM service literature.
// Numbers marked "typical" are teaching values; a technician always works to the OEM spec for the engine in front of them.

/** Course areas follow the ASE Medium/Heavy Truck test series (T2–T8) plus a shop foundations area. */
export type AreaId = 'foundations' | 'engine' | 'drivetrain' | 'brakes' | 'suspension' | 'electrical' | 'hvac' | 'pmi';

export interface Area {
  id: AreaId;
  title: string;
  /** ASE certification test this area prepares for, e.g. "T2 Diesel Engines". */
  ase: string;
  blurb: string;
  color: string;
}

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url?: string;
  note?: string;
}

export interface Section {
  h: string;
  p: string[];
  /** Optional diagram id from figures.ts, drawn after the paragraphs. */
  fig?: string;
  /** Optional bullet list shown after the paragraphs. */
  list?: string[];
}

export interface Spec {
  item: string;
  value: string;
  note?: string;
}

export interface Step {
  text: string;
  /** Safety warning or a mistake to avoid at this step. */
  caution?: string;
}

export interface Procedure {
  id: string;
  title: string;
  purpose: string;
  tools?: string[];
  steps: Step[];
}

/** Symptom-based troubleshooting row: what the driver or tech sees, what can cause it, what to check first. */
export interface Fault {
  symptom: string;
  causes: string[];
  checks: string[];
  /** J1939 SPN/FMI or other codes that commonly go with it. */
  codes?: string[];
}

export interface Term {
  term: string;
  def: string;
}

export interface Question {
  q: string;
  choices: string[];
  /** Index into choices. */
  answer: number;
  /** Why the answer is right (shown after answering). */
  why: string;
}

export interface Lesson {
  id: string;
  area: AreaId;
  /** ASE content area this lesson maps to, e.g. "T2 · B. Cylinder Head and Valve Train". */
  task: string;
  title: string;
  summary: string;
  objectives: string[];
  sections: Section[];
  specs?: Spec[];
  procedures?: Procedure[];
  faults?: Fault[];
  terms?: Term[];
  quiz: Question[];
  /** Ids from sources.ts. */
  sources: string[];
  /** Links into the simulator pages that practise this lesson. */
  sim?: { label: string; href: string }[];
}

/** Extra reading added to an existing lesson after it was first written (see deep-*.ts). Merged in index.ts. */
export interface LessonExtra {
  sections: Section[];
  terms?: Term[];
  quiz?: Question[];
  sources?: string[];
}
