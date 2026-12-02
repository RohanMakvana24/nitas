import * as THREE from 'three';
import {
  createProceduralNormalMap,
  createSidewalkPavingTexture,
  createSoftContactShadowTexture,
} from './PbrTextures';

export interface NitasSalonBuildingResources {
  group: THREE.Group;
  setRevealProgress: (progress: number) => void;
  dispose: () => void;
}

/**
 * Generates the authentic Fastrack ground-floor fascia signboard texture:
 * Deep satin-black ACM background, subtle brushed metallic sheen,
 * crisp white italic "fastrack" wordmark, and signature orange gazelle emblem.
 */
function createFastrackFasciaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep satin black ACM fascia board
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
    bgGrad.addColorStop(0, '#181A1D');
    bgGrad.addColorStop(0.5, '#0F1012');
    bgGrad.addColorStop(1, '#16181B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 256);

    // Subtle anodized aluminum perimeter trim line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 1016, 248);

    // Crisp white italic "fastrack" dimensional wordmark with subtle depth shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#F9F8F5';
    ctx.font =
      'italic 800 134px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('fastrack', 114, 130);
    ctx.restore();

    // Signature vibrant orange Fastrack wing/gazelle emblem on the right
    ctx.save();
    ctx.translate(828, 128);
    ctx.shadowColor = 'rgba(255, 85, 17, 0.35)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#FF5511';
    ctx.beginPath();
    ctx.moveTo(-56, 22);
    ctx.quadraticCurveTo(-10, -54, 70, -45);
    ctx.quadraticCurveTo(18, -10, 4, 12);
    ctx.quadraticCurveTo(38, 4, 64, 16);
    ctx.quadraticCurveTo(8, 44, -56, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the transparent Fastrack glass storefront overlay texture with
 * subtle exterior sky/tree reflections and the crisp white "40%" promotional decal
 * (allowing the actual 3D retail showroom interior behind the glass to be visible!).
 */
function createFastrackGlassDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 512);

    // Subtle diagonal architectural glass reflection sheen
    const sheen = ctx.createLinearGradient(0, 0, 1024, 512);
    sheen.addColorStop(0, 'rgba(215, 228, 238, 0.08)');
    sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.22)');
    sheen.addColorStop(0.54, 'rgba(200, 214, 224, 0.05)');
    sheen.addColorStop(1, 'rgba(255, 245, 220, 0.14)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 1024, 512);

    // Bold white "40%" promotional window decal in the center glass doors (matching Panel 3)
    ctx.save();
    ctx.shadowColor = 'rgba(18, 12, 8, 0.55)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.font =
      '800 112px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('40%', 512, 305);

    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FLAT OFF', 512, 378);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a semi-transparent architectural reflective glass sheen texture
 * with realistic street-tree foliage reflections and sky horizon gradient,
 * used on the 2nd and 3rd floor curtain-wall glass panes over the 3D interior rooms.
 */
function createArchitecturalGlassReflectionTexture(
  showTreeReflection: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 512);

    // Soft sky & warm interior reflection gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
    skyGrad.addColorStop(0, 'rgba(92, 112, 128, 0.56)');
    skyGrad.addColorStop(0.45, 'rgba(134, 152, 162, 0.34)');
    skyGrad.addColorStop(0.75, 'rgba(96, 104, 92, 0.44)');
    skyGrad.addColorStop(1, 'rgba(48, 56, 44, 0.62)');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Warm interior ceiling cove glow visible through the upper panes
    const warmCove = ctx.createRadialGradient(512, 95, 24, 512, 175, 480);
    warmCove.addColorStop(0, 'rgba(255, 232, 178, 0.44)');
    warmCove.addColorStop(0.55, 'rgba(245, 202, 128, 0.18)');
    warmCove.addColorStop(1, 'rgba(245, 195, 115, 0)');
    ctx.fillStyle = warmCove;
    ctx.fillRect(0, 0, 1024, 512);

    // Realistic organic feathered tree canopy & branch silhouette reflection across the lower glass panes (matching Panel 3!)
    if (showTreeReflection) {
      let seed = 719;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      // Subtle tree branch silhouettes
      ctx.strokeStyle = 'rgba(26, 34, 22, 0.38)';
      ctx.lineCap = 'round';
      for (const tx of [220, 510, 790]) {
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(tx, 512);
        ctx.quadraticCurveTo(tx - 18, 430, tx + 14, 350);
        ctx.stroke();

        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx - 4, 435);
        ctx.lineTo(tx - 58, 375);
        ctx.moveTo(tx + 4, 415);
        ctx.lineTo(tx + 64, 365);
        ctx.stroke();
      }

      // Softly feathered organic foliage clusters
      for (let i = 0; i < 240; i++) {
        const fx = 60 + rand() * 904;
        const fy = 285 + Math.pow(rand(), 0.78) * 225;
        const rx = 14 + rand() * 32;
        const ry = 10 + rand() * 22;
        const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, rx);
        const alpha = 0.08 + rand() * 0.14;
        g.addColorStop(0, `rgba(34, 48, 28, ${alpha.toFixed(3)})`);
        g.addColorStop(1, 'rgba(34, 48, 28, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(fx, fy, rx, ry, (rand() - 0.5) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp diagonal architectural glass specular highlight band
    const spec = ctx.createLinearGradient(110, 0, 830, 512);
    spec.addColorStop(0, 'rgba(255, 255, 255, 0)');
    spec.addColorStop(0.38, 'rgba(255, 255, 255, 0.22)');
    spec.addColorStop(0.49, 'rgba(255, 255, 255, 0.04)');
    spec.addColorStop(0.75, 'rgba(255, 248, 232, 0.14)');
    spec.addColorStop(1, 'rgba(255, 255, 255, 0.03)');
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, 1024, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the 3D metallic "Nita’s Salon" channel-letter textures:
 * 1) `front`: Brushed champagne-gold/titanium metallic letter faces
 * 2) `side`: Dark architectural bronze extruded letter side returns & shadow
 * 3) `halo`: Soft warm architectural LED halo backlight on the ACP wall behind the letters
 */
function createNitasSalonLetterTextures(): {
  front: THREE.CanvasTexture;
  side: THREE.CanvasTexture;
  halo: THREE.CanvasTexture;
} {
  const fontSpec =
    '700 132px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

  // 1. Halo Backlight Texture
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 1024;
  haloCanvas.height = 256;
  const hCtx = haloCanvas.getContext('2d');
  if (hCtx) {
    hCtx.clearRect(0, 0, 1024, 256);
    hCtx.font = fontSpec;
    hCtx.textAlign = 'center';
    hCtx.textBaseline = 'middle';
    hCtx.shadowColor = 'rgba(248, 194, 102, 0.85)';
    hCtx.shadowBlur = 28;
    hCtx.fillStyle = 'rgba(235, 182, 92, 0.65)';
    hCtx.fillText('Nita’s Salon', 512, 130);
  }
  const halo = new THREE.CanvasTexture(haloCanvas);
  halo.colorSpace = THREE.SRGBColorSpace;

  // 2. Dark Bronze Extruded Side Return Texture
  const sideCanvas = document.createElement('canvas');
  sideCanvas.width = 1024;
  sideCanvas.height = 256;
  const sCtx = sideCanvas.getContext('2d');
  if (sCtx) {
    sCtx.clearRect(0, 0, 1024, 256);
    sCtx.font = fontSpec;
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.shadowColor = 'rgba(18, 15, 10, 0.55)';
    sCtx.shadowBlur = 8;
    sCtx.shadowOffsetY = 5;
    sCtx.fillStyle = '#3A3122';
    sCtx.fillText('Nita’s Salon', 514, 134);
  }
  const side = new THREE.CanvasTexture(sideCanvas);
  side.colorSpace = THREE.SRGBColorSpace;

  // 3. Brushed Champagne-Titanium Metallic Front Face Texture
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 1024;
  frontCanvas.height = 256;
  const fCtx = frontCanvas.getContext('2d');
  if (fCtx) {
    fCtx.clearRect(0, 0, 1024, 256);
    fCtx.font = fontSpec;
    fCtx.textAlign = 'center';
    fCtx.textBaseline = 'middle';

    const metalGrad = fCtx.createLinearGradient(0, 62, 0, 196);
    metalGrad.addColorStop(0, '#FFFDF9');
    metalGrad.addColorStop(0.38, '#EFE5CE');
    metalGrad.addColorStop(0.52, '#C8B48A');
    metalGrad.addColorStop(0.78, '#F4EAD6');
    metalGrad.addColorStop(1, '#DFCFA8');
    fCtx.fillStyle = metalGrad;
    fCtx.fillText('Nita’s Salon', 512, 130);

    // Crisp specular top-edge bevel highlight on letters
    fCtx.strokeStyle = 'rgba(255, 253, 248, 0.72)';
    fCtx.lineWidth = 2.2;
    fCtx.strokeText('Nita’s Salon', 512, 129);
  }
  const front = new THREE.CanvasTexture(frontCanvas);
  front.colorSpace = THREE.SRGBColorSpace;

  return { front, side, halo };
}

/**
 * Generates the right-bay commercial signage boards texture (matching the pink/magenta
 * and white/navy multi-tenant boards visible on the right bay of the real building in Panel 3).
 */
function createRightBaySignageTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Dark frame backing
    ctx.fillStyle = '#2A2C2E';
    ctx.fillRect(0, 0, 512, 384);

    // Upper pastel pink/magenta commercial board
    const pinkGrad = ctx.createLinearGradient(0, 0, 512, 180);
    pinkGrad.addColorStop(0, '#E6BED2');
    pinkGrad.addColorStop(0.5, '#F5DFEA');
    pinkGrad.addColorStop(1, '#D8A6BF');
    ctx.fillStyle = pinkGrad;
    ctx.fillRect(10, 10, 492, 172);

    ctx.fillStyle = '#6A234C';
    ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BRIDAL & BEAUTY', 256, 82);
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CARE STUDIO · RAJKOT', 256, 132);

    // Lower white & navy commercial board
    ctx.fillStyle = '#F4F2EE';
    ctx.fillRect(10, 196, 492, 178);
    ctx.fillStyle = '#264478';
    ctx.fillRect(24, 216, 148, 56);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ATELIER', 98, 252);

    ctx.fillStyle = '#242628';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KOTECHA CHOWK', 334, 252);

    // Subtle horizontal shutter ribs on lower strip
    ctx.strokeStyle = 'rgba(120, 122, 126, 0.28)';
    ctx.lineWidth = 3;
    for (let y = 296; y < 366; y += 14) {
      ctx.beginPath();
      ctx.moveTo(22, y);
      ctx.lineTo(490, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reconstructs the actual Nita’s Salon multi-storey commercial building in Rajkot
 * with photorealistic 3D architectural relief matching Panel 3:
 * - Individual 3D bevelled ACP cladding cassette panels over recessed dark shadow joints
 * - 3D interior salon & Fastrack showroom rooms visible behind reflective `MeshPhysicalMaterial` glass
 * - 3D extruded dark-anodized aluminum window frames, mullions, transoms, and stone sills
 * - Multi-layer 3D metallic "Nita’s Salon" channel lettering with brushed champagne-gold finish & halo glow
 * - Projecting 3D Fastrack ACM fascia signbox with soffit downlights and 4-panel glass doors ("40%" decal)
 * - 14-step granite exterior staircase on the left with steel handrails leading to the recessed 1st-floor walnut entrance door
 * - Recessed right-side multi-storey bay with 3D glass-railing terrace balcony, commercial signage boards, and navy fascia
 */
export function createNitasSalonBuilding(
  maxAnisotropy: number,
  enableShadows: boolean
): NitasSalonBuildingResources {
  const group = new THREE.Group();
  const riseContainer = new THREE.Group();
  group.add(riseContainer);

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

  // Shared PBR Normal & Paving Maps
  const concreteNormalMap = trackTex(
    createProceduralNormalMap(128, 1.6, 'concrete')
  );
  const metalNormalMap = trackTex(
    createProceduralNormalMap(64, 1.2, 'brushed-metal')
  );
  const pavingTex = trackTex(createSidewalkPavingTexture(maxAnisotropy));
  pavingTex.repeat.set(3, 3);
  const rectShadowTex = trackTex(createSoftContactShadowTexture('rect'));

  // ============================================================================
  // 1. ARCHITECTURAL PBR MATERIALS
  // ============================================================================
  // Off-white / warm ivory ACP (Aluminum Composite Panel) exterior cassette material
  const acpCladdingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#ECE7DC',
      roughness: 0.38,
      metalness: 0.1,
      clearcoat: 0.18,
      clearcoatRoughness: 0.42,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
    })
  );

  // Slightly warmer cream ACP cassette tone for subtle architectural panel variation
  const acpCladdingAltMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#E6E0D4',
      roughness: 0.4,
      metalness: 0.1,
      clearcoat: 0.16,
      clearcoatRoughness: 0.45,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
    })
  );

  // Dark recessed reveal channel / shadow-joint substrate behind the 3D ACP cassettes
  const acpRecessShadowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#2E2D2A',
      roughness: 0.82,
      metalness: 0.12,
    })
  );

  // Textured architectural grey concrete for the right recessed bay & structural beams
  const darkConcreteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#525456',
      roughness: 0.78,
      metalness: 0.06,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
    })
  );

  // Honed grey granite for the 14 exterior staircase steps & window sills
  const stairStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#C8C3B8',
      roughness: 0.58,
      metalness: 0.06,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.3, 0.3),
    })
  );

  // Anodized dark charcoal aluminum for 3D window frames, mullions, and staircase railings
  const darkAnodizedMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1A1C1E',
      roughness: 0.28,
      metalness: 0.82,
      normalMap: metalNormalMap,
      normalScale: new THREE.Vector2(0.2, 0.2),
    })
  );

  // Brushed stainless steel / brass hardware accents
  const brushedBrassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#DFC484',
      roughness: 0.24,
      metalness: 0.88,
      clearcoat: 0.5,
      normalMap: metalNormalMap,
    })
  );

  // Rich walnut timber for the 1st-floor salon entrance door & interior cabinetry
  const walnutWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#3D2718',
      roughness: 0.46,
      metalness: 0.06,
    })
  );

  // Restrained warm architectural edge illumination strip (matching Panel 3's warm perimeter accent)
  const warmArchitecturalEdgeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#F5CF82',
      transparent: true,
      opacity: 0.78,
    })
  );

  // ============================================================================
  // 2. MAIN LEFT/CENTER ARCHITECTURAL VOLUME (Nita's Salon + Fastrack + Left Stairs)
  // Spans x in [-1.62, +0.74] (width = 2.36, centered at mainX = -0.44)
  // Height = 3.68, Depth = 2.28 (z in [-1.14, +1.14])
  // ============================================================================
  const mainX = -0.44;
  const mainW = 2.36;
  const mainH = 3.68;
  const mainD = 2.28;
  const frontZ = mainD / 2; // +1.14

  // Structural shadow-joint core block (slightly inset so 3D ACP cassettes project in front of it)
  const mainCoreGeo = trackGeo(
    new THREE.BoxGeometry(mainW - 0.03, mainH - 0.02, mainD - 0.03)
  );
  const mainCoreMesh = new THREE.Mesh(mainCoreGeo, acpRecessShadowMat);
  mainCoreMesh.position.set(mainX, mainH / 2, -0.01);
  mainCoreMesh.castShadow = enableShadows;
  mainCoreMesh.receiveShadow = enableShadows;
  riseContainer.add(mainCoreMesh);

  // Left & Back exterior elevation ACP cladding walls with physical horizontal reveal joints
  const sidePanelDepth = (mainD - 0.06) / 3;
  const sideBandHeights = [
    { y0: 0.02, y1: 1.04 },
    { y0: 1.06, y1: 2.02 },
    { y0: 2.04, y1: 2.52 },
    { y0: 2.54, y1: 3.03 },
    { y0: 3.05, y1: 3.35 },
    { y0: 3.37, y1: 3.67 },
  ];
  const leftWallX = mainX - mainW / 2;
  sideBandHeights.forEach((band, bIdx) => {
    const bh = band.y1 - band.y0;
    const by = (band.y0 + band.y1) / 2;
    for (let s = 0; s < 3; s++) {
      const sz = -mainD / 2 + 0.03 + (s + 0.5) * sidePanelDepth;
      const cassetteGeo = trackGeo(
        new THREE.BoxGeometry(0.035, bh - 0.014, sidePanelDepth - 0.016)
      );
      const cassette = new THREE.Mesh(
        cassetteGeo,
        (bIdx + s) % 2 === 0 ? acpCladdingMat : acpCladdingAltMat
      );
      cassette.position.set(leftWallX, by, sz);
      cassette.castShadow = enableShadows;
      cassette.receiveShadow = enableShadows;
      riseContainer.add(cassette);
    }
  });

  // Front Elevation: 4-Column Individual 3D Bevelled ACP Cassette Panels
  // Column X bounds across mainW (2.36m total, 0.59m per column):
  // Col 0 (leftmost, over stairs/door): [-1.62, -1.03]
  // Col 1: [-1.03, -0.44]
  // Col 2: [-0.44, +0.15]
  // Col 3: [+0.15, +0.74]
  const colWidth = mainW / 4; // 0.59
  const jointGap = 0.018;
  const cassetteThickness = 0.038;

  const addFrontAcpCassetteRow = (
    yBottom: number,
    yTop: number,
    startCol = 0,
    endCol = 4
  ) => {
    const h = yTop - yBottom - jointGap;
    const cy = (yBottom + yTop) / 2;
    for (let c = startCol; c < endCol; c++) {
      const cx = mainX - mainW / 2 + (c + 0.5) * colWidth;
      const w = colWidth - jointGap;
      const cGeo = trackGeo(new THREE.BoxGeometry(w, h, cassetteThickness));
      const cMesh = new THREE.Mesh(
        cGeo,
        (c + Math.round(yBottom * 2)) % 2 === 0
          ? acpCladdingMat
          : acpCladdingAltMat
      );
      cMesh.position.set(cx, cy, frontZ);
      cMesh.castShadow = enableShadows;
      cMesh.receiveShadow = enableShadows;
      riseContainer.add(cMesh);
    }
  };

  // Top Parapet Crown (2 rows of 4 individual 3D ACP cassette panels: y = 3.04..3.36 and 3.36..3.68)
  addFrontAcpCassetteRow(3.36, 3.68, 0, 4);
  addFrontAcpCassetteRow(3.04, 3.36, 0, 4);

  // Central Signage Spandrel Band (4 individual 3D ACP cassette panels behind "Nita's Salon": y = 2.03..2.53)
  addFrontAcpCassetteRow(2.03, 2.53, 0, 4);

  // Outer Left Structural Pier & Dividing Pier between Main Facade and Right Bay (full-height 3D ACP pilasters)
  const leftOuterPierGeo = trackGeo(new THREE.BoxGeometry(0.11, mainH, 0.055));
  const leftOuterPier = new THREE.Mesh(leftOuterPierGeo, acpCladdingMat);
  leftOuterPier.position.set(mainX - mainW / 2 + 0.045, mainH / 2, frontZ + 0.008);
  leftOuterPier.castShadow = enableShadows;

  const centerDividingPier = new THREE.Mesh(leftOuterPierGeo, acpCladdingMat);
  centerDividingPier.position.set(
    mainX + mainW / 2 - 0.045,
    mainH / 2,
    frontZ + 0.008
  );
  centerDividingPier.castShadow = enableShadows;

  const roofCopingBeamGeo = trackGeo(
    new THREE.BoxGeometry(mainW + 0.04, 0.065, 0.08)
  );
  const roofCopingBeam = new THREE.Mesh(roofCopingBeamGeo, acpCladdingMat);
  roofCopingBeam.position.set(mainX, mainH - 0.02, frontZ + 0.015);
  riseContainer.add(leftOuterPier, centerDividingPier, roofCopingBeam);

  // Restrained Warm Architectural Edge Strips outlining the main portal frame (matching Panel 3)
  const vEdgeStripGeo = trackGeo(new THREE.BoxGeometry(0.018, mainH, 0.018));
  const leftGoldEdge = new THREE.Mesh(vEdgeStripGeo, warmArchitecturalEdgeMat);
  leftGoldEdge.position.set(mainX - mainW / 2 - 0.006, mainH / 2, frontZ + 0.018);

  const rightGoldEdge = new THREE.Mesh(vEdgeStripGeo, warmArchitecturalEdgeMat);
  rightGoldEdge.position.set(mainX + mainW / 2 + 0.006, mainH / 2, frontZ + 0.018);

  const topGoldEdgeGeo = trackGeo(
    new THREE.BoxGeometry(mainW + 0.03, 0.018, 0.018)
  );
  const topGoldEdge = new THREE.Mesh(topGoldEdgeGeo, warmArchitecturalEdgeMat);
  topGoldEdge.position.set(mainX, mainH + 0.006, frontZ + 0.018);
  riseContainer.add(leftGoldEdge, rightGoldEdge, topGoldEdge);

  // ============================================================================
  // 3. 3RD-FLOOR 4-PANE RIBBON WINDOW WITH 3D INTERIOR ROOM & 3D ALUMINUM MULLIONS
  // Spans x in [-1.51, +0.63] (width = 2.14, centered at mainX = -0.44), y in [2.54, 3.03]
  // ============================================================================
  const upperWinW = 2.14;
  const upperWinH = 0.49;
  const upperWinY = 2.785;

  // Recessed 3D Upper Salon Room behind the ribbon window
  const upperRoomBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#463E33',
      roughness: 0.7,
      emissive: new THREE.Color('#D6A85A'),
      emissiveIntensity: 0.22,
    })
  );
  const upperRoomBackGeo = trackGeo(
    new THREE.PlaneGeometry(upperWinW - 0.04, upperWinH - 0.04)
  );
  const upperRoomBack = new THREE.Mesh(upperRoomBackGeo, upperRoomBackMat);
  upperRoomBack.position.set(mainX, upperWinY, frontZ - 0.26);
  riseContainer.add(upperRoomBack);

  // Warm linear LED ceiling cove strips inside the 3rd-floor room
  const coveStripMat = trackMat(
    new THREE.MeshBasicMaterial({ color: '#FFE6B0' })
  );
  const upperCoveGeo = trackGeo(new THREE.BoxGeometry(upperWinW - 0.2, 0.02, 0.04));
  const upperCove = new THREE.Mesh(upperCoveGeo, coveStripMat);
  upperCove.position.set(mainX, upperWinY + upperWinH / 2 - 0.04, frontZ - 0.14);
  riseContainer.add(upperCove);

  // Physical reflective architectural glass for the 3rd-floor ribbon window
  const upperGlassTex = trackTex(
    createArchitecturalGlassReflectionTexture(false)
  );
  upperGlassTex.anisotropy = maxAnisotropy;
  const upperGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: upperGlassTex,
      color: '#B8C8D2',
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.78,
    })
  );
  const upperGlassGeo = trackGeo(new THREE.PlaneGeometry(upperWinW, upperWinH));
  const upperGlassMesh = new THREE.Mesh(upperGlassGeo, upperGlassMat);
  upperGlassMesh.position.set(mainX, upperWinY, frontZ + 0.006);
  riseContainer.add(upperGlassMesh);

  // 3D Extruded Dark-Anodized Aluminum Perimeter Frame & 3 Vertical Mullions (4 panes)
  const upperHFrameGeo = trackGeo(
    new THREE.BoxGeometry(upperWinW + 0.04, 0.028, 0.045)
  );
  const upperTopFrame = new THREE.Mesh(upperHFrameGeo, darkAnodizedMetalMat);
  upperTopFrame.position.set(mainX, upperWinY + upperWinH / 2, frontZ + 0.014);
  const upperBotFrame = new THREE.Mesh(upperHFrameGeo, stairStoneMat);
  upperBotFrame.position.set(mainX, upperWinY - upperWinH / 2, frontZ + 0.02);
  riseContainer.add(upperTopFrame, upperBotFrame);

  const upperVMullionGeo = trackGeo(
    new THREE.BoxGeometry(0.026, upperWinH, 0.042)
  );
  for (let m = 0; m <= 4; m++) {
    const mx = mainX - upperWinW / 2 + (m / 4) * upperWinW;
    const mullion = new THREE.Mesh(upperVMullionGeo, darkAnodizedMetalMat);
    mullion.position.set(mx, upperWinY, frontZ + 0.014);
    mullion.castShadow = enableShadows;
    riseContainer.add(mullion);
  }

  // ============================================================================
  // 4. 3D EXTRUDED METALLIC "NITA’S SALON" CHANNEL LETTER SIGNAGE (y = 2.28)
  // Mounted on the 4-panel ACP spandrel band with halo backlight, bronze side
  // returns, and brushed champagne-titanium 3D front letter faces.
  // ============================================================================
  const letterTextures = createNitasSalonLetterTextures();
  trackTex(letterTextures.front);
  trackTex(letterTextures.side);
  trackTex(letterTextures.halo);
  letterTextures.front.anisotropy = maxAnisotropy;
  letterTextures.side.anisotropy = maxAnisotropy;

  const signW = 2.12;
  const signH = 0.5;
  const signX = mainX + 0.03;
  const signY = 2.28;
  const signPlaneGeo = trackGeo(new THREE.PlaneGeometry(signW, signH));

  // Layer 1: Warm architectural halo glow on the ACP cladding face
  const haloMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: letterTextures.halo,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const haloMesh = new THREE.Mesh(signPlaneGeo, haloMat);
  haloMesh.position.set(signX, signY, frontZ + 0.022);
  riseContainer.add(haloMesh);

  // Layer 2 & 3: Stacked 3D dark-bronze side return layers creating physical letter depth
  const sideReturnMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: letterTextures.side,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.42,
      metalness: 0.68,
    })
  );
  for (const zOffset of [0.028, 0.036, 0.044]) {
    const returnLayer = new THREE.Mesh(signPlaneGeo, sideReturnMat);
    returnLayer.position.set(signX, signY, frontZ + zOffset);
    riseContainer.add(returnLayer);
  }

  // Layer 4: Brushed Champagne-Titanium 3D Front Letter Face at z = frontZ + 0.052
  const frontLetterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: letterTextures.front,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.18,
      metalness: 0.55,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      emissive: new THREE.Color('#F2D492'),
      emissiveMap: letterTextures.front,
      emissiveIntensity: 0.22,
    })
  );
  const frontLetterMesh = new THREE.Mesh(signPlaneGeo, frontLetterMat);
  frontLetterMesh.position.set(signX, signY, frontZ + 0.052);
  frontLetterMesh.castShadow = enableShadows;
  riseContainer.add(frontLetterMesh);

  // ============================================================================
  // 5. 2ND-FLOOR EXPANSIVE 3x2 MULLIONED SALON CURTAIN WALL & 3D SALON INTERIOR
  // Positioned to the right of the 1st/2nd-floor salon entrance door:
  // Spans x in [-0.98, +0.64] (width = 1.62, centered at winX = -0.17), y in [1.06, 2.02]
  // ============================================================================
  const mainWinX = -0.17;
  const mainWinW = 1.62;
  const mainWinH = 0.96;
  const mainWinY = 1.54;

  // 5A. Actual 3D Salon Interior Room recessed behind the 2nd-floor glass curtain wall!
  const salonInteriorGroup = new THREE.Group();
  salonInteriorGroup.position.set(mainWinX, mainWinY, frontZ - 0.28);
  riseContainer.add(salonInteriorGroup);

  const salonBackWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#5C5242',
      roughness: 0.65,
      emissive: new THREE.Color('#D4A359'),
      emissiveIntensity: 0.18,
    })
  );
  const salonBackWallGeo = trackGeo(
    new THREE.BoxGeometry(mainWinW - 0.04, mainWinH - 0.04, 0.04)
  );
  const salonBackWall = new THREE.Mesh(salonBackWallGeo, salonBackWallMat);
  salonBackWall.position.set(0, 0, -0.14);
  salonInteriorGroup.add(salonBackWall);

  // 3 Illuminated Salon Styling Stations (mirrors + warm vanity lights + walnut counters) inside the 2nd floor
  const mirrorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#FFE8B8',
      roughness: 0.1,
      metalness: 0.9,
      emissive: new THREE.Color('#F2C26B'),
      emissiveIntensity: 0.45,
    })
  );
  const stationMirrorGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.42, 0.02));
  const stationShelfGeo = trackGeo(new THREE.BoxGeometry(0.34, 0.04, 0.14));
  const ceilingLightGeo = trackGeo(new THREE.BoxGeometry(0.38, 0.02, 0.06));

  for (const sx of [-0.52, 0.0, 0.52]) {
    const mirror = new THREE.Mesh(stationMirrorGeo, mirrorMat);
    mirror.position.set(sx, -0.04, -0.11);
    const shelf = new THREE.Mesh(stationShelfGeo, walnutWoodMat);
    shelf.position.set(sx, -0.28, -0.06);
    const ceilingStrip = new THREE.Mesh(ceilingLightGeo, coveStripMat);
    ceilingStrip.position.set(sx, mainWinH / 2 - 0.05, 0.06);
    salonInteriorGroup.add(mirror, shelf, ceilingStrip);
  }

  // 5B. Physical Reflective Architectural Glass with Tree Foliage & Sky Reflections
  const mainGlassTex = trackTex(
    createArchitecturalGlassReflectionTexture(true)
  );
  mainGlassTex.anisotropy = maxAnisotropy;
  const mainGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: mainGlassTex,
      color: '#A8B8B2',
      roughness: 0.07,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.74,
    })
  );
  const mainGlassGeo = trackGeo(new THREE.PlaneGeometry(mainWinW, mainWinH));
  const mainGlassMesh = new THREE.Mesh(mainGlassGeo, mainGlassMat);
  mainGlassMesh.position.set(mainWinX, mainWinY, frontZ + 0.008);
  riseContainer.add(mainGlassMesh);

  // 5C. 3D Extruded Aluminum Perimeter Window Frame, 2 Vertical Mullions, 1 Horizontal Transom & Stone Sill
  const mainWinHFrameGeo = trackGeo(
    new THREE.BoxGeometry(mainWinW + 0.05, 0.032, 0.052)
  );
  const mainWinTopFrame = new THREE.Mesh(mainWinHFrameGeo, darkAnodizedMetalMat);
  mainWinTopFrame.position.set(
    mainWinX,
    mainWinY + mainWinH / 2,
    frontZ + 0.016
  );

  // Horizontal middle transom dividing upper and lower glass rows (3x2 grid)
  const mainWinTransomGeo = trackGeo(
    new THREE.BoxGeometry(mainWinW, 0.026, 0.044)
  );
  const mainWinTransom = new THREE.Mesh(
    mainWinTransomGeo,
    darkAnodizedMetalMat
  );
  mainWinTransom.position.set(mainWinX, mainWinY, frontZ + 0.015);

  // Projecting granite window sill at the base of the 2nd-floor window
  const mainWinSillGeo = trackGeo(
    new THREE.BoxGeometry(mainWinW + 0.06, 0.038, 0.07)
  );
  const mainWinSill = new THREE.Mesh(mainWinSillGeo, stairStoneMat);
  mainWinSill.position.set(mainWinX, mainWinY - mainWinH / 2, frontZ + 0.022);
  mainWinSill.castShadow = enableShadows;
  riseContainer.add(mainWinTopFrame, mainWinTransom, mainWinSill);

  // 4 Vertical 3D Aluminum Frame & Mullion Bars (3 columns)
  const mainWinVMullionGeo = trackGeo(
    new THREE.BoxGeometry(0.03, mainWinH, 0.048)
  );
  for (let c = 0; c <= 3; c++) {
    const mx = mainWinX - mainWinW / 2 + (c / 3) * mainWinW;
    const vBar = new THREE.Mesh(mainWinVMullionGeo, darkAnodizedMetalMat);
    vBar.position.set(mx, mainWinY, frontZ + 0.016);
    vBar.castShadow = enableShadows;
    riseContainer.add(vBar);
  }

  // ============================================================================
  // 6. LEFT EXTERNAL GRANITE STAIRCASE & RECESSED 1ST-FLOOR SALON ENTRANCE DOOR
  // Positioned in the leftmost column (x = -1.30, width = 0.54)
  // ============================================================================
  const stairX = -1.30;
  const stairW = 0.54;

  // Recessed 1st-floor entrance alcove & panelled dark walnut door (y = 1.05 to 1.98)
  const doorRecessWallsGeo = trackGeo(new THREE.BoxGeometry(0.5, 0.94, 0.04));
  const doorRecessMesh = new THREE.Mesh(doorRecessWallsGeo, acpRecessShadowMat);
  doorRecessMesh.position.set(stairX, 1.52, frontZ - 0.005);
  riseContainer.add(doorRecessMesh);

  // Walnut timber entrance door leaf with warm wood grain tone & brass hardware
  const warmWalnutDoorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#52341E',
      roughness: 0.42,
      metalness: 0.08,
      emissive: new THREE.Color('#7A4820'),
      emissiveIntensity: 0.18,
    })
  );
  const doorLeafGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.74, 0.035));
  const doorLeafMesh = new THREE.Mesh(doorLeafGeo, warmWalnutDoorMat);
  doorLeafMesh.position.set(stairX, 1.43, frontZ + 0.014);
  riseContainer.add(doorLeafMesh);

  // Raised timber door panels for realistic architectural relief
  const doorPanelGeo = trackGeo(new THREE.BoxGeometry(0.3, 0.26, 0.016));
  const upperDoorPanel = new THREE.Mesh(doorPanelGeo, walnutWoodMat);
  upperDoorPanel.position.set(stairX, 1.59, frontZ + 0.028);
  const lowerDoorPanel = new THREE.Mesh(doorPanelGeo, walnutWoodMat);
  lowerDoorPanel.position.set(stairX, 1.26, frontZ + 0.028);
  riseContainer.add(upperDoorPanel, lowerDoorPanel);

  // Brass vertical door handle
  const doorHandleGeo = trackGeo(
    new THREE.CylinderGeometry(0.01, 0.01, 0.24, 10)
  );
  const doorHandle = new THREE.Mesh(doorHandleGeo, brushedBrassMat);
  doorHandle.position.set(stairX + 0.13, 1.42, frontZ + 0.042);
  riseContainer.add(doorHandle);

  // Illuminated glass transom window above the walnut entrance door
  const transomMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FCE2A6',
      roughness: 0.2,
      emissive: new THREE.Color('#F5B84E'),
      emissiveIntensity: 0.65,
    })
  );
  const transomGeo = trackGeo(new THREE.PlaneGeometry(0.42, 0.13));
  const transomMesh = new THREE.Mesh(transomGeo, transomMat);
  transomMesh.position.set(stairX, 1.88, frontZ + 0.024);
  riseContainer.add(transomMesh);

  // 14 Individual Bevelled Granite Steps, Darker Risers & Twin Side Stringer Walls
  const stepCount = 14;
  const stairTotalHeight = 1.05;
  const stairTotalRun = 0.74;
  const treadDepth = stairTotalRun / stepCount + 0.018;
  const treadThickness = 0.024;

  const treadGeo = trackGeo(
    new THREE.BoxGeometry(stairW - 0.04, treadThickness, treadDepth)
  );
  const riserBodyGeo = trackGeo(
    new THREE.BoxGeometry(
      stairW - 0.05,
      stairTotalHeight / stepCount,
      stairTotalRun / stepCount
    )
  );

  for (let s = 0; s < stepCount; s++) {
    const frac = (s + 0.5) / stepCount;
    const stepTopY = ((s + 1) / stepCount) * stairTotalHeight;
    const stepZ = frontZ + stairTotalRun * (1 - frac) + 0.05;

    // Structural step riser mass
    const riserBody = new THREE.Mesh(riserBodyGeo, darkConcreteMat);
    riserBody.position.set(stairX, stepTopY / 2, stepZ);
    riserBody.scale.y = s + 1;
    riserBody.castShadow = enableShadows;
    riserBody.receiveShadow = enableShadows;
    riseContainer.add(riserBody);

    // Projecting honed granite bullnose tread plate on top of each step
    const tread = new THREE.Mesh(treadGeo, stairStoneMat);
    tread.position.set(stairX, stepTopY + treadThickness / 2, stepZ + 0.008);
    tread.castShadow = enableShadows;
    tread.receiveShadow = enableShadows;
    riseContainer.add(tread);
  }

  // Top landing slab outside the 1st-floor walnut door
  const landingGeo = trackGeo(new THREE.BoxGeometry(stairW, 0.06, 0.14));
  const landingMesh = new THREE.Mesh(landingGeo, stairStoneMat);
  landingMesh.position.set(stairX, stairTotalHeight + 0.01, frontZ + 0.02);
  riseContainer.add(landingMesh);

  // Twin Left & Right Powder-Coated Black Steel Staircase Handrails, Intermediate Rails & Posts
  const railLength = Math.hypot(stairTotalHeight, stairTotalRun);
  const railAngle = Math.atan2(stairTotalHeight, stairTotalRun);
  const topRailGeo = trackGeo(
    new THREE.BoxGeometry(0.024, 0.028, railLength + 0.12)
  );
  const midRailGeo = trackGeo(
    new THREE.BoxGeometry(0.014, 0.014, railLength + 0.08)
  );
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 10));
  const stringerCurbGeo = trackGeo(
    new THREE.BoxGeometry(0.035, 0.08, railLength + 0.08)
  );

  for (const side of [-1, 1]) {
    const rx = stairX + side * (stairW / 2 - 0.018);

    // Sloped granite side stringer curb
    const stringer = new THREE.Mesh(stringerCurbGeo, stairStoneMat);
    stringer.position.set(
      rx,
      stairTotalHeight / 2 + 0.02,
      frontZ + stairTotalRun / 2 + 0.05
    );
    stringer.rotation.x = railAngle;
    riseContainer.add(stringer);

    // Top steel handrail
    const topRail = new THREE.Mesh(topRailGeo, darkAnodizedMetalMat);
    topRail.position.set(
      rx,
      stairTotalHeight / 2 + 0.33,
      frontZ + stairTotalRun / 2 + 0.05
    );
    topRail.rotation.x = railAngle;
    topRail.castShadow = enableShadows;
    riseContainer.add(topRail);

    // Two parallel intermediate safety rails
    for (const midOffset of [0.14, 0.23]) {
      const midRail = new THREE.Mesh(midRailGeo, darkAnodizedMetalMat);
      midRail.position.set(
        rx,
        stairTotalHeight / 2 + midOffset,
        frontZ + stairTotalRun / 2 + 0.05
      );
      midRail.rotation.x = railAngle;
      riseContainer.add(midRail);
    }

    // 5 Vertical Baluster Posts along each side
    for (let p = 0; p <= 4; p++) {
      const pf = p / 4;
      const post = new THREE.Mesh(postGeo, darkAnodizedMetalMat);
      post.position.set(
        rx,
        pf * stairTotalHeight + 0.17,
        frontZ + (1 - pf) * stairTotalRun + 0.05
      );
      riseContainer.add(post);
    }
  }

  // ============================================================================
  // 7. GROUND FLOOR — FASTRACK SHOWROOM, 3D RETAIL INTERIOR & ACM SIGNBOX
  // Spans x in [-1.00, +0.72] (width = 1.72, centered at fastrackX = -0.14), y in [0.02, 1.05]
  // ============================================================================
  const fastrackX = -0.14;
  const fastrackW = 1.72;
  const storeH = 0.75;
  const storeY = 0.395;

  // 7A. Projecting 3D Satin-Black ACM Fascia Signbox with "fastrack" & Orange Gazelle Emblem
  const fastrackFasciaTex = trackTex(createFastrackFasciaTexture());
  fastrackFasciaTex.anisotropy = maxAnisotropy;
  const fastrackFasciaFrontMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: fastrackFasciaTex,
      roughness: 0.22,
      metalness: 0.25,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    })
  );
  const fastrackFasciaGeo = trackGeo(
    new THREE.BoxGeometry(fastrackW, 0.28, 0.16)
  );
  const fastrackFasciaMesh = new THREE.Mesh(fastrackFasciaGeo, [
    darkAnodizedMetalMat,
    darkAnodizedMetalMat,
    darkAnodizedMetalMat,
    darkAnodizedMetalMat,
    fastrackFasciaFrontMat,
    darkAnodizedMetalMat,
  ]);
  fastrackFasciaMesh.position.set(fastrackX, 0.91, frontZ + 0.07);
  fastrackFasciaMesh.castShadow = enableShadows;
  riseContainer.add(fastrackFasciaMesh);

  // 4 Warm Recessed Soffit Downlights on the underside of the Fastrack canopy
  const downlightDiscGeo = trackGeo(new THREE.CircleGeometry(0.032, 12));
  downlightDiscGeo.rotateX(Math.PI / 2);
  for (let d = 0; d < 4; d++) {
    const dx = fastrackX - 0.58 + d * 0.386;
    const disc = new THREE.Mesh(downlightDiscGeo, coveStripMat);
    disc.position.set(dx, 0.768, frontZ + 0.08);
    riseContainer.add(disc);
  }

  // 7B. Actual 3D Fastrack Retail Showroom Interior behind the glass doors!
  const showroomGroup = new THREE.Group();
  showroomGroup.position.set(fastrackX, storeY, frontZ - 0.32);
  riseContainer.add(showroomGroup);

  const showroomBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#3D2818',
      roughness: 0.6,
      emissive: new THREE.Color('#E69C42'),
      emissiveIntensity: 0.32,
    })
  );
  const showroomBackGeo = trackGeo(
    new THREE.BoxGeometry(fastrackW - 0.06, storeH - 0.02, 0.04)
  );
  const showroomBack = new THREE.Mesh(showroomBackGeo, showroomBackMat);
  showroomBack.position.set(0, 0, -0.18);
  showroomGroup.add(showroomBack);

  // 3D Retail Display Counters & Illuminated Wall Shelving Bays inside Fastrack
  const retailCounterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#221811',
      roughness: 0.4,
      metalness: 0.15,
    })
  );
  const displayCaseGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFE3B0',
      roughness: 0.2,
      emissive: new THREE.Color('#FFBA58'),
      emissiveIntensity: 0.65,
    })
  );
  const counterBaseGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.24, 0.18));
  const counterGlassTopGeo = trackGeo(new THREE.BoxGeometry(0.4, 0.08, 0.16));
  const wallShelfUnitGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.48, 0.06));

  for (const side of [-1, 1]) {
    const cx = side * 0.46;
    const counterBase = new THREE.Mesh(counterBaseGeo, retailCounterMat);
    counterBase.position.set(cx, -0.23, 0.02);
    const counterTop = new THREE.Mesh(counterGlassTopGeo, displayCaseGlowMat);
    counterTop.position.set(cx, -0.08, 0.02);
    const wallShelf = new THREE.Mesh(wallShelfUnitGeo, displayCaseGlowMat);
    wallShelf.position.set(side * 0.56, 0.04, -0.13);
    showroomGroup.add(counterBase, counterTop, wallShelf);
  }

  // Center illuminated feature display pillar inside Fastrack
  const centerTotemGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.52, 0.08));
  const centerTotem = new THREE.Mesh(centerTotemGeo, displayCaseGlowMat);
  centerTotem.position.set(0, 0.02, -0.12);
  showroomGroup.add(centerTotem);

  // 7C. Fastrack 4-Panel Glass Storefront with "40%" Decal & 3D Anodized Door Frames
  const fastrackGlassTex = trackTex(createFastrackGlassDecalTexture());
  fastrackGlassTex.anisotropy = maxAnisotropy;
  const fastrackGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: fastrackGlassTex,
      color: '#FFF6E8',
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.72,
    })
  );
  const fastrackGlassGeo = trackGeo(
    new THREE.PlaneGeometry(fastrackW - 0.06, storeH)
  );
  const fastrackGlassMesh = new THREE.Mesh(fastrackGlassGeo, fastrackGlassMat);
  fastrackGlassMesh.position.set(fastrackX, storeY, frontZ + 0.01);
  riseContainer.add(fastrackGlassMesh);

  // 3D Anodized Storefront Door Mullions (4 glass bays) & Twin Chrome Door Handles
  const storeVMullionGeo = trackGeo(
    new THREE.BoxGeometry(0.028, storeH, 0.042)
  );
  for (let m = 0; m <= 4; m++) {
    const mx = fastrackX - (fastrackW - 0.06) / 2 + (m / 4) * (fastrackW - 0.06);
    const dMullion = new THREE.Mesh(storeVMullionGeo, darkAnodizedMetalMat);
    dMullion.position.set(mx, storeY, frontZ + 0.016);
    riseContainer.add(dMullion);
  }

  for (const hx of [fastrackX - 0.04, fastrackX + 0.04]) {
    const pull = new THREE.Mesh(doorHandleGeo, brushedBrassMat);
    pull.position.set(hx, storeY - 0.04, frontZ + 0.032);
    riseContainer.add(pull);
  }

  // Warm point light inside/in front of Fastrack showroom casting warm retail glow onto the forecourt
  const showroomLight = new THREE.PointLight('#F5BC68', 1.35, 3.8, 1.6);
  showroomLight.position.set(fastrackX, 0.48, frontZ + 0.42);
  riseContainer.add(showroomLight);

  // ============================================================================
  // 8. RIGHT-SIDE RECESSED MULTI-STOREY BAY (Matching Panel 3 Right Section)
  // Spans x in [+0.74, +1.76] (width = 1.02, centered at rightBayX = +1.25)
  // ============================================================================
  const rightBayX = 1.25;
  const rightBayW = 1.02;
  const rightBayH = 3.62;
  const rightBayD = 2.08;
  const rightFrontZ = rightBayD / 2; // +1.04 (recessed behind main volume frontZ = +1.14)

  const rightCoreGeo = trackGeo(
    new THREE.BoxGeometry(rightBayW, rightBayH, rightBayD)
  );
  const rightCoreMesh = new THREE.Mesh(rightCoreGeo, darkConcreteMat);
  rightCoreMesh.position.set(rightBayX, rightBayH / 2, -0.05);
  rightCoreMesh.castShadow = enableShadows;
  rightCoreMesh.receiveShadow = enableShadows;
  riseContainer.add(rightCoreMesh);

  // Outer right architectural white ACP portal frame pillar & roof lintel beam
  const rightFramePillarGeo = trackGeo(
    new THREE.BoxGeometry(0.12, rightBayH, rightBayD + 0.1)
  );
  const rightFramePillar = new THREE.Mesh(rightFramePillarGeo, acpCladdingMat);
  rightFramePillar.position.set(
    rightBayX + rightBayW / 2 - 0.04,
    rightBayH / 2,
    -0.01
  );
  rightFramePillar.castShadow = enableShadows;
  riseContainer.add(rightFramePillar);

  const rightTopBeamGeo = trackGeo(
    new THREE.BoxGeometry(rightBayW + 0.04, 0.15, 0.2)
  );
  const rightTopBeam = new THREE.Mesh(rightTopBeamGeo, acpCladdingMat);
  rightTopBeam.position.set(rightBayX, rightBayH - 0.075, rightFrontZ + 0.01);
  rightTopBeam.castShadow = enableShadows;
  riseContainer.add(rightTopBeam);

  // Horizontal dark concrete floor-slab fascia beams across the right bay
  const rightSlabBeamGeo = trackGeo(
    new THREE.BoxGeometry(rightBayW - 0.1, 0.16, 0.14)
  );
  for (const beamY of [2.14, 2.86]) {
    const slabBeam = new THREE.Mesh(rightSlabBeamGeo, darkConcreteMat);
    slabBeam.position.set(rightBayX - 0.03, beamY, rightFrontZ + 0.02);
    slabBeam.castShadow = enableShadows;
    riseContainer.add(slabBeam);
  }

  // Warm edge light on the far right vertical corner of the building
  const farRightGoldEdge = new THREE.Mesh(
    vEdgeStripGeo,
    warmArchitecturalEdgeMat
  );
  farRightGoldEdge.position.set(
    rightBayX + rightBayW / 2 + 0.022,
    rightBayH / 2,
    rightFrontZ + 0.04
  );
  riseContainer.add(farRightGoldEdge);

  // 8A. Top-Floor 3D Glass Balcony Railing & Steel Handrail on the Right Bay (y = 2.94 to 3.24)
  const balconyGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#89A8B8',
      roughness: 0.1,
      metalness: 0.15,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.62,
    })
  );
  const balconyW = rightBayW - 0.16;
  const balconyGlassGeo = trackGeo(new THREE.PlaneGeometry(balconyW, 0.28));
  const balconyGlass = new THREE.Mesh(balconyGlassGeo, balconyGlassMat);
  balconyGlass.position.set(rightBayX - 0.04, 3.08, rightFrontZ + 0.03);
  riseContainer.add(balconyGlass);

  // 3D Stainless Steel Top Rail & Vertical Baluster Posts on the Right Balcony
  const balconyRailGeo = trackGeo(
    new THREE.BoxGeometry(balconyW + 0.02, 0.022, 0.028)
  );
  const balconyTopRail = new THREE.Mesh(balconyRailGeo, darkAnodizedMetalMat);
  balconyTopRail.position.set(rightBayX - 0.04, 3.22, rightFrontZ + 0.035);
  riseContainer.add(balconyTopRail);

  const balconyPostGeo = trackGeo(new THREE.BoxGeometry(0.02, 0.28, 0.024));
  for (let bp = 0; bp <= 2; bp++) {
    const bpx = rightBayX - 0.04 - balconyW / 2 + (bp / 2) * balconyW;
    const bPost = new THREE.Mesh(balconyPostGeo, darkAnodizedMetalMat);
    bPost.position.set(bpx, 3.08, rightFrontZ + 0.035);
    riseContainer.add(bPost);
  }

  // Middle-floor reflective window on the right bay (y = 2.24 to 2.76)
  const rightMidWinGeo = trackGeo(new THREE.PlaneGeometry(balconyW, 0.52));
  const rightMidWin = new THREE.Mesh(rightMidWinGeo, upperGlassMat);
  rightMidWin.position.set(rightBayX - 0.04, 2.5, rightFrontZ + 0.01);
  riseContainer.add(rightMidWin);

  // 8B. Middle Levels 3D Framed Commercial Signage Boards on the Right Bay (y = 1.26 to 2.04)
  const rightSignTex = trackTex(createRightBaySignageTexture());
  rightSignTex.anisotropy = maxAnisotropy;
  const rightSignMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: rightSignTex,
      roughness: 0.42,
      metalness: 0.06,
    })
  );
  const rightSignGeo = trackGeo(
    new THREE.BoxGeometry(rightBayW - 0.14, 0.76, 0.045)
  );
  const rightSignMesh = new THREE.Mesh(rightSignGeo, [
    darkAnodizedMetalMat,
    darkAnodizedMetalMat,
    darkAnodizedMetalMat,
    darkAnodizedMetalMat,
    rightSignMat,
    darkAnodizedMetalMat,
  ]);
  rightSignMesh.position.set(rightBayX - 0.03, 1.65, rightFrontZ + 0.022);
  rightSignMesh.castShadow = enableShadows;
  riseContainer.add(rightSignMesh);

  // 8C. Ground Floor Right Bay Projecting Navy-Blue Fascia & Recessed Shopfront
  const blueFasciaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#253870',
      roughness: 0.35,
      metalness: 0.15,
      clearcoat: 0.4,
    })
  );
  const blueFasciaGeo = trackGeo(
    new THREE.BoxGeometry(rightBayW - 0.12, 0.25, 0.09)
  );
  const blueFascia = new THREE.Mesh(blueFasciaGeo, blueFasciaMat);
  blueFascia.position.set(rightBayX - 0.03, 0.88, rightFrontZ + 0.03);
  blueFascia.castShadow = enableShadows;
  riseContainer.add(blueFascia);

  const shutterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E2E0DC',
      roughness: 0.58,
      normalMap: concreteNormalMap,
    })
  );
  const shutterGeo = trackGeo(new THREE.BoxGeometry(rightBayW - 0.16, 0.34, 0.03));
  const shutterMesh = new THREE.Mesh(shutterGeo, shutterMat);
  shutterMesh.position.set(rightBayX - 0.03, 1.14, rightFrontZ + 0.015);
  riseContainer.add(shutterMesh);

  // Recessed ground-floor shop window below the navy fascia
  const rightGroundShopGeo = trackGeo(
    new THREE.PlaneGeometry(rightBayW - 0.16, 0.72)
  );
  const rightGroundShop = new THREE.Mesh(rightGroundShopGeo, mainGlassMat);
  rightGroundShop.position.set(rightBayX - 0.03, 0.38, rightFrontZ + 0.01);
  riseContainer.add(rightGroundShop);

  // ============================================================================
  // 9. FORECOURT STONE PLAZA SLAB, AO CONTACT SHADOW & SCULPTED PLANTERS
  // ============================================================================
  const plazaSlabGeo = trackGeo(new THREE.BoxGeometry(3.92, 0.09, 3.52));
  const plazaSlabMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#DFD8CC',
      map: pavingTex,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.62,
      metalness: 0.04,
    })
  );
  const plazaSlab = new THREE.Mesh(plazaSlabGeo, plazaSlabMat);
  plazaSlab.position.set(0.05, -0.025, 0.22);
  plazaSlab.receiveShadow = enableShadows;
  riseContainer.add(plazaSlab);

  // Building base ambient-occlusion contact shadow on the forecourt plinth
  const baseAoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: rectShadowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
  );
  const baseAoGeo = trackGeo(new THREE.PlaneGeometry(3.75, 2.75));
  baseAoGeo.rotateX(-Math.PI / 2);
  const baseAoMesh = new THREE.Mesh(baseAoGeo, baseAoMat);
  baseAoMesh.position.set(0.05, 0.023, 0.05);
  riseContainer.add(baseAoMesh);

  // 4 Sculpted Multi-Cluster Ornamental Entrance Planters with Warm Architectural Uplights
  const potOuterGeo = trackGeo(
    new THREE.CylinderGeometry(0.095, 0.076, 0.2, 20)
  );
  const potRimGeo = trackGeo(new THREE.TorusGeometry(0.092, 0.012, 10, 24));
  potRimGeo.rotateX(Math.PI / 2);
  const potMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#F5EFE4',
      roughness: 0.38,
      normalMap: concreteNormalMap,
      emissive: new THREE.Color('#E8B862'),
      emissiveIntensity: 0.26,
    })
  );

  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.02, 0.16, 8));
  const foliageGeo = trackGeo(new THREE.IcosahedronGeometry(0.11, 1));
  const foliageDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#465D28',
      roughness: 0.68,
      normalMap: concreteNormalMap,
    })
  );
  const foliageLightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#627C3B',
      roughness: 0.64,
      normalMap: concreteNormalMap,
    })
  );

  const planterCoords = [
    { x: -1.62, z: frontZ + 0.52 },
    { x: -0.98, z: frontZ + 0.52 },
    { x: 0.68, z: frontZ + 0.52 },
    { x: 1.68, z: rightFrontZ + 0.46 },
  ];

  planterCoords.forEach((p, idx) => {
    const planterGroup = new THREE.Group();
    planterGroup.position.set(p.x, 0.02, p.z);

    const pot = new THREE.Mesh(potOuterGeo, potMat);
    pot.position.y = 0.1;
    pot.castShadow = enableShadows;

    const rim = new THREE.Mesh(potRimGeo, potMat);
    rim.position.y = 0.2;

    const stem = new THREE.Mesh(stemGeo, walnutWoodMat);
    stem.position.y = 0.22;

    // 3 organic foliage sub-clusters per planter (avoiding single geometric spheres)
    const c1 = new THREE.Mesh(foliageGeo, foliageDarkMat);
    c1.position.set(0, 0.31, 0);
    c1.scale.set(1.1, 1.35, 1.1);
    c1.castShadow = enableShadows;

    const c2 = new THREE.Mesh(foliageGeo, foliageLightMat);
    c2.position.set(0.045, 0.38, 0.03);
    c2.scale.set(0.85, 1.05, 0.85);

    const c3 = new THREE.Mesh(foliageGeo, foliageLightMat);
    c3.position.set(-0.04, 0.27, -0.025);
    c3.scale.set(0.9, 0.85, 0.9);
    c3.rotation.y = idx * 1.1;

    planterGroup.add(pot, rim, stem, c1, c2, c3);
    riseContainer.add(planterGroup);
  });

  // Start hidden below the subterranean vault floor (y = -4.15)
  const hiddenY = -4.15;
  riseContainer.position.y = hiddenY;
  group.visible = false;

  const setRevealProgress = (progress: number) => {
    const clamped = THREE.MathUtils.clamp(progress, 0, 1);
    group.visible = clamped > 0.005;
    riseContainer.position.y = THREE.MathUtils.lerp(hiddenY, 0.02, clamped);
  };

  return {
    group,
    setRevealProgress,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
