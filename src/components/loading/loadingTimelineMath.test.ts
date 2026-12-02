import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeSlabInertiaCurve,
  evaluateShardKinematics,
  resolveStageFromProgress,
} from './loadingTimelineMath';

test('clamp01 bounds values to [0, 1]', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.45), 0.45);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeSlabInertiaCurve starts at 0, ends at 1, and reflects mass inertia', () => {
  assert.equal(computeSlabInertiaCurve(0, 1.0), 0);
  assert.equal(computeSlabInertiaCurve(1, 1.5), 1);

  const lightEarly = computeSlabInertiaCurve(0.25, 0.7);
  const heavyEarly = computeSlabInertiaCurve(0.25, 1.8);
  assert.ok(
    heavyEarly < lightEarly,
    'Heavier concrete fracture slab should accelerate more gradually at start'
  );
});

test('evaluateShardKinematics respects stagger delay and reaches target extremes at progress=1', () => {
  const config = {
    id: 1,
    mass: 1.3,
    delay: 0.2,
    maxTiltAngle: 0.65,
    maxLiftY: 0.16,
    maxRadialSlide: 0.22,
  };

  const beforeDelay = evaluateShardKinematics(0.15, config);
  assert.equal(beforeDelay.tiltAngle, 0);
  assert.equal(beforeDelay.liftY, 0);

  const mid = evaluateShardKinematics(0.6, config);
  assert.ok(mid.tiltAngle > 0 && mid.tiltAngle < config.maxTiltAngle);

  const full = evaluateShardKinematics(1.0, config);
  assert.equal(full.tiltAngle, config.maxTiltAngle);
  assert.equal(full.liftY, config.maxLiftY);
  assert.equal(full.radialSlide, config.maxRadialSlide);
});

test('resolveStageFromProgress transitions smoothly across Stage 1, 2, 3 and hero fade', () => {
  const s1 = resolveStageFromProgress(0.15);
  assert.equal(s1.stepIndex, 1);
  assert.equal(s1.shouldFadeToHero, false);

  const s2 = resolveStageFromProgress(0.48);
  assert.equal(s2.stepIndex, 2);
  assert.equal(s2.shouldFadeToHero, false);

  const s3 = resolveStageFromProgress(0.75);
  assert.equal(s3.stepIndex, 3);
  assert.equal(s3.shouldFadeToHero, false);

  const sFade = resolveStageFromProgress(0.95);
  assert.equal(sFade.stepIndex, 3);
  assert.equal(sFade.shouldFadeToHero, true);
});
