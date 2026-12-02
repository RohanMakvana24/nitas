import * as THREE from 'three';
import gsap from 'gsap';
import { MapFractureState } from './MapFractureAnimation';
import { resolveStageFromProgress } from './loadingTimelineMath';

export type LoadingStageLabel =
  | '01 · KOTECHA CHOWK & KALAVAD RD, RAJKOT'
  | '02 · OPENING NITA’S SALON ATELIER'
  | '03 · NITA’S SALON ARCHITECTURAL REVEAL';

export interface CinematicTimelineCallbacks {
  onStageChange: (stage: LoadingStageLabel, stepIndex: 1 | 2 | 3) => void;
  onProgress: (progress01: number) => void;
  onStartHeroFade: () => void;
  onComplete: () => void;
}

export interface CinematicCameraController {
  timeline: gsap.core.Timeline;
  updateCamera: () => void;
  seekToStage: (stage: 1 | 2 | 3) => void;
  dispose: () => void;
}

const STAGE_LABELS: Record<1 | 2 | 3, LoadingStageLabel> = {
  1: '01 · KOTECHA CHOWK & KALAVAD RD, RAJKOT',
  2: '02 · OPENING NITA’S SALON ATELIER',
  3: '03 · NITA’S SALON ARCHITECTURAL REVEAL',
};

/**
 * Orchestrates the continuous, single-take 3D camera trajectory with a wider,
 * clearer architectural scale-model framing across Screen 1 (3D City Map),
 * Screen 2 (Tectonic Map Opening), Screen 3 (Nita's Salon Building Reveal),
 * and the final Hero Transition.
 */
export function createCinematicCameraTimeline(
  camera: THREE.PerspectiveCamera,
  worldGroup: THREE.Group,
  markerGroup: THREE.Group,
  fractureState: MapFractureState,
  setBuildingRevealProgress: (p: number) => void,
  isMobile: boolean,
  callbacks: CinematicTimelineCallbacks
): CinematicCameraController {
  // Wider camera distance multiplier so Kotecha Chowk, Nirmala Convent Rd,
  // Kalavad Rd, and surrounding architectural city blocks are all clearly visible
  const zMult = isMobile ? 1.32 : 1.0;

  const rig = {
    camX: -4.15 * zMult,
    camY: 13.6 * zMult,
    camZ: 14.2 * zMult,
    lookX: -0.95,
    lookY: 0.05,
    lookZ: 0.95,
    worldRotY: -0.26,
    markerY: 0.52,
    markerScale: 0.01,
    buildingProgress: 0,
  };

  // Set initial camera & marker state immediately
  worldGroup.rotation.y = rig.worldRotY;
  markerGroup.position.y = rig.markerY;
  markerGroup.scale.setScalar(rig.markerScale);

  const syncAllDrivenObjects = () => {
    camera.position.set(rig.camX, rig.camY, rig.camZ);
    camera.lookAt(rig.lookX, rig.lookY, rig.lookZ);
    worldGroup.rotation.y = rig.worldRotY;
    markerGroup.position.y = rig.markerY;
    markerGroup.scale.setScalar(Math.max(0.001, rig.markerScale));
    markerGroup.visible = rig.markerScale > 0.02;
    setBuildingRevealProgress(rig.buildingProgress);
  };
  syncAllDrivenObjects();

  let currentStep: 1 | 2 | 3 = 1;
  let fadeTriggered = false;

  const tl = gsap.timeline({
    onUpdate: () => {
      syncAllDrivenObjects();
      const p = tl.progress();
      callbacks.onProgress(p);

      const resolved = resolveStageFromProgress(p);
      if (resolved.stepIndex !== currentStep) {
        currentStep = resolved.stepIndex;
        callbacks.onStageChange(resolved.stageLabel, resolved.stepIndex);
      }

      if (resolved.shouldFadeToHero && !fadeTriggered) {
        fadeTriggered = true;
        callbacks.onStartHeroFade();
      }
    },
    onComplete: () => {
      callbacks.onComplete();
    },
  });

  // ==========================================================================
  // ACT 1 (0.00s -> 1.85s): Wide Architectural 3D City Map & Smooth Approach
  // ==========================================================================
  // Marker pops in smoothly above the Nita's Salon plot
  tl.to(
    rig,
    {
      markerScale: 1,
      duration: 0.62,
      ease: 'back.out(1.65)',
    },
    0.08
  );

  // Camera glides from wide Kotecha Chowk / Nirmala Convent Rd / Kalavad Rd overview
  // while keeping a wide architectural angle so surrounding city blocks remain framed
  tl.to(
    rig,
    {
      camX: -2.25 * zMult,
      camY: 8.4 * zMult,
      camZ: 9.6 * zMult,
      lookX: -0.45,
      lookY: 0.15,
      lookZ: 0.45,
      worldRotY: -0.21,
      duration: 1.85,
      ease: 'power2.inOut',
    },
    0.0
  );

  tl.to(
    fractureState,
    {
      crackGlow: 1,
      vaultLightIntensity: 0.85,
      duration: 0.78,
      ease: 'power2.in',
    },
    1.12
  );

  // ==========================================================================
  // ACT 2 (1.85s -> 2.95s): Wide Tectonic Map Fracture & Folding Slabs
  // ==========================================================================
  tl.to(
    fractureState,
    {
      foldOpen: 1,
      vaultLightIntensity: 1,
      duration: 1.12,
      ease: 'power2.inOut',
    },
    1.85
  );

  // Camera approaches at a wider angle so the folding tectonic petals & city context are both clear
  tl.to(
    rig,
    {
      camX: -1.15 * zMult,
      camY: 5.45 * zMult,
      camZ: 8.15 * zMult,
      lookX: -0.15,
      lookY: 0.32,
      lookZ: 0.15,
      worldRotY: -0.15,
      duration: 0.92,
      ease: 'power2.inOut',
    },
    1.85
  );

  // Central "Nita's Salon" plot tile retracts into the subterranean vault as the building prepares to rise,
  // while the floating 3D location marker lifts and scales away smoothly
  tl.to(
    fractureState,
    {
      centerTileRetract: 1,
      duration: 0.72,
      ease: 'power2.inOut',
    },
    2.42
  );

  tl.to(
    rig,
    {
      markerY: 3.15,
      markerScale: 0,
      duration: 0.68,
      ease: 'power2.in',
    },
    2.46
  );

  // ==========================================================================
  // ACT 3 (2.65s -> 4.15s): Wide Architectural Elevation of Nita's Salon Building
  // ==========================================================================
  // Camera sweeps down into a wide architectural elevation framing the full building,
  // the folded left/right map wings, street trees, and surrounding city blocks
  tl.to(
    rig,
    {
      camX: -0.22,
      camY: 1.72,
      camZ: 8.45 * zMult,
      lookX: -0.05,
      lookY: 1.78,
      lookZ: 0,
      worldRotY: -0.08,
      duration: 1.45,
      ease: 'power3.out',
    },
    2.65
  );

  // The detailed Nita's Salon building rises smoothly
  tl.to(
    rig,
    {
      buildingProgress: 1,
      duration: 1.38,
      ease: 'power3.out',
    },
    2.68
  );

  // ==========================================================================
  // ACT 4 (4.15s -> 4.85s): Smooth Push Toward Building & Cream Hero Dissolve
  // ==========================================================================
  tl.to(
    rig,
    {
      camX: -0.15,
      camY: 1.88,
      camZ: 4.85 * zMult,
      lookX: -0.15,
      lookY: 2.02,
      lookZ: 0,
      worldRotY: -0.02,
      duration: 0.7,
      ease: 'power2.inOut',
    },
    4.15
  );

  /**
   * Deterministic stage seek helper for inspecting Stage 1, Stage 2, or Stage 3
   * at its exact peak visual composition when `?pauseStage=1|2|3` is passed.
   */
  const seekToStage = (stage: 1 | 2 | 3) => {
    const targetTime = stage === 1 ? 0.85 : stage === 2 ? 2.28 : 4.08;
    tl.pause(targetTime, false);
    syncAllDrivenObjects();
    currentStep = stage;
    callbacks.onStageChange(STAGE_LABELS[stage], stage);
    callbacks.onProgress(tl.progress());
  };

  return {
    timeline: tl,
    updateCamera: syncAllDrivenObjects,
    seekToStage,
    dispose: () => {
      tl.kill();
    },
  };
}
