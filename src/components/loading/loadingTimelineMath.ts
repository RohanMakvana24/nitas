export type LoadingStageLabel =
  | '01 · KOTECHA CHOWK & KALAVAD RD, RAJKOT'
  | '02 · OPENING NITA’S SALON ATELIER'
  | '03 · NITA’S SALON ARCHITECTURAL REVEAL';

export interface FractureShardPhysicsConfig {
  id: number;
  mass: number; // 0.6 (light shard) to 1.8 (heavy tectonic slab)
  delay: number; // 0.0 to 0.28 normalized stagger
  maxTiltAngle: number; // radians
  maxLiftY: number;
  maxRadialSlide: number;
}

/**
 * Clamps a value to the [0, 1] range.
 */
export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Physically inspired ease-out with subtle inertia overshoot for heavy concrete/map slabs.
 */
export function computeSlabInertiaCurve(progress: number, mass: number): number {
  const t = clamp01(progress);
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  // Heavier slabs accelerate more gradually (higher power curve) and settle cleanly
  const accelPower = 1.6 + Math.max(0, mass - 1) * 0.65;
  const accelerated = Math.pow(t, accelPower);
  const settled = 1 - Math.pow(1 - t, 3.2);
  return accelerated * (1 - t) + settled * t;
}

/**
 * Computes the instantaneous rotation, lift, and radial displacement of an irregular
 * map fracture shard given the master fracture progress [0..1] and its physical config.
 */
export function evaluateShardKinematics(
  masterFoldProgress: number,
  config: FractureShardPhysicsConfig
): {
  tiltAngle: number;
  liftY: number;
  radialSlide: number;
} {
  const raw = clamp01(masterFoldProgress);
  const span = Math.max(0.2, 1 - config.delay);
  const localT = clamp01((raw - config.delay) / span);
  const curved = computeSlabInertiaCurve(localT, config.mass);

  return {
    tiltAngle: curved * config.maxTiltAngle,
    liftY: curved * config.maxLiftY,
    radialSlide: curved * config.maxRadialSlide,
  };
}

/**
 * Maps normalized master timeline progress [0..1] to the active loading stage (1, 2, or 3)
 * and descriptive stage label.
 */
export function resolveStageFromProgress(progress01: number): {
  stepIndex: 1 | 2 | 3;
  stageLabel: LoadingStageLabel;
  shouldFadeToHero: boolean;
} {
  const p = clamp01(progress01);
  if (p < 0.36) {
    return {
      stepIndex: 1,
      stageLabel: '01 · KOTECHA CHOWK & KALAVAD RD, RAJKOT',
      shouldFadeToHero: false,
    };
  }
  if (p < 0.62) {
    return {
      stepIndex: 2,
      stageLabel: '02 · OPENING NITA’S SALON ATELIER',
      shouldFadeToHero: false,
    };
  }
  return {
    stepIndex: 3,
    stageLabel: '03 · NITA’S SALON ARCHITECTURAL REVEAL',
    shouldFadeToHero: p >= 0.91,
  };
}
