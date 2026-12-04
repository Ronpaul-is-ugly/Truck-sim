// Bibliography. Every lesson lists the sources its facts come from by id. Only public documents are cited.
// Commercial textbooks (CDX, Bennett, Jones & Bartlett, etc.) were used only as a scope benchmark, never as a source of text.
import type { Source } from './types';

export const SOURCES: Source[] = [
  // Task lists and certification specifications
  { id: 'ase-el-truck', title: 'ASE Entry-Level Certification Test Specifications: Medium/Heavy Truck Series (effective 07/01/2024)', publisher: 'ASE Education Foundation', url: 'https://www.aseeducationfoundation.org/wp-content/uploads/Truck_Test_Specs.pdf', note: 'Content areas and question counts used to organize this course.' },
  { id: 'ase-t', title: 'ASE Medium-Heavy Truck Certification Tests (T1–T8) and study guides', publisher: 'National Institute for Automotive Service Excellence', url: 'https://www.ase.com/tests/t1-t8/' },
  { id: 'ase-mht', title: 'Medium/Heavy Truck Accreditation Program Standards and task list', publisher: 'ASE Education Foundation', url: 'https://www.aseeducationfoundation.org/' },

  // Federal regulations
  { id: 'cfr-393', title: '49 CFR Part 393: Parts and Accessories Necessary for Safe Operation', publisher: 'FMCSA / U.S. DOT', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-393' },
  { id: 'cfr-396', title: '49 CFR Part 396: Inspection, Repair, and Maintenance (incl. Appendix A, Minimum Periodic Inspection Standards)', publisher: 'FMCSA / U.S. DOT', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-396' },
  { id: 'fmvss-121', title: 'FMVSS No. 121, Air Brake Systems (49 CFR 571.121)', publisher: 'NHTSA / U.S. DOT', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.121' },
  { id: 'fmvss-136', title: 'FMVSS No. 136, Electronic stability control systems for heavy vehicles (49 CFR 571.136)', publisher: 'NHTSA', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.136' },
  { id: 'fmvss-105', title: 'FMVSS No. 105, Hydraulic and electric brake systems (49 CFR 571.105)', publisher: 'NHTSA / U.S. DOT', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.105' },
  { id: 'cfr-399', title: '49 CFR Part 399 Subpart L: Step, Handhold, and Deck Requirements for Commercial Motor Vehicles', publisher: 'FMCSA / U.S. DOT', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-399' },
  { id: 'fmcsa-csa', title: 'Compliance, Safety, Accountability (CSA) program and the Safety Measurement System BASICs', publisher: 'FMCSA / U.S. DOT', url: 'https://csa.fmcsa.dot.gov/' },
  { id: 'cvsa-oos', title: 'North American Standard Out-of-Service Criteria', publisher: 'Commercial Vehicle Safety Alliance', url: 'https://www.cvsa.org/inspections/out-of-service-criteria/' },
  { id: 'osha-1910', title: '29 CFR 1910: Occupational Safety and Health Standards (incl. 1910.147 lockout/tagout, 1910.1200 hazard communication, 1910.134 respirators, 1910.95 noise)', publisher: 'OSHA / U.S. DOL', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910' },
  { id: 'nfpa-70e', title: 'NFPA 70E, Standard for Electrical Safety in the Workplace', publisher: 'National Fire Protection Association', url: 'https://www.nfpa.org/codes-and-standards/nfpa-70e-standard-development/70e' },
  { id: 'ali-lift', title: 'ANSI/ALI ALOIM, Automotive Lifts: Safety Requirements for Operation, Inspection and Maintenance', publisher: 'Automotive Lift Institute', url: 'https://www.autolift.org' },
  { id: 'epa-279', title: '40 CFR Part 279, Standards for the Management of Used Oil', publisher: 'U.S. EPA', url: 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-I/part-279' },
  { id: 'epa-rcra', title: '40 CFR Parts 260–273: hazardous waste generator and universal waste rules (RCRA)', publisher: 'U.S. EPA', url: 'https://www.epa.gov/hwgenerators' },
  { id: 'epa-1036', title: '40 CFR Part 1036: Control of Emissions from New and In-Use Heavy-Duty Highway Engines', publisher: 'U.S. EPA', url: 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-U/part-1036' },
  { id: 'epa-1039', title: '40 CFR Part 1039: Control of Emissions from New and In-Use Nonroad Compression-Ignition Engines (Tier 4)', publisher: 'U.S. EPA', url: 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-U/part-1039' },
  { id: 'epa-tamper', title: 'EPA Tampering Policy: enforcement of Clean Air Act prohibitions on removing or defeating emission controls', publisher: 'U.S. EPA', url: 'https://www.epa.gov/enforcement/epa-tampering-policy' },
  { id: 'epa-86', title: '40 CFR Part 86: heavy-duty engine standards (2007/2010 rule) and heavy-duty OBD (86.010-18)', publisher: 'U.S. EPA', url: 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-86' },
  { id: 'epa-2027', title: 'Final Rule: Control of Air Pollution from New Motor Vehicles: Heavy-Duty Engine and Vehicle Standards (Dec 2022)', publisher: 'U.S. EPA', url: 'https://www.epa.gov/regulations-emissions-vehicles-and-engines/final-rule-and-related-materials-control-air-pollution' },
  { id: 'epa-ulsd', title: '40 CFR Part 1090 (formerly 80.510): 15 ppm sulfur standard for highway diesel fuel', publisher: 'U.S. EPA', url: 'https://www.epa.gov/diesel-fuel-standards' },
  { id: 'epa-608', title: 'Clean Air Act Section 609 (mobile A/C) and Section 608 refrigerant rules', publisher: 'U.S. EPA', url: 'https://www.epa.gov/mvac' },

  // Industry standards and practice
  { id: 'sae-j1939', title: 'SAE J1939 family (J1939-71 application layer parameters, J1939-73 diagnostics/DM1, J1939-21 data link)', publisher: 'SAE International', url: 'https://www.sae.org/standards/development/j1939-digital-annex' },
  { id: 'sae-j1708', title: 'SAE J1708 / J1587 serial data link (legacy)', publisher: 'SAE International' },
  { id: 'tmc-rp', title: 'Recommended Practices Manual (incl. RP 1210 vehicle communication adapter API)', publisher: 'ATA Technology & Maintenance Council', url: 'https://tmc.trucking.org/' },
  { id: 'api-1509', title: 'API 1509 Engine Oil Licensing; API service categories CK-4 and FA-4 (Dec 2016)', publisher: 'American Petroleum Institute', url: 'https://www.api.org/products-and-services/engine-oil' },
  { id: 'astm-d975', title: 'ASTM D975 Standard Specification for Diesel Fuel; ASTM D7467 (B6–B20); ASTM D6751 (B100)', publisher: 'ASTM International', url: 'https://www.astm.org/d0975-23.html' },
  { id: 'iso-22241', title: 'ISO 22241: Diesel engines, NOx reduction agent AUS 32 (DEF)', publisher: 'ISO', url: 'https://www.iso.org/standard/71558.html' },
  { id: 'astm-coolant', title: 'ASTM D6210 (fully formulated HD coolant) and ASTM D4985 (low-silicate coolant requiring SCA)', publisher: 'ASTM International' },

  { id: 'sae-j1128', title: 'SAE J1128, Low Voltage Primary Cable (GPT, GXL, TXL, SXL and related types)', publisher: 'SAE International', url: 'https://www.sae.org/standards/content/j1128/' },
  { id: 'sae-j553', title: 'SAE J553, Circuit Breakers (Type I automatic reset, Type II modified reset, Type III manual reset)', publisher: 'SAE International', url: 'https://www.sae.org/standards/content/j553/' },
  { id: 'iso-8820', title: 'ISO 8820, Road vehicles: Fuse-links (blade, bolt-in and other types)', publisher: 'ISO', url: 'https://www.iso.org/standard/79066.html' },
  { id: 'din-72552', title: 'DIN 72552, Terminal markings for motor vehicles (15, 30, 31, 50, 85, 86, 87 and others)', publisher: 'DIN' },

  // Public OEM / government technical references
  { id: 'openstax-up2', title: 'University Physics Volume 2, Chapters 9–10 (current and resistance; direct-current circuits) and Chapter 8 (capacitance)', publisher: 'OpenStax, Rice University (CC BY 4.0)', url: 'https://openstax.org/details/books/university-physics-volume-2' },
  { id: 'doe-fund', title: 'DOE Fundamentals Handbook: Mechanical Science (DOE-HDBK-1018/1-93), Module 1: Diesel Engine Fundamentals', publisher: 'U.S. Department of Energy', url: 'https://www.standards.doe.gov/standards-documents/1000/1018-bhdbk-1993-v1' },
  { id: 'dieselnet', title: 'DieselNet Technology Guide (engine design, emissions, aftertreatment)', publisher: 'DieselNet / Ecopoint Inc.', url: 'https://dieselnet.com/tech/' },
  { id: 'bosch-ve', title: 'Diesel Distributor Fuel-Injection Pumps VE (Technical Instruction, 4th ed., 1999)', publisher: 'Robert Bosch GmbH', note: 'Used for VE pump operation and the injection system comparison table; text paraphrased, figures redrawn as original schematics.' },
  { id: 'oem-pub', title: 'Publicly posted OEM service literature, owner and operator manuals and technical bulletins (Cummins, Detroit, PACCAR, Volvo/Mack, Navistar, Caterpillar, Bendix, Meritor, Eaton, Allison)', publisher: 'Various OEMs', note: 'General practice only; always use the service information for the exact engine and model.' },
  { id: 'nhtsa-cdl', title: 'CDL Manual model (Section 5 Air Brakes) / AAMVA model Commercial Driver License manual', publisher: 'AAMVA / FMCSA', url: 'https://www.aamva.org/' },
];

export const sourceById = new Map(SOURCES.map((s) => [s.id, s]));
