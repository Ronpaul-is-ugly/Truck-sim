// Public API of the simulation engine. No DOM, no wall clock, no unseeded randomness.
export { SimEngine, type EngineOptions } from './engine';
export type { System, SimContext } from './system';
export type { TruckState, KeyPos, InitialState, Conditions, DriverInputs, AirBrakeState, Wheel } from './state';
export { WHEEL_IDS, DEFAULT_CONDITIONS } from './state';
export { AIR_SPEC, AIR_PARTS, AIR_CHECKS, governorCutOut, canReleasePark, type AirCheck, type ChamberSpec } from './physics/airbrakes';
export {
  ENGINE_SPEC, ENGINE_CHECKS, displacementL, cylinderPressure, cycleForCylinder, cylinderAngle, strokeAt, valveLift, pistonFromTdcMm, airTempC,
  type EngineCheck, type EngineMechState, type CylinderMech, type Stroke, type Smoke, type CycleInputs,
} from './physics/enginemech';
export { ENGINE_FAULTS, ENGINE_COMPONENTS, ENGINE_QUIZ, type EngineFault, type EngineComponent, type QuizItem } from './data/engine';
export { AIR_FAULTS, AIR_TESTS, type AirFault, type AirTest } from './data/airbrakes';
export { DRIVETRAIN_SPEC, DRIVETRAIN_PARTS, DRIVETRAIN_CHECKS, mphAtOss, type DrivetrainCheck, type DrivetrainState, type VibrationPeak } from './physics/drivetrain';
export { CHASSIS_SPEC, CHASSIS_PARTS, CHASSIS_CHECKS, type ChassisCheck, type ChassisState, type Corner, type HcvMode } from './physics/chassis';
export { CHASSIS_FAULTS, CHASSIS_COMPONENTS, type ChassisFault } from './data/chassis';
export { DRIVETRAIN_FAULTS, DRIVETRAIN_COMPONENTS, type DrivetrainFault, type DrivetrainComponent } from './data/drivetrain';
export { GEARS, AXLE, REVMI } from './physics/powertrain';
export type { FaultSpec, FaultKind, Fault, Intermittent } from './faults';
export { PRESETS, harnessFaultSpecs, type HarnessFault, type Preset } from './presets';
export type { Action, ActionResult, LogEntry } from './actions';
export { loadScenario, type Scenario, type ScenarioAnswer } from './scenario';
export { replay, type ReplayResult } from './replay';
export { scoreDiagnosis, scoreLog, type Diagnosis, type Score } from './scoring';
export type { MeterRequest, MeterReading, ClampRequest } from './tools/multimeter';
export type { ScanCode, LiveRow } from './tools/scantool';
export type { Dtc } from './modules/dtc';
export type { InputReading } from './modules/inputs';
export type { RouteSpec } from './electrical/harness';
export { TYPE_OF, WIRES, SUPPLY_GROUP, circuitType, defaultRoute, ROUTE_3D } from './electrical/harness';
export * as catalog from './data/catalog';
export * as mechanical from './data/mechanical';
export * as j1939 from './j1939/frames';
export { buildBits } from './j1939/bits';
export { ACC_SPEC, baselineNm, type AccessoryState } from './physics/accessories';
export { POWER_SPEC, ELECTRICAL_CHECKS, crankVolts, type ElectricalCheck, type PowerState } from './physics/charging';
export {
  SYSTEMS, SYSTEM_NAME, TRUCK_FAULTS, truckCodes, truckStatus, truckLinks, silentModules, systemOfCode, applyTruckFault, scoreTruckJob,
  type SystemId, type SystemStatus, type Link, type TruckCode, type TruckFault, type TruckScore, type Level,
} from './diagnosis';
export {
  PROOF, JOB_LEVELS, HINT_COST, CHECK_GROUPS, makeJob, levelPool, jobSteps, nextHint, debrief, stepLabel, stepSystem,
  type JobPlan, type JobLevel, type JobStep, type Hint, type Debrief, type StepRef,
} from './coach';
export {
  COMPRESSION_SPEC, compressionTest, crankingSpeed, crankFactor, judgeCompression, relativeCompression,
  type CompressionReading, type CrankInfo, type CompressionVerdict, type RelativeCompression,
} from './physics/compression';
export {
  TRUCK_POINTS, TRUCK_CLAMPS, truckMeasure, canCrank,
  type TruckPoint, type TruckClamp, type TruckMeterMode, type TruckMeterOpts, type TruckReading,
} from './physics/truckmeter';
export {
  EgrModel, EGR_VALVES, EGR_SPEC, EGR_FAULTS, EGR_STATIONS, EGR_DUTIES, egrDutyIn,
  type EgrValveType, type EgrFault, type EgrState, type EgrIn, type EgrDuty, type EgrStationId,
} from './physics/egr';
export * as circuits from './circuits';
