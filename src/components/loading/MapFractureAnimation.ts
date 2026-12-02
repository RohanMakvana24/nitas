import * as THREE from 'three';
import {
  createProceduralNormalMap,
  createSidewalkPavingTexture,
  createSoftContactShadowTexture,
} from './PbrTextures';
import { evaluateShardKinematics } from './loadingTimelineMath';

export interface MapFractureState {
  /** 0 = intact flat ground, 1 = cracks glowing warmly */
  crackGlow: number;
  /** 0 = flat closed map, 1 = irregular tectonic fragments folded upward & outward */
  foldOpen: number;
  /** 0 = central Nita's Salon plaque at ground level, 1 = tilted/retracted for building rise */
  centerTileRetract: number;
  /** 0 = subterranean architectural light off, 1 = full warm radiance from vault */
  vaultLightIntensity: number;
}

export interface MapFractureResources {
  group: THREE.Group;
  state: MapFractureState;
  syncState: (elapsedSeconds: number) => void;
  dispose: () => void;
}

/**
 * Generates the architectural "Nita's Salon" square plot surface texture
 * with warm travertine/limestone grain, glowing golden border frame,
 * and crisp dark typography matching Panel 1 & Panel 2.
 */
function createNitasPlotSurfaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm architectural travertine/ivory stone surface gradient
    const bgGrad = ctx.createRadialGradient(512, 512, 50, 512, 512, 700);
    bgGrad.addColorStop(0, '#FAF2E1');
    bgGrad.addColorStop(0.65, '#F3E5C8');
    bgGrad.addColorStop(1, '#E6CD9C');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle fine architectural stone grain
    let seed = 409;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 3600; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      const alpha = 0.016 + rand() * 0.024;
      ctx.fillStyle =
        rand() > 0.5
          ? `rgba(255, 250, 238, ${alpha})`
          : `rgba(135, 114, 78, ${alpha})`;
      ctx.fillRect(x, y, 3, 3);
    }

    // Warm golden perimeter light channel (matching Panel 1 & 2)
    ctx.save();
    ctx.strokeStyle = '#E8A234';
    ctx.lineWidth = 38;
    ctx.strokeRect(20, 20, 984, 984);

    ctx.strokeStyle = '#FFECC4';
    ctx.lineWidth = 14;
    ctx.strokeRect(32, 32, 960, 960);
    ctx.restore();

    // Bold architectural scale-model typography: "Nita's" / "Salon"
    ctx.fillStyle = '#141612';
    ctx.font =
      '800 152px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("Nita's", 512, 442);
    ctx.fillText('Salon', 512, 604);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a stratified concrete & stone cross-section texture for the broken edges
 * of each fractured map slab so the thickness and material strata are visibly realistic.
 */
function createStratifiedEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#E8E0D2'); // Top paving wear course
    grad.addColorStop(0.28, '#D2C6B2'); // Upper concrete slab
    grad.addColorStop(0.65, '#B0A18A'); // Aggregate sub-base
    grad.addColorStop(1, '#8A7A64'); // Lower foundation strata
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    let seed = 887;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 700; i++) {
      const x = rand() * 256;
      const y = rand() * 128;
      const w = 2 + rand() * 5;
      const h = 1 + rand() * 2;
      ctx.fillStyle =
        rand() > 0.45
          ? 'rgba(68, 56, 42, 0.14)'
          : 'rgba(250, 244, 232, 0.16)';
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the photorealistic 3D map-fracture system:
 * - Flush, seamless ground in Stage 1 with glowing golden perimeter around "Nita's Salon"
 * - Multi-level subterranean architectural foundation vault with warm golden chamber glow
 * - 12 irregular angular tectonic plates & shards that lift **upward and outward** like
 *   architectural petals in Stage 2 (matching Panel 2) and frame the left & right flanks
 *   of the Nita's Salon building in Stage 3 (matching Panel 3) without blocking the front entrance
 * - 32 tumbling 3D stone micro-debris chips (`InstancedMesh`) + subtle rising golden dust motes
 */
export function createMapFractureAnimation(
  maxAnisotropy: number,
  enableShadows: boolean
): MapFractureResources {
  const group = new THREE.Group();

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const state: MapFractureState = {
    crackGlow: 0.25,
    foldOpen: 0,
    centerTileRetract: 0,
    vaultLightIntensity: 0.28,
  };

  // Shared PBR Textures for Fracture Slabs
  const pavingTopTex = trackTex(createSidewalkPavingTexture(maxAnisotropy));
  pavingTopTex.repeat.set(2, 2);

  const concreteNormalMap = trackTex(
    createProceduralNormalMap(128, 1.8, 'concrete')
  );
  concreteNormalMap.repeat.set(2, 2);

  const rockEdgeNormalMap = trackTex(
    createProceduralNormalMap(128, 2.8, 'fracture-rock')
  );
  rockEdgeNormalMap.repeat.set(2, 1);

  const stratifiedEdgeTex = trackTex(createStratifiedEdgeTexture());
  stratifiedEdgeTex.anisotropy = maxAnisotropy;

  const rectShadowTex = trackTex(createSoftContactShadowTexture('rect'));

  // ============================================================================
  // 1. SUBTERRANEAN ARCHITECTURAL FOUNDATION VAULT CHAMBER (y < 0)
  // ============================================================================
  const vaultGroup = new THREE.Group();
  group.add(vaultGroup);

  const vaultHalf = 2.18;
  const vaultDepth = 4.25;

  const vaultOuterShape = new THREE.Shape();
  vaultOuterShape.moveTo(-vaultHalf - 0.28, -vaultHalf - 0.28);
  vaultOuterShape.lineTo(vaultHalf + 0.28, -vaultHalf - 0.28);
  vaultOuterShape.lineTo(vaultHalf + 0.28, vaultHalf + 0.28);
  vaultOuterShape.lineTo(-vaultHalf - 0.28, vaultHalf + 0.28);
  vaultOuterShape.closePath();

  const vaultInnerHole = new THREE.Path();
  vaultInnerHole.moveTo(-vaultHalf, -vaultHalf);
  vaultInnerHole.lineTo(vaultHalf, -vaultHalf);
  vaultInnerHole.lineTo(vaultHalf, vaultHalf);
  vaultInnerHole.lineTo(-vaultHalf, vaultHalf);
  vaultInnerHole.closePath();
  vaultOuterShape.holes.push(vaultInnerHole);

  const vaultWallGeo = trackGeo(
    new THREE.ExtrudeGeometry(vaultOuterShape, {
      depth: vaultDepth,
      bevelEnabled: false,
    })
  );
  vaultWallGeo.rotateX(Math.PI / 2);

  const vaultWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1A130B',
      roughness: 0.68,
      metalness: 0.22,
      normalMap: rockEdgeNormalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      emissive: new THREE.Color('#6E420E'),
      emissiveIntensity: 0.28,
    })
  );
  const vaultWallsMesh = new THREE.Mesh(vaultWallGeo, vaultWallMat);
  vaultWallsMesh.position.y = -0.02;
  vaultWallsMesh.receiveShadow = enableShadows;
  vaultGroup.add(vaultWallsMesh);

  // Subterranean structural retaining ribs inside the vault walls
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.16, 2.6, 0.22));
  const ribMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#2B2013',
      roughness: 0.55,
      metalness: 0.35,
      normalMap: concreteNormalMap,
      emissive: new THREE.Color('#D48820'),
      emissiveIntensity: 0.45,
    })
  );

  for (const offset of [-1.42, -0.46, 0.46, 1.42]) {
    const ribN = new THREE.Mesh(ribGeo, ribMat);
    ribN.position.set(offset, -1.25, -vaultHalf + 0.08);
    const ribS = new THREE.Mesh(ribGeo, ribMat);
    ribS.position.set(offset, -1.25, vaultHalf - 0.08);
    const ribW = new THREE.Mesh(ribGeo, ribMat);
    ribW.rotation.y = Math.PI / 2;
    ribW.position.set(-vaultHalf + 0.08, -1.25, offset);
    const ribE = new THREE.Mesh(ribGeo, ribMat);
    ribE.rotation.y = Math.PI / 2;
    ribE.position.set(vaultHalf - 0.08, -1.25, offset);
    vaultGroup.add(ribN, ribS, ribW, ribE);
  }

  // Dark bronze subterranean chamber floor with glowing golden architectural grid at y = -0.95
  const vaultFloorGeo = trackGeo(
    new THREE.PlaneGeometry(vaultHalf * 2.1, vaultHalf * 2.1)
  );
  vaultFloorGeo.rotateX(-Math.PI / 2);
  const vaultGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#3A2610',
      transparent: true,
      opacity: 0.96,
    })
  );
  const vaultFloorMesh = new THREE.Mesh(vaultFloorGeo, vaultGlowMat);
  vaultFloorMesh.position.y = -0.95;
  vaultGroup.add(vaultFloorMesh);

  // Glowing golden inner core ring at y = -0.35 so the open cavity around the central plot glows warmly
  const coreGlowShape = new THREE.Shape();
  coreGlowShape.moveTo(-vaultHalf, -vaultHalf);
  coreGlowShape.lineTo(vaultHalf, -vaultHalf);
  coreGlowShape.lineTo(vaultHalf, vaultHalf);
  coreGlowShape.lineTo(-vaultHalf, vaultHalf);
  coreGlowShape.closePath();

  const coreGlowGeo = trackGeo(new THREE.ShapeGeometry(coreGlowShape));
  coreGlowGeo.rotateX(-Math.PI / 2);
  const coreGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#2A1C0D',
    })
  );
  const coreDarkChamberMesh = new THREE.Mesh(coreGlowGeo, coreGlowMat);
  coreDarkChamberMesh.position.y = -0.55;
  vaultGroup.add(coreDarkChamberMesh);

  // Glowing golden energy beams radiating across the subterranean cavity floor
  const goldEmissiveMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FFD878',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const cavityBeamGeo = trackGeo(new THREE.BoxGeometry(vaultHalf * 1.95, 0.04, 0.14));
  for (const bOffset of [-1.48, 0, 1.48]) {
    const beamH = new THREE.Mesh(cavityBeamGeo, goldEmissiveMat);
    beamH.position.set(0, -0.32, bOffset);
    const beamV = new THREE.Mesh(cavityBeamGeo, goldEmissiveMat);
    beamV.rotation.y = Math.PI / 2;
    beamV.position.set(bOffset, -0.32, 0);
    vaultGroup.add(beamH, beamV);
  }

  // Subterranean Warm Architectural PointLight rising through the fractured opening
  const vaultLight = new THREE.PointLight('#F2B854', 1.4, 11.5, 1.35);
  vaultLight.position.set(0, -0.35, 0);
  group.add(vaultLight);

  // Flush Stage 1 Ground Apron covering the vault cutout when foldOpen == 0
  const flushApronGeo = trackGeo(
    new THREE.PlaneGeometry(vaultHalf * 2.02, vaultHalf * 2.02)
  );
  flushApronGeo.rotateX(-Math.PI / 2);
  const flushApronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E2D9C8',
      roughness: 0.86,
      metalness: 0.02,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
    })
  );
  const flushApronMesh = new THREE.Mesh(flushApronGeo, flushApronMat);
  flushApronMesh.position.y = 0.001;
  flushApronMesh.receiveShadow = enableShadows;
  group.add(flushApronMesh);

  // ============================================================================
  // 2. CENTRAL "NITA'S SALON" ARCHITECTURAL PLOT SLAB (Screen 1 & 2 Focal Pad)
  // Flush with the sidewalk in Stage 1 (top surface at y = 0.055), surrounded by
  // a crisp glowing golden perimeter frame matching Panel 1 & Panel 2.
  // ============================================================================
  const centerTileGroup = new THREE.Group();
  group.add(centerTileGroup);

  const plotSize = 2.72;
  const plotTex = trackTex(createNitasPlotSurfaceTexture());
  plotTex.anisotropy = maxAnisotropy;

  const plotTopMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: plotTex,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughness: 0.68,
      metalness: 0.03,
      emissive: new THREE.Color('#D99B38'),
      emissiveMap: plotTex,
      emissiveIntensity: 0.05,
    })
  );

  const plotSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: stratifiedEdgeTex,
      normalMap: rockEdgeNormalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      color: '#E6BD70',
      roughness: 0.45,
      metalness: 0.25,
      emissive: new THREE.Color('#E09830'),
      emissiveIntensity: 0.45,
    })
  );

  const plotSlabGeo = trackGeo(new THREE.BoxGeometry(plotSize, 0.14, plotSize));
  const plotSlabMesh = new THREE.Mesh(plotSlabGeo, [
    plotSideMat,
    plotSideMat,
    plotTopMat,
    plotSideMat,
    plotSideMat,
    plotSideMat,
  ]);
  // Top face sits cleanly at y = 0.055 (flush with the bevelled sidewalk top)
  plotSlabMesh.position.y = -0.015;
  plotSlabMesh.castShadow = enableShadows;
  plotSlabMesh.receiveShadow = enableShadows;
  centerTileGroup.add(plotSlabMesh);

  // Crisp warm golden outline frame around the central Nita's Salon square plot
  const plotGlowFrameShape = new THREE.Shape();
  const pfOuter = plotSize / 2 + 0.055;
  const pfInner = plotSize / 2 - 0.022;
  plotGlowFrameShape.moveTo(-pfOuter, -pfOuter);
  plotGlowFrameShape.lineTo(pfOuter, -pfOuter);
  plotGlowFrameShape.lineTo(pfOuter, pfOuter);
  plotGlowFrameShape.lineTo(-pfOuter, pfOuter);
  plotGlowFrameShape.closePath();

  const plotGlowHole = new THREE.Path();
  plotGlowHole.moveTo(-pfInner, -pfInner);
  plotGlowHole.lineTo(pfInner, -pfInner);
  plotGlowHole.lineTo(pfInner, pfInner);
  plotGlowHole.lineTo(-pfInner, pfInner);
  plotGlowHole.closePath();
  plotGlowFrameShape.holes.push(plotGlowHole);

  const plotGlowGeo = trackGeo(new THREE.ShapeGeometry(plotGlowFrameShape));
  plotGlowGeo.rotateX(-Math.PI / 2);
  const plotGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#FFE08A',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const plotGlowMesh = new THREE.Mesh(plotGlowGeo, plotGlowMat);
  plotGlowMesh.position.y = 0.058;
  centerTileGroup.add(plotGlowMesh);

  // ============================================================================
  // 3. 12 IRREGULAR TECTONIC FRACTURE PLATES & ANGULAR PETAL SHARDS
  // - In Stage 1 (foldOpen = 0): top surfaces lie completely flush at ground level
  //   with zero protruding blocks so the architectural map is clean like Panel 1.
  // - In Stage 2 (foldOpen > 0): inner fracture edges lift UPWARD and fold outward
  //   around the central Nita's Salon plot with physical mass & inertia (like Panel 2).
  // - In Stage 3: the left and right tectonic wing plates frame the left & right flanks
  //   of the Nita's Salon building with warm golden rim highlights while leaving the
  //   center Fastrack storefront and staircase completely unobstructed (like Panel 3).
  // ============================================================================
  const shardsContainer = new THREE.Group();
  group.add(shardsContainer);

  const fragmentTopMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E2D9C8',
      map: pavingTopTex,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughness: 0.78,
      metalness: 0.03,
    })
  );

  const fragmentEdgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#D8C49E',
      map: stratifiedEdgeTex,
      normalMap: rockEdgeNormalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.58,
      metalness: 0.2,
      emissive: new THREE.Color('#D48C28'),
      emissiveIntensity: 0.32,
    })
  );

  const shardShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: rectShadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );

  interface TectonicShardInstance {
    pivot: THREE.Group;
    basePos: THREE.Vector3;
    outwardDir: THREE.Vector2;
    staggerDelay: number;
    massFactor: number;
    maxPitchRad: number;
    maxRollRad: number;
    maxLiftY: number;
    maxOutwardShift: number;
  }

  const tectonicShards: TectonicShardInstance[] = [];

  /**
   * Builds an irregular polygonal slab where y=0 in 2D shape is the outer hinge line
   * and positive y extends inward toward the central salon plot.
   * Translates Z by -thickness before rotating so the TOP face is at local y = 0
   * and the slab thickness extends downward (-Y), ensuring a flush ground at rest
   * and upward petal-folding when `pivot.rotation.x = -tiltAngle`!
   */
  const createIrregularPolygonSlabGeo = (
    points: Array<[number, number]>,
    thickness: number
  ): THREE.ExtrudeGeometry => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      shape.lineTo(points[i][0], points[i][1]);
    }
    shape.closePath();

    const geo = trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth: thickness,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.015,
        bevelThickness: 0.015,
      })
    );
    // Shift so top face is at Z=0 and thickness is in [-thickness, 0]
    geo.translate(0, 0, -thickness);
    // Rotate -90 deg around X: shape X -> local X, shape +Y (inward) -> local -Z, thickness -> local -Y
    // Now a negative rotation around X (`rotation.x = -angle`) lifts the inward (-Z) edge UPWARD (+Y)!
    geo.rotateX(-Math.PI / 2);
    return geo;
  };

  // Irregular angular tectonic wing & petal polygon templates
  const leftMainWingPoints: Array<[number, number]> = [
    [-2.05, 0.0],
    [0.1, -0.05],
    [2.05, 0.0],
    [1.62, 0.72],
    [0.85, 1.18],
    [-0.15, 1.05],
    [-1.12, 1.22],
    [-1.68, 0.68],
  ];

  const rightMainWingPoints: Array<[number, number]> = [
    [-2.05, 0.0],
    [-0.12, 0.04],
    [2.05, 0.0],
    [1.66, 0.66],
    [1.08, 1.2],
    [0.12, 1.04],
    [-0.88, 1.18],
    [-1.64, 0.7],
  ];

  const backMainWingPoints: Array<[number, number]> = [
    [-2.1, 0.0],
    [0.0, 0.04],
    [2.1, 0.0],
    [1.56, 0.68],
    [0.68, 1.06],
    [-0.68, 1.06],
    [-1.56, 0.68],
  ];

  const angularPetalPoints: Array<[number, number]> = [
    [-0.95, 0.0],
    [0.95, 0.0],
    [0.62, 0.78],
    [0.0, 1.28],
    [-0.64, 0.76],
  ];

  const cornerSpearPoints: Array<[number, number]> = [
    [-0.72, 0.0],
    [0.72, 0.0],
    [0.42, 0.85],
    [-0.08, 1.38],
    [-0.52, 0.74],
  ];

  const leftWingGeo = createIrregularPolygonSlabGeo(leftMainWingPoints, 0.16);
  const rightWingGeo = createIrregularPolygonSlabGeo(rightMainWingPoints, 0.16);
  const backWingGeo = createIrregularPolygonSlabGeo(backMainWingPoints, 0.15);
  const petalGeo = createIrregularPolygonSlabGeo(angularPetalPoints, 0.15);
  const spearGeo = createIrregularPolygonSlabGeo(cornerSpearPoints, 0.13);

  // Glowing golden inner-edge trim bar for the primary left & right wings (matching Panel 2 & Panel 3!)
  const wingEdgeGlowGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.028, 0.032));

  const shardConfigs: Array<{
    geo: THREE.ExtrudeGeometry;
    pos: [number, number, number];
    rotY: number;
    outwardDir: [number, number];
    staggerDelay: number;
    massFactor: number;
    maxPitchRad: number;
    maxRollRad: number;
    maxLiftY: number;
    maxOutwardShift: number;
    hasGoldenRim?: boolean;
  }> = [
    // 1. Left Main Tectonic Wing (-X, toward Nirmala Convent Rd) — folds UPWARD & slides outward to reveal cavity
    {
      geo: leftWingGeo,
      pos: [-vaultHalf - 0.12, 0.04, 0.05],
      rotY: -Math.PI / 2,
      outwardDir: [-1, 0],
      staggerDelay: 0.0,
      massFactor: 1.25,
      maxPitchRad: 0.62,
      maxRollRad: 0.04,
      maxLiftY: 0.08,
      maxOutwardShift: 0.58,
      hasGoldenRim: true,
    },
    // 2. Right Main Tectonic Wing (+X) — folds UPWARD & slides outward to reveal cavity
    {
      geo: rightWingGeo,
      pos: [vaultHalf + 0.12, 0.04, 0.05],
      rotY: Math.PI / 2,
      outwardDir: [1, 0],
      staggerDelay: 0.03,
      massFactor: 1.22,
      maxPitchRad: 0.62,
      maxRollRad: -0.04,
      maxLiftY: 0.08,
      maxOutwardShift: 0.58,
      hasGoldenRim: true,
    },
    // 3. Rear Tectonic Wing (-Z)
    {
      geo: backWingGeo,
      pos: [0, 0.04, -vaultHalf - 0.1],
      rotY: Math.PI,
      outwardDir: [0, -1],
      staggerDelay: 0.05,
      massFactor: 1.18,
      maxPitchRad: 0.58,
      maxRollRad: 0.0,
      maxLiftY: 0.06,
      maxOutwardShift: 0.52,
    },
    // 4. Front-Left Angled Forecourt Petal (flanks the left staircase without blocking center entrance!)
    {
      geo: petalGeo,
      pos: [-1.85, 0.04, vaultHalf + 0.05],
      rotY: -Math.PI * 0.22,
      outwardDir: [-0.7, 0.7],
      staggerDelay: 0.02,
      massFactor: 0.96,
      maxPitchRad: 0.54,
      maxRollRad: 0.08,
      maxLiftY: 0.06,
      maxOutwardShift: 0.52,
      hasGoldenRim: true,
    },
    // 5. Front-Right Angled Forecourt Petal (flanks the right side without blocking Fastrack entrance!)
    {
      geo: petalGeo,
      pos: [1.85, 0.04, vaultHalf + 0.05],
      rotY: Math.PI * 0.22,
      outwardDir: [0.7, 0.7],
      staggerDelay: 0.04,
      massFactor: 0.96,
      maxPitchRad: 0.54,
      maxRollRad: -0.08,
      maxLiftY: 0.06,
      maxOutwardShift: 0.52,
      hasGoldenRim: true,
    },
    // 6-9. Four Diagonal Corner Spear Shards (fan out diagonally like Panel 2!)
    {
      geo: spearGeo,
      pos: [-vaultHalf * 0.95, 0.038, -vaultHalf * 0.95],
      rotY: -Math.PI * 0.75,
      outwardDir: [-0.7, -0.7],
      staggerDelay: 0.07,
      massFactor: 0.85,
      maxPitchRad: 0.72,
      maxRollRad: -0.09,
      maxLiftY: 0.1,
      maxOutwardShift: 0.62,
    },
    {
      geo: spearGeo,
      pos: [vaultHalf * 0.95, 0.038, -vaultHalf * 0.95],
      rotY: Math.PI * 0.75,
      outwardDir: [0.7, -0.7],
      staggerDelay: 0.08,
      massFactor: 0.85,
      maxPitchRad: 0.72,
      maxRollRad: 0.09,
      maxLiftY: 0.1,
      maxOutwardShift: 0.62,
    },
    {
      geo: spearGeo,
      pos: [-vaultHalf * 1.05, 0.038, vaultHalf * 0.68],
      rotY: -Math.PI * 0.36,
      outwardDir: [-0.8, 0.6],
      staggerDelay: 0.06,
      massFactor: 0.88,
      maxPitchRad: 0.62,
      maxRollRad: 0.1,
      maxLiftY: 0.08,
      maxOutwardShift: 0.56,
    },
    {
      geo: spearGeo,
      pos: [vaultHalf * 1.05, 0.038, vaultHalf * 0.68],
      rotY: Math.PI * 0.36,
      outwardDir: [0.8, 0.6],
      staggerDelay: 0.06,
      massFactor: 0.88,
      maxPitchRad: 0.62,
      maxRollRad: -0.1,
      maxLiftY: 0.08,
      maxOutwardShift: 0.56,
    },
    // 10-11. Outer Secondary Layered Tectonic Wedges on Left & Right Flanks
    {
      geo: spearGeo,
      pos: [-vaultHalf - 0.55, 0.035, -0.45],
      rotY: -Math.PI * 0.56,
      outwardDir: [-0.95, -0.25],
      staggerDelay: 0.11,
      massFactor: 0.78,
      maxPitchRad: 0.48,
      maxRollRad: 0.06,
      maxLiftY: 0.05,
      maxOutwardShift: 0.45,
    },
    {
      geo: spearGeo,
      pos: [vaultHalf + 0.55, 0.035, -0.45],
      rotY: Math.PI * 0.56,
      outwardDir: [0.95, -0.25],
      staggerDelay: 0.12,
      massFactor: 0.78,
      maxPitchRad: 0.48,
      maxRollRad: -0.06,
      maxLiftY: 0.05,
      maxOutwardShift: 0.45,
    },
  ];

  shardConfigs.forEach((cfg) => {
    const pivot = new THREE.Group();
    pivot.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    pivot.rotation.y = cfg.rotY;

    const slabMesh = new THREE.Mesh(cfg.geo, [fragmentTopMat, fragmentEdgeMat]);
    slabMesh.castShadow = enableShadows;
    slabMesh.receiveShadow = enableShadows;
    pivot.add(slabMesh);

    if (cfg.hasGoldenRim) {
      const rimBar = new THREE.Mesh(wingEdgeGlowGeo, goldEmissiveMat);
      rimBar.position.set(0, 0.01, -1.05);
      pivot.add(rimBar);
    }

    const sGeo = trackGeo(new THREE.PlaneGeometry(1.8, 1.1));
    sGeo.rotateX(-Math.PI / 2);
    const sMesh = new THREE.Mesh(sGeo, shardShadowMat);
    sMesh.position.set(0, -0.14, -0.5);
    pivot.add(sMesh);

    shardsContainer.add(pivot);
    tectonicShards.push({
      pivot,
      basePos: new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]),
      outwardDir: new THREE.Vector2(cfg.outwardDir[0], cfg.outwardDir[1]),
      staggerDelay: cfg.staggerDelay,
      massFactor: cfg.massFactor,
      maxPitchRad: cfg.maxPitchRad,
      maxRollRad: cfg.maxRollRad,
      maxLiftY: cfg.maxLiftY,
      maxOutwardShift: cfg.maxOutwardShift,
    });
  });

  // ============================================================================
  // 4. 3D TUMBLING STONE MICRO-DEBRIS CHIPS (InstancedMesh) & SUBTLE DUST MOTES
  // ============================================================================
  const debrisCount = 32;
  const debrisGeo = trackGeo(new THREE.DodecahedronGeometry(0.048, 0));
  const debrisMesh = new THREE.InstancedMesh(
    debrisGeo,
    fragmentEdgeMat,
    debrisCount
  );
  debrisMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(debrisMesh);

  interface DebrisSeed {
    baseX: number;
    baseZ: number;
    outX: number;
    outZ: number;
    peakHeight: number;
    scale: [number, number, number];
    rotSpeed: [number, number, number];
    delay: number;
  }

  const debrisSeeds: DebrisSeed[] = [];
  for (let i = 0; i < debrisCount; i++) {
    const angle = (i / debrisCount) * Math.PI * 2 + (i % 3) * 0.21;
    const radius = 1.52 + ((i * 11) % 13) * 0.065;
    debrisSeeds.push({
      baseX: Math.cos(angle) * radius,
      baseZ: Math.sin(angle) * radius,
      outX: Math.cos(angle) * (0.38 + (i % 4) * 0.12),
      outZ: Math.sin(angle) * (0.38 + (i % 4) * 0.12),
      peakHeight: 0.28 + (i % 5) * 0.1,
      scale: [
        0.55 + (i % 3) * 0.3,
        0.32 + (i % 2) * 0.22,
        0.5 + ((i + 1) % 3) * 0.28,
      ],
      rotSpeed: [1.8 + (i % 3), 2.4 - (i % 2), 1.5 + (i % 4) * 0.5],
      delay: (i % 6) * 0.035,
    });
  }
  const dummyDebris = new THREE.Object3D();

  // Subtle fine rising dust motes
  const particleCount = 54;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSeeds = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2;
    const radius = 0.65 + ((i * 17) % 19) * 0.1;
    particlePositions[i * 3] = Math.cos(angle) * radius;
    particlePositions[i * 3 + 1] = -0.4 + ((i * 13) % 20) * 0.11;
    particlePositions[i * 3 + 2] = Math.sin(angle) * radius;
    particleSeeds[i] = i * 0.73;
  }

  const particleGeo = trackGeo(new THREE.BufferGeometry());
  particleGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(particlePositions, 3)
  );

  const particleMat = trackMat(
    new THREE.PointsMaterial({
      color: '#F5D896',
      size: 0.055,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const dustParticles = new THREE.Points(particleGeo, particleMat);
  group.add(dustParticles);

  // ============================================================================
  // 5. CONTINUOUS FRAME SYNC FUNCTION WITH PHYSICAL MASS & INERTIA
  // ============================================================================
  const syncState = (elapsedSeconds: number) => {
    const openT = state.foldOpen;
    const retractT = state.centerTileRetract;

    // 5A. Restrained Warm Architectural Crack & Vault Light
    plotGlowMat.opacity = THREE.MathUtils.clamp(
      0.48 + state.crackGlow * 0.44,
      0,
      0.92
    );
    goldEmissiveMat.opacity = THREE.MathUtils.clamp(
      0.32 + state.crackGlow * 0.56,
      0,
      0.88
    );
    vaultLight.intensity = state.vaultLightIntensity * 3.6;
    vaultGlowMat.opacity = THREE.MathUtils.clamp(
      state.vaultLightIntensity * 0.86,
      0,
      0.86
    );

    // 5B. Hide fracture petals when map is intact (Stage 1) so ground is 100% flush;
    // As foldOpen progresses (Stage 2 & 3), hide flush apron and fold petals UPWARD (-kin.tiltAngle)
    flushApronMesh.visible = openT <= 0.008;
    shardsContainer.visible = openT > 0.008;
    vaultGroup.visible = openT > 0.008;

    if (shardsContainer.visible) {
      for (let i = 0; i < tectonicShards.length; i++) {
        const shard = tectonicShards[i];
        const kin = evaluateShardKinematics(openT, {
          id: i,
          mass: shard.massFactor,
          delay: shard.staggerDelay,
          maxTiltAngle: shard.maxPitchRad,
          maxLiftY: shard.maxLiftY,
          maxRadialSlide: shard.maxOutwardShift,
        });

        const normRatio =
          shard.maxPitchRad !== 0 ? kin.tiltAngle / shard.maxPitchRad : 0;
        // Negative X rotation lifts the inner (-Z) edge UPWARD into the air like Panel 2 & 3!
        shard.pivot.rotation.x = -kin.tiltAngle;
        shard.pivot.rotation.z = normRatio * shard.maxRollRad;
        shard.pivot.position.set(
          shard.basePos.x + shard.outwardDir.x * kin.radialSlide,
          shard.basePos.y + kin.liftY,
          shard.basePos.z + shard.outwardDir.y * kin.radialSlide
        );
      }
    }

    // 5C. Animate 32 tumbling 3D stone micro-debris chips during Stage 2 fracture
    // (fade down smoothly as Stage 3 building completes its rise)
    const debrisVisibilityFactor =
      openT > 0.03 && retractT < 0.92 ? 1 - retractT * 0.75 : 0;
    debrisMesh.visible = debrisVisibilityFactor > 0.02;
    if (debrisMesh.visible) {
      for (let i = 0; i < debrisCount; i++) {
        const d = debrisSeeds[i];
        const localT = THREE.MathUtils.clamp(
          (openT - d.delay) / (1 - d.delay),
          0,
          1
        );
        const arcY =
          Math.sin(localT * Math.PI) * d.peakHeight + localT * 0.08 + 0.02;
        dummyDebris.position.set(
          d.baseX + d.outX * localT,
          arcY,
          d.baseZ + d.outZ * localT
        );
        dummyDebris.rotation.set(
          localT * d.rotSpeed[0],
          localT * d.rotSpeed[1],
          localT * d.rotSpeed[2]
        );
        const sFactor = localT > 0.01 ? debrisVisibilityFactor : 0.001;
        dummyDebris.scale.set(
          d.scale[0] * sFactor,
          d.scale[1] * sFactor,
          d.scale[2] * sFactor
        );
        dummyDebris.updateMatrix();
        debrisMesh.setMatrixAt(i, dummyDebris.matrix);
      }
      debrisMesh.instanceMatrix.needsUpdate = true;
    }

    // 5D. Central "Nita's Salon" square plot tilts slightly in Stage 2, then retracts
    // smoothly into the foundation chamber as the real Nita's Salon building rises
    centerTileGroup.position.y = -retractT * 1.98;
    centerTileGroup.rotation.x =
      -Math.sin(openT * Math.PI * 0.65) * 0.15 * (1 - retractT);
    centerTileGroup.rotation.z =
      Math.sin(openT * Math.PI * 0.65) * 0.06 * (1 - retractT);
    const tileScale = THREE.MathUtils.lerp(1, 0.72, retractT);
    centerTileGroup.scale.setScalar(tileScale);
    centerTileGroup.visible = retractT < 0.98;

    // 5E. Subtle rising dust motes during fracture & building emergence
    const dustAlpha = openT > 0.05 ? Math.min(1, openT * 1.2) * 0.65 : 0;
    particleMat.opacity = dustAlpha;
    if (dustAlpha > 0.01) {
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const seed = particleSeeds[i];
        const cycleY = ((elapsedSeconds * 0.5 + seed) % 2.3) - 0.3;
        posAttr.setY(i, cycleY);
      }
      posAttr.needsUpdate = true;
    }
  };

  return {
    group,
    state,
    syncState,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
