'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createCityMapScene } from './CityMapScene';
import { createLocationMarker } from './LocationMarker';
import { createMapFractureAnimation } from './MapFractureAnimation';
import { createNitasSalonBuilding } from './NitasSalonBuilding';
import {
  createCinematicCameraTimeline,
  LoadingStageLabel,
} from './CinematicCamera';
import { HeroTransition } from './HeroTransition';

export interface SalonLoadingExperienceProps {
  onComplete: () => void;
}

const SESSION_STORAGE_KEY = 'nitas-salon-3d-intro-played-v1';
let playedInRuntimeMemory = false;

export const SalonLoadingExperience: React.FC<SalonLoadingExperienceProps> = ({
  onComplete,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);

  const [stageLabel, setStageLabel] = useState<LoadingStageLabel>(
    '01 · KOTECHA CHOWK & KALAVAD RD, RAJKOT'
  );
  const [stepIndex, setStepIndex] = useState<1 | 2 | 3>(1);
  const [progress, setProgress] = useState(0);
  const [fadingToHero, setFadingToHero] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const triggerComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    playedInRuntimeMemory = true;
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions in private/sandboxed frames
    }
    setFadingToHero(true);
    window.setTimeout(() => {
      onComplete();
    }, 560);
  }, [onComplete]);

  // Lock page scroll while the fullscreen 3D loading experience is mounted
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const searchParams =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const pauseStageParam = searchParams?.get('pauseStage');
    const skipIntroParam = searchParams?.get('skipIntro');

    if (skipIntroParam === '1') {
      onComplete();
      return;
    }

    // Do not replay during normal in-app navigation within the same session
    // unless explicitly inspecting a stage via ?pauseStage=1|2|3
    if (playedInRuntimeMemory && !pauseStageParam) {
      onComplete();
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      !pauseStageParam &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setWebglFallback(true);
      const timer = window.setTimeout(() => {
        triggerComplete();
      }, 950);
      return () => window.clearTimeout(timer);
    }

    const mount = mountRef.current;
    if (!mount) {
      triggerComplete();
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      const fallbackTimer = window.setTimeout(() => {
        triggerComplete();
      }, 1100);
      return () => window.clearTimeout(fallbackTimer);
    }

    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererInfo = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : '';
    const isSoftwareGl =
      /swiftshader|llvmpipe|software|microsoft basic render/i.test(
        rendererInfo
      );

    const initW = mount.clientWidth || window.innerWidth;
    const initH = mount.clientHeight || window.innerHeight;
    const isMobile = initW < 768;

    // Full crisp HiDPI rendering with native MSAA (no blurry post-processing passes)
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2.5)
    );
    renderer.setSize(initW, initH);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    // 1. Scene, Crisp Architectural Horizon Fog (starts far at 32u so foreground & midfield have zero haze!) & Wider-Angle Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E3DACB');
    scene.fog = new THREE.Fog('#E3DACB', 32, 68);

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 95);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.38;

    // 2. Crisp, High-Contrast Architectural Daylight Rig (zero washout on light surfaces)
    const hemiLight = new THREE.HemisphereLight('#FFFDF8', '#8A7E6A', 0.82);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFF2DA', 1.42);
    sunLight.position.set(9.5, 15.5, 10.5);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 45;
      const d = 14.5;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0004;
      sunLight.shadow.normalBias = 0.015;
    }
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight('#D9CEB8', 0.42);
    fillLight.position.set(-10.0, 6.5, 5.2);
    scene.add(fillLight);

    // 3. Assemble Modular Photorealistic 3D World Components
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const enableShadows = !isSoftwareGl;

    const cityMap = createCityMapScene(maxAnisotropy, enableShadows);
    const locationMarker = createLocationMarker(maxAnisotropy);
    const mapFracture = createMapFractureAnimation(
      maxAnisotropy,
      enableShadows
    );
    const salonBuilding = createNitasSalonBuilding(
      maxAnisotropy,
      enableShadows
    );

    worldGroup.add(
      cityMap.group,
      mapFracture.group,
      salonBuilding.group,
      locationMarker.group
    );

    // 4. Master GSAP Cinematic Timeline (4.85s continuous animation across all 3 screens)
    const cameraController = createCinematicCameraTimeline(
      camera,
      worldGroup,
      locationMarker.group,
      mapFracture.state,
      salonBuilding.setRevealProgress,
      isMobile,
      {
        onStageChange: (label, idx) => {
          setStageLabel(label);
          setStepIndex(idx);
        },
        onProgress: (p) => {
          setProgress(p);
        },
        onStartHeroFade: () => {
          setFadingToHero(true);
        },
        onComplete: () => {
          triggerComplete();
        },
      }
    );

    // Optional deterministic stage pause for visual inspection (?pauseStage=1|2|3)
    if (
      pauseStageParam === '1' ||
      pauseStageParam === '2' ||
      pauseStageParam === '3'
    ) {
      cameraController.seekToStage(Number(pauseStageParam) as 1 | 2 | 3);
    }

    // 5. Responsive Resize Listener
    const handleResize = () => {
      if (!mount || !renderer) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 6. Frame-Paced Render Loop (with WebGL2 fenceSync pacing on software WebGL)
    let rafId = 0;
    let timerId = 0;
    let isDisposed = false;
    const startTime = performance.now();

    const gl2 =
      typeof WebGL2RenderingContext !== 'undefined' &&
      gl instanceof WebGL2RenderingContext
        ? gl
        : null;

    const afterDraw =
      isSoftwareGl && gl2
        ? (cb: FrameRequestCallback) => {
            const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
            gl2.flush();
            const poll = () => {
              if (isDisposed) {
                if (sync) gl2.deleteSync(sync);
                return;
              }
              const status = sync
                ? gl2.clientWaitSync(sync, 0, 0)
                : gl2.ALREADY_SIGNALED;
              if (
                status === gl2.TIMEOUT_EXPIRED ||
                status === gl2.WAIT_FAILED
              ) {
                timerId = window.setTimeout(poll, 16);
              } else {
                if (sync) gl2.deleteSync(sync);
                rafId = window.requestAnimationFrame(cb);
              }
            };
            timerId = window.setTimeout(poll, 16);
          }
        : isSoftwareGl
        ? (cb: FrameRequestCallback) => {
            timerId = window.setTimeout(() => {
              if (!isDisposed) rafId = window.requestAnimationFrame(cb);
            }, 16);
          }
        : (cb: FrameRequestCallback) => {
            rafId = window.requestAnimationFrame(cb);
          };

    const tick = (now: number) => {
      if (isDisposed || !renderer) return;
      const elapsedSeconds = (now - startTime) * 0.001;

      cameraController.updateCamera();
      locationMarker.updateIdle(elapsedSeconds);
      mapFracture.syncState(elapsedSeconds);

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);

      cameraController.dispose();
      cityMap.dispose();
      locationMarker.dispose();
      mapFracture.dispose();
      salonBuilding.dispose();

      envTarget.dispose();
      pmremGenerator.dispose();
      renderer?.dispose();
    };
  }, [onComplete, triggerComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Nita's Salon 3D Architectural Experience"
      className="fixed inset-0 z-[9999] overflow-hidden bg-[#E3DACB] select-none"
    >
      {/* 3D WebGL Viewport Mount */}
      {!webglFallback ? (
        <div ref={mountRef} className="absolute inset-0 h-full w-full" />
      ) : (
        /* Lightweight Fallback for Non-WebGL or Reduced-Motion Devices */
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#F7F5EE] px-6 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#B9A36A]/45 bg-[#394638] px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F7F5EE]">
            KOTECHA CHOWK · KALAVAD RD · RAJKOT
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-[0.08em] text-[#222420] sm:text-5xl">
            NITA’S SALON
          </h2>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.26em] text-[#737B4C]">
            HAIR · SKIN · BRIDAL ATELIER
          </p>
        </div>
      )}

      {/* Stage HUD, Progress Hairline, Skip Intro & Cream Hero Cross-Dissolve */}
      <HeroTransition
        stageLabel={stageLabel}
        stepIndex={stepIndex}
        progress={progress}
        fadingToHero={fadingToHero}
        onSkip={triggerComplete}
      />
    </div>
  );
};

export default SalonLoadingExperience;
