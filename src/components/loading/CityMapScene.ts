import * as THREE from 'three';
import {
  createAsphaltAlbedoTexture,
  createProceduralNormalMap,
  createSidewalkPavingTexture,
  createSoftContactShadowTexture,
} from './PbrTextures';

export interface CityMapResources {
  group: THREE.Group;
  roundaboutGroup: THREE.Group;
  dispose: () => void;
}

/**
 * Generates a crisp painted road-surface typography texture with subtle asphalt grain bleed-through.
 */
function createRoadTextTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font =
      '700 66px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.shadowColor = 'rgba(15, 15, 13, 0.55)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#F7F4EB';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the Kotecha Chowk central architectural monument island texture
 * with concentric travertine rings and crisp dark architectural engraving.
 */
function createKotechaIslandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(240, 230, 20, 256, 256, 256);
    grad.addColorStop(0, '#F5EFE2');
    grad.addColorStop(0.75, '#E6DEC9');
    grad.addColorStop(1, '#CFC4AF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Outer stepped travertine curb ring
    ctx.strokeStyle = 'rgba(92, 85, 74, 0.55)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 238, 0, Math.PI * 2);
    ctx.stroke();

    // Inner subtle architectural brass inlay ring
    ctx.strokeStyle = 'rgba(162, 134, 78, 0.68)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#161814';
    ctx.font =
      '800 58px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Kotecha', 256, 222);
    ctx.fillText('Chowk', 256, 292);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle architectural scale-model building facade texture with
 * horizontal floor-slab reveal joints and subtle recessed window fenestration bands.
 */
function createScaleModelBuildingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F2EDE3';
    ctx.fillRect(0, 0, 256, 256);

    // 4 subtle horizontal floor-slab shadow grooves & fenestration bands
    for (let row = 0; row < 4; row++) {
      const y = 26 + row * 58;
      // Recessed window ribbon shadow tint
      ctx.fillStyle = 'rgba(182, 174, 160, 0.34)';
      ctx.fillRect(14, y, 228, 22);

      // Vertical mullion ticks inside the ribbon
      ctx.fillStyle = '#F2EDE3';
      for (let col = 1; col < 6; col++) {
        ctx.fillRect(14 + col * 38 - 2, y, 4, 22);
      }

      // Crisp horizontal slab reveal line
      ctx.fillStyle = 'rgba(140, 132, 118, 0.38)';
      ctx.fillRect(0, y + 34, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the photorealistic architectural scale-model 3D city map of Rajkot
 * around Kotecha Chowk, Nirmala Convent Rd, and Kalavad Rd.
 */
export function createCityMapScene(
  maxAnisotropy: number,
  enableShadows: boolean
): CityMapResources {
  const group = new THREE.Group();
  const roundaboutGroup = new THREE.Group();
  group.add(roundaboutGroup);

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

  // 1. PBR Textures & Normal Maps
  const concreteNormalMap = trackTex(createProceduralNormalMap(256, 1.3, 'concrete'));
  concreteNormalMap.repeat.set(16, 16);

  const asphaltNormalMap = trackTex(createProceduralNormalMap(256, 2.1, 'asphalt'));
  asphaltNormalMap.repeat.set(14, 3);

  const asphaltAlbedoMap = trackTex(createAsphaltAlbedoTexture(maxAnisotropy));
  const sidewalkPavingMap = trackTex(createSidewalkPavingTexture(maxAnisotropy));
  const rectAoMap = trackTex(createSoftContactShadowTexture('rect'));
  const radialAoMap = trackTex(createSoftContactShadowTexture('radial'));

  // 2. Base Architectural Terrain Slab with Central Vault Cutout at (0, 0, 0)
  const outerSize = 48;
  const vaultHalf = 2.18;
  const groundShape = new THREE.Shape();
  groundShape.moveTo(-outerSize, -outerSize);
  groundShape.lineTo(outerSize, -outerSize);
  groundShape.lineTo(outerSize, outerSize);
  groundShape.lineTo(-outerSize, outerSize);
  groundShape.closePath();

  const holePath = new THREE.Path();
  holePath.moveTo(-vaultHalf, -vaultHalf);
  holePath.lineTo(vaultHalf, -vaultHalf);
  holePath.lineTo(vaultHalf, vaultHalf);
  holePath.lineTo(-vaultHalf, vaultHalf);
  holePath.closePath();
  groundShape.holes.push(holePath);

  const groundGeo = trackGeo(
    new THREE.ExtrudeGeometry(groundShape, {
      depth: 0.22,
      bevelEnabled: false,
    })
  );
  groundGeo.rotateX(Math.PI / 2);

  const groundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E2D9C8',
      roughness: 0.86,
      metalness: 0.02,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
    })
  );
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.position.y = 0;
  groundMesh.receiveShadow = enableShadows;
  group.add(groundMesh);

  // Subtle architectural parcel boundary grooves
  const parcelMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#CFC7B8',
      transparent: true,
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const gridStripGeoX = trackGeo(new THREE.PlaneGeometry(42, 0.025));
  gridStripGeoX.rotateX(-Math.PI / 2);
  const gridStripGeoZ = trackGeo(new THREE.PlaneGeometry(0.025, 42));
  gridStripGeoZ.rotateX(-Math.PI / 2);

  for (const offset of [-11.5, -7.8, 6.8, 10.5, 14.2]) {
    const lineX = new THREE.Mesh(gridStripGeoX, parcelMat);
    lineX.position.set(0, 0.005, offset);
    const lineZ = new THREE.Mesh(gridStripGeoZ, parcelMat);
    lineZ.position.set(offset, 0.005, 0);
    group.add(lineX, lineZ);
  }

  // 3. PBR Road Asphalt, Raised Concrete Sidewalks & Curbs
  const asphaltMatH = trackMat(
    new THREE.MeshStandardMaterial({
      map: asphaltAlbedoMap,
      color: '#FFFFFF',
      roughness: 0.78,
      metalness: 0.04,
      normalMap: asphaltNormalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
    })
  );

  const asphaltAlbedoV = trackTex(asphaltAlbedoMap.clone());
  asphaltAlbedoV.rotation = Math.PI / 2;
  asphaltAlbedoV.center.set(0.5, 0.5);
  asphaltAlbedoV.needsUpdate = true;

  const asphaltMatV = trackMat(
    new THREE.MeshStandardMaterial({
      map: asphaltAlbedoV,
      color: '#FFFFFF',
      roughness: 0.78,
      metalness: 0.04,
      normalMap: asphaltNormalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
    })
  );

  const sidewalkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: sidewalkPavingMap,
      color: '#FFFFFF',
      roughness: 0.74,
      metalness: 0.02,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.22, 0.22),
    })
  );

  const curbEdgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#D5CDC0',
      roughness: 0.68,
      metalness: 0.03,
    })
  );

  const laneDashMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#F5F1E8',
      transparent: true,
      opacity: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );

  // Kotecha Chowk center at (x = -3.45, z = +3.45)
  const chowkX = -3.45;
  const chowkZ = 3.45;
  const roadWidth = 1.68;
  const sidewalkWidth = 0.42;

  // 3A. Kalavad Rd (Horizontal avenue at z = chowkZ)
  const kalavadEastLen = 24;
  const kalavadEastGeo = trackGeo(
    new THREE.BoxGeometry(kalavadEastLen, 0.028, roadWidth)
  );
  const kalavadEastMesh = new THREE.Mesh(kalavadEastGeo, asphaltMatH);
  kalavadEastMesh.position.set(chowkX + kalavadEastLen / 2 + 1.5, 0.014, chowkZ);
  kalavadEastMesh.receiveShadow = enableShadows;
  group.add(kalavadEastMesh);

  const kalavadWestLen = 16;
  const kalavadWestGeo = trackGeo(
    new THREE.BoxGeometry(kalavadWestLen, 0.028, roadWidth)
  );
  const kalavadWestMesh = new THREE.Mesh(kalavadWestGeo, asphaltMatH);
  kalavadWestMesh.position.set(chowkX - kalavadWestLen / 2 - 1.5, 0.014, chowkZ);
  kalavadWestMesh.receiveShadow = enableShadows;
  group.add(kalavadWestMesh);

  // Raised concrete sidewalks & bevelled curb stones along Kalavad Rd
  const kalavadWalkGeo = trackGeo(
    new THREE.BoxGeometry(kalavadEastLen, 0.064, sidewalkWidth)
  );
  const kalavadCurbLipGeo = trackGeo(
    new THREE.BoxGeometry(kalavadEastLen, 0.072, 0.055)
  );

  for (const side of [-1, 1]) {
    const walkZ = chowkZ + side * (roadWidth / 2 + sidewalkWidth / 2);
    const lipZ = chowkZ + side * (roadWidth / 2 + 0.025);
    const walkMesh = new THREE.Mesh(kalavadWalkGeo, sidewalkMat);
    walkMesh.position.set(chowkX + kalavadEastLen / 2 + 1.85, 0.032, walkZ);
    walkMesh.receiveShadow = enableShadows;
    walkMesh.castShadow = enableShadows;

    const lipMesh = new THREE.Mesh(kalavadCurbLipGeo, curbEdgeMat);
    lipMesh.position.set(chowkX + kalavadEastLen / 2 + 1.85, 0.036, lipZ);
    group.add(walkMesh, lipMesh);
  }

  // 3B. Nirmala Convent Rd (Vertical avenue at x = chowkX)
  const nirmalaNorthLen = 24;
  const nirmalaNorthGeo = trackGeo(
    new THREE.BoxGeometry(roadWidth, 0.028, nirmalaNorthLen)
  );
  const nirmalaNorthMesh = new THREE.Mesh(nirmalaNorthGeo, asphaltMatV);
  nirmalaNorthMesh.position.set(chowkX, 0.014, chowkZ - nirmalaNorthLen / 2 - 1.5);
  nirmalaNorthMesh.receiveShadow = enableShadows;
  group.add(nirmalaNorthMesh);

  const nirmalaSouthLen = 16;
  const nirmalaSouthGeo = trackGeo(
    new THREE.BoxGeometry(roadWidth, 0.028, nirmalaSouthLen)
  );
  const nirmalaSouthMesh = new THREE.Mesh(nirmalaSouthGeo, asphaltMatV);
  nirmalaSouthMesh.position.set(chowkX, 0.014, chowkZ + nirmalaSouthLen / 2 + 1.5);
  nirmalaSouthMesh.receiveShadow = enableShadows;
  group.add(nirmalaSouthMesh);

  // Raised concrete sidewalks & bevelled curb stones along Nirmala Convent Rd
  const nirmalaWalkGeo = trackGeo(
    new THREE.BoxGeometry(sidewalkWidth, 0.064, nirmalaNorthLen)
  );
  const nirmalaCurbLipGeo = trackGeo(
    new THREE.BoxGeometry(0.055, 0.072, nirmalaNorthLen)
  );

  for (const side of [-1, 1]) {
    const walkX = chowkX + side * (roadWidth / 2 + sidewalkWidth / 2);
    const lipX = chowkX + side * (roadWidth / 2 + 0.025);
    const walkMesh = new THREE.Mesh(nirmalaWalkGeo, sidewalkMat);
    walkMesh.position.set(walkX, 0.032, chowkZ - nirmalaNorthLen / 2 - 1.85);
    walkMesh.receiveShadow = enableShadows;
    walkMesh.castShadow = enableShadows;

    const lipMesh = new THREE.Mesh(nirmalaCurbLipGeo, curbEdgeMat);
    lipMesh.position.set(lipX, 0.036, chowkZ - nirmalaNorthLen / 2 - 1.85);
    group.add(walkMesh, lipMesh);
  }

  // Secondary feeder streets bounding the Nita's Salon block
  const eastSideStreetGeo = trackGeo(new THREE.BoxGeometry(1.05, 0.024, 28));
  const eastSideStreet = new THREE.Mesh(eastSideStreetGeo, asphaltMatV);
  eastSideStreet.position.set(3.85, 0.012, -2.0);
  eastSideStreet.receiveShadow = enableShadows;
  group.add(eastSideStreet);

  const northBackStreetGeo = trackGeo(new THREE.BoxGeometry(28, 0.024, 1.05));
  const northBackStreet = new THREE.Mesh(northBackStreetGeo, asphaltMatH);
  northBackStreet.position.set(2.0, 0.012, -3.85);
  northBackStreet.receiveShadow = enableShadows;
  group.add(northBackStreet);

  // 3C. Dashed Center Lane Markings & Pedestrian Crosswalk Bars at Kotecha Chowk
  const dashGeoH = trackGeo(new THREE.PlaneGeometry(0.46, 0.045));
  dashGeoH.rotateX(-Math.PI / 2);
  for (let x = chowkX + 2.55; x < 16; x += 0.95) {
    if (x > -0.25 && x < 4.15) continue;
    const dash = new THREE.Mesh(dashGeoH, laneDashMat);
    dash.position.set(x, 0.031, chowkZ);
    group.add(dash);
  }
  for (let x = chowkX - 2.55; x > -14; x -= 0.95) {
    const dash = new THREE.Mesh(dashGeoH, laneDashMat);
    dash.position.set(x, 0.031, chowkZ);
    group.add(dash);
  }

  const dashGeoV = trackGeo(new THREE.PlaneGeometry(0.045, 0.46));
  dashGeoV.rotateX(-Math.PI / 2);
  for (let z = chowkZ - 2.55; z > -16; z -= 0.95) {
    if (z < 1.15 && z > -3.85) continue;
    const dash = new THREE.Mesh(dashGeoV, laneDashMat);
    dash.position.set(chowkX, 0.031, z);
    group.add(dash);
  }
  for (let z = chowkZ + 2.55; z < 14; z += 0.95) {
    const dash = new THREE.Mesh(dashGeoV, laneDashMat);
    dash.position.set(chowkX, 0.031, z);
    group.add(dash);
  }

  // Subtle zebra crosswalk stripes at the four roundabout entries
  const zebraStripeGeoH = trackGeo(new THREE.PlaneGeometry(0.26, 0.07));
  zebraStripeGeoH.rotateX(-Math.PI / 2);
  const zebraStripeGeoV = trackGeo(new THREE.PlaneGeometry(0.07, 0.26));
  zebraStripeGeoV.rotateX(-Math.PI / 2);

  for (let s = -2; s <= 2; s++) {
    const offset = s * 0.24;
    // East & West entries on Kalavad Rd
    const ze = new THREE.Mesh(zebraStripeGeoH, laneDashMat);
    ze.position.set(chowkX + 2.38, 0.031, chowkZ + offset);
    const zw = new THREE.Mesh(zebraStripeGeoH, laneDashMat);
    zw.position.set(chowkX - 2.38, 0.031, chowkZ + offset);
    // North & South entries on Nirmala Convent Rd
    const zn = new THREE.Mesh(zebraStripeGeoV, laneDashMat);
    zn.position.set(chowkX + offset, 0.031, chowkZ - 2.38);
    const zs = new THREE.Mesh(zebraStripeGeoV, laneDashMat);
    zs.position.set(chowkX + offset, 0.031, chowkZ + 2.38);
    group.add(ze, zw, zn, zs);
  }

  // 4. Kotecha Chowk Architectural Roundabout (Multi-tiered island with contact shadow)
  roundaboutGroup.position.set(chowkX, 0, chowkZ);

  const roundaboutAsphaltGeo = trackGeo(
    new THREE.CylinderGeometry(2.22, 2.22, 0.032, 56)
  );
  const roundaboutAsphalt = new THREE.Mesh(roundaboutAsphaltGeo, asphaltMatH);
  roundaboutAsphalt.position.y = 0.016;
  roundaboutAsphalt.receiveShadow = enableShadows;
  roundaboutGroup.add(roundaboutAsphalt);

  // Stepped concrete outer ring curb
  const outerCurbRingGeo = trackGeo(new THREE.RingGeometry(2.18, 2.44, 56));
  outerCurbRingGeo.rotateX(-Math.PI / 2);
  const outerCurbRing = new THREE.Mesh(outerCurbRingGeo, sidewalkMat);
  outerCurbRing.position.y = 0.034;
  roundaboutGroup.add(outerCurbRing);

  // Circular dashed lane markings inside the roundabout
  const arcSegments = 18;
  for (let i = 0; i < arcSegments; i++) {
    if (i % 2 === 1) continue;
    const startAngle = (i / arcSegments) * Math.PI * 2;
    const endAngle = ((i + 0.62) / arcSegments) * Math.PI * 2;
    const arcGeo = trackGeo(
      new THREE.RingGeometry(1.58, 1.64, 12, 1, startAngle, endAngle - startAngle)
    );
    arcGeo.rotateX(-Math.PI / 2);
    const arcMesh = new THREE.Mesh(arcGeo, laneDashMat);
    arcMesh.position.y = 0.035;
    roundaboutGroup.add(arcMesh);
  }

  // Contact shadow disc under Kotecha Chowk center island
  const islandAoGeo = trackGeo(new THREE.PlaneGeometry(2.65, 2.65));
  islandAoGeo.rotateX(-Math.PI / 2);
  const radialAoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: radialAoMap,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const islandAoMesh = new THREE.Mesh(islandAoGeo, radialAoMat);
  islandAoMesh.position.y = 0.036;
  roundaboutGroup.add(islandAoMesh);

  // Stepped lower granite plinth + upper travertine cylinder for Kotecha Chowk island
  const islandRadius = 1.16;
  const islandPlinthGeo = trackGeo(
    new THREE.CylinderGeometry(islandRadius + 0.06, islandRadius + 0.08, 0.06, 48)
  );
  const islandPlinth = new THREE.Mesh(islandPlinthGeo, curbEdgeMat);
  islandPlinth.position.y = 0.05;
  roundaboutGroup.add(islandPlinth);

  const islandBodyGeo = trackGeo(
    new THREE.CylinderGeometry(islandRadius, islandRadius + 0.02, 0.14, 48)
  );
  const islandBody = new THREE.Mesh(islandBodyGeo, curbEdgeMat);
  islandBody.position.y = 0.11;
  islandBody.castShadow = enableShadows;
  islandBody.receiveShadow = enableShadows;
  roundaboutGroup.add(islandBody);

  const islandTopTex = trackTex(createKotechaIslandTexture());
  islandTopTex.anisotropy = maxAnisotropy;
  const islandTopGeo = trackGeo(new THREE.CircleGeometry(islandRadius - 0.015, 48));
  islandTopGeo.rotateX(-Math.PI / 2);
  const islandTopMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: islandTopTex,
      roughness: 0.65,
      metalness: 0.03,
    })
  );
  const islandTop = new THREE.Mesh(islandTopGeo, islandTopMat);
  islandTop.position.y = 0.182;
  roundaboutGroup.add(islandTop);

  // 5. Road Name Labels ("Kalavad Rd" and "Nirmala Convent Rd")
  const kalavadLabelTex = trackTex(createRoadTextTexture('Kalavad Rd'));
  kalavadLabelTex.anisotropy = maxAnisotropy;
  const kalavadLabelMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: kalavadLabelTex,
      transparent: true,
      depthWrite: false,
    })
  );
  const kalavadLabelGeo = trackGeo(new THREE.PlaneGeometry(3.75, 0.7));
  kalavadLabelGeo.rotateX(-Math.PI / 2);
  const kalavadLabelMesh = new THREE.Mesh(kalavadLabelGeo, kalavadLabelMat);
  kalavadLabelMesh.position.set(1.85, 0.036, chowkZ);
  group.add(kalavadLabelMesh);

  const nirmalaLabelTex = trackTex(createRoadTextTexture('Nirmala Convent Rd'));
  nirmalaLabelTex.anisotropy = maxAnisotropy;
  const nirmalaLabelMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: nirmalaLabelTex,
      transparent: true,
      depthWrite: false,
    })
  );
  const nirmalaLabelGeo = trackGeo(new THREE.PlaneGeometry(4.35, 0.76));
  nirmalaLabelGeo.rotateX(-Math.PI / 2);
  nirmalaLabelGeo.rotateY(-Math.PI / 2);
  const nirmalaLabelMesh = new THREE.Mesh(nirmalaLabelGeo, nirmalaLabelMat);
  nirmalaLabelMesh.position.set(chowkX, 0.036, -1.25);
  group.add(nirmalaLabelMesh);

  // 6. Detailed Architectural Scale-Model Surrounding Buildings (With Podiums, Facade Fenestration, Parapets & Contact AO)
  interface BuildingPlacement {
    x: number;
    z: number;
    w: number;
    h: number;
    d: number;
    rotY?: number;
  }

  const buildingSpecs: BuildingPlacement[] = [
    // East of Nita's Salon along Kalavad Rd North side
    { x: 6.2, z: 0.4, w: 2.55, h: 1.18, d: 2.15 },
    { x: 9.4, z: 0.5, w: 2.4, h: 1.48, d: 2.1 },
    { x: 12.6, z: 0.3, w: 2.8, h: 1.08, d: 2.3 },
    { x: 6.1, z: -2.2, w: 2.2, h: 0.96, d: 1.85 },
    { x: 9.2, z: -2.3, w: 2.5, h: 1.38, d: 1.95 },

    // North of Nita's Salon
    { x: -0.9, z: -5.8, w: 2.3, h: 1.12, d: 2.0 },
    { x: 1.9, z: -5.9, w: 2.5, h: 1.42, d: 2.1 },
    { x: 5.4, z: -6.1, w: 2.6, h: 1.25, d: 2.2 },
    { x: 8.6, z: -6.0, w: 2.4, h: 0.98, d: 2.0 },
    { x: -0.6, z: -8.9, w: 2.8, h: 1.52, d: 2.2 },
    { x: 2.8, z: -9.1, w: 2.6, h: 1.22, d: 2.2 },
    { x: 6.2, z: -9.2, w: 2.9, h: 1.62, d: 2.3 },

    // West of Nirmala Convent Rd
    { x: -6.4, z: 0.5, w: 2.3, h: 1.2, d: 2.0 },
    { x: -6.3, z: -2.2, w: 2.2, h: 0.98, d: 1.9 },
    { x: -6.5, z: -5.0, w: 2.4, h: 1.35, d: 2.1 },
    { x: -6.4, z: -8.0, w: 2.3, h: 1.12, d: 2.0 },
    { x: -9.5, z: 0.6, w: 2.5, h: 1.44, d: 2.2 },
    { x: -9.4, z: -2.4, w: 2.6, h: 1.16, d: 2.1 },
    { x: -9.6, z: -5.4, w: 2.4, h: 1.56, d: 2.2 },
    { x: -9.5, z: -8.4, w: 2.7, h: 1.26, d: 2.3 },

    // South of Kalavad Rd (flanking left and right so central Stage 3 elevation camera corridor is clear)
    { x: -6.6, z: 6.3, w: 2.3, h: 1.05, d: 1.95 },
    { x: 5.4, z: 6.25, w: 2.5, h: 1.15, d: 2.1 },
    { x: 8.6, z: 6.35, w: 2.6, h: 1.4, d: 2.1 },
    { x: 5.2, z: 9.2, w: 2.5, h: 1.16, d: 2.0 },
    { x: 8.4, z: 9.15, w: 2.8, h: 1.46, d: 2.2 },

    // South-West of Kotecha Chowk
    { x: -9.8, z: 6.5, w: 2.5, h: 1.32, d: 2.1 },
    { x: -6.8, z: 9.5, w: 2.4, h: 1.22, d: 2.1 },
  ];

  const unitBoxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const unitPlaneGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  unitPlaneGeo.rotateX(-Math.PI / 2);

  const scaleBuildingTex = trackTex(createScaleModelBuildingTexture());
  scaleBuildingTex.anisotropy = maxAnisotropy;

  const cityBuildingMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: scaleBuildingTex,
      color: '#FFFFFF',
      roughness: 0.68,
      metalness: 0.04,
      normalMap: concreteNormalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
    })
  );

  const cityPodiumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E3DBD0',
      roughness: 0.74,
      metalness: 0.03,
    })
  );

  const cityRoofCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#DED6C8',
      roughness: 0.78,
      metalness: 0.03,
    })
  );

  const rectAoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: rectAoMap,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );

  const bCount = buildingSpecs.length;
  const podiumInstanced = new THREE.InstancedMesh(unitBoxGeo, cityPodiumMat, bCount);
  const buildingInstanced = new THREE.InstancedMesh(
    unitBoxGeo,
    cityBuildingMat,
    bCount
  );
  const roofCapInstanced = new THREE.InstancedMesh(unitBoxGeo, cityRoofCapMat, bCount);
  const penthouseInstanced = new THREE.InstancedMesh(
    unitBoxGeo,
    cityPodiumMat,
    bCount
  );
  const buildingAoInstanced = new THREE.InstancedMesh(
    unitPlaneGeo,
    rectAoMat,
    bCount
  );

  podiumInstanced.castShadow = enableShadows;
  podiumInstanced.receiveShadow = enableShadows;
  buildingInstanced.castShadow = enableShadows;
  buildingInstanced.receiveShadow = enableShadows;
  roofCapInstanced.castShadow = enableShadows;

  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();

  buildingSpecs.forEach((b, idx) => {
    // 1. Soft Ambient Occlusion Contact Shadow Pad on the ground
    dummy.position.set(b.x, 0.008, b.z);
    dummy.rotation.set(0, b.rotY ?? 0, 0);
    dummy.scale.set(b.w * 1.26, 1, b.d * 1.26);
    dummy.updateMatrix();
    buildingAoInstanced.setMatrixAt(idx, dummy.matrix);

    // 2. Ground-Floor Stepped Architectural Podium Base
    const podiumH = 0.14;
    dummy.position.set(b.x, podiumH / 2, b.z);
    dummy.scale.set(b.w * 1.04, podiumH, b.d * 1.04);
    dummy.updateMatrix();
    podiumInstanced.setMatrixAt(idx, dummy.matrix);

    // 3. Main Multi-Storey Building Mass with subtle warm stone variation
    dummy.position.set(b.x, podiumH + (b.h - podiumH) / 2, b.z);
    dummy.scale.set(b.w, b.h - podiumH, b.d);
    dummy.updateMatrix();
    buildingInstanced.setMatrixAt(idx, dummy.matrix);

    const warmth = ((idx * 17) % 5) * 0.012 - 0.024;
    tintColor.setRGB(1 + warmth, 0.99 + warmth, 0.97 + warmth);
    buildingInstanced.setColorAt(idx, tintColor);

    // 4. Recessed Roof Slab & Parapet Ledge
    dummy.position.set(b.x, b.h + 0.03, b.z);
    dummy.scale.set(b.w * 0.92, 0.06, b.d * 0.92);
    dummy.updateMatrix();
    roofCapInstanced.setMatrixAt(idx, dummy.matrix);

    // 5. Mechanical Rooftop Stair Core / Penthouse Volume
    const phW = b.w * 0.32;
    const phD = b.d * 0.34;
    const phH = 0.14 + (idx % 3) * 0.04;
    dummy.position.set(
      b.x + (idx % 2 === 0 ? 1 : -1) * b.w * 0.16,
      b.h + 0.06 + phH / 2,
      b.z - b.d * 0.14
    );
    dummy.scale.set(phW, phH, phD);
    dummy.updateMatrix();
    penthouseInstanced.setMatrixAt(idx, dummy.matrix);
  });

  buildingAoInstanced.instanceMatrix.needsUpdate = true;
  podiumInstanced.instanceMatrix.needsUpdate = true;
  buildingInstanced.instanceMatrix.needsUpdate = true;
  if (buildingInstanced.instanceColor) {
    buildingInstanced.instanceColor.needsUpdate = true;
  }
  roofCapInstanced.instanceMatrix.needsUpdate = true;
  penthouseInstanced.instanceMatrix.needsUpdate = true;

  buildingAoInstanced.computeBoundingSphere();
  podiumInstanced.computeBoundingSphere();
  buildingInstanced.computeBoundingSphere();
  roofCapInstanced.computeBoundingSphere();
  penthouseInstanced.computeBoundingSphere();

  group.add(
    buildingAoInstanced,
    podiumInstanced,
    buildingInstanced,
    roofCapInstanced,
    penthouseInstanced
  );

  // 7. Realistic Architectural Miniature Street Trees (With Tree-Pit Curbs, Layered Foliage & Contact Shadows)
  const treePositions: Array<{ x: number; z: number; scale: number }> = [
    // Trees framing the Nita's Salon plot (also framing the left & right flanks in Screen 3!)
    { x: -2.42, z: 1.55, scale: 1.08 },
    { x: -2.42, z: -1.15, scale: 0.96 },
    { x: 2.42, z: 1.65, scale: 1.1 },
    { x: 2.46, z: -1.25, scale: 0.95 },

    // Along Nirmala Convent Rd sidewalk
    { x: -4.72, z: 0.65, scale: 0.85 },
    { x: -4.72, z: -1.5, scale: 0.92 },
    { x: -4.72, z: -3.8, scale: 0.82 },
    { x: -2.35, z: -4.55, scale: 0.88 },

    // Along Kalavad Rd sidewalk
    { x: 4.5, z: 2.18, scale: 0.88 },
    { x: 7.4, z: 2.18, scale: 0.84 },
    { x: 10.6, z: 2.18, scale: 0.92 },
    { x: 1.5, z: 4.72, scale: 0.86 },
    { x: 4.4, z: 4.72, scale: 0.9 },
    { x: 7.6, z: 4.72, scale: 0.82 },
    { x: -5.8, z: 4.72, scale: 0.86 },
  ];

  const tCount = treePositions.length;
  const treePitGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 16));
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.065, 0.46, 10));
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#53412F', roughness: 0.86 })
  );

  const canopyGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 1));
  const canopyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.64,
      metalness: 0.02,
    })
  );

  const treeAoInstanced = new THREE.InstancedMesh(unitPlaneGeo, radialAoMat, tCount);
  const treePitInstanced = new THREE.InstancedMesh(treePitGeo, curbEdgeMat, tCount);
  const trunkInstanced = new THREE.InstancedMesh(trunkGeo, trunkMat, tCount);
  const canopyCenterInstanced = new THREE.InstancedMesh(canopyGeo, canopyMat, tCount);
  const canopyLeftInstanced = new THREE.InstancedMesh(canopyGeo, canopyMat, tCount);
  const canopyRightInstanced = new THREE.InstancedMesh(canopyGeo, canopyMat, tCount);
  const canopyCrownInstanced = new THREE.InstancedMesh(canopyGeo, canopyMat, tCount);

  trunkInstanced.castShadow = enableShadows;
  canopyCenterInstanced.castShadow = enableShadows;
  canopyLeftInstanced.castShadow = enableShadows;
  canopyRightInstanced.castShadow = enableShadows;
  canopyCrownInstanced.castShadow = enableShadows;

  const olivePalette = [
    new THREE.Color('#536B30'),
    new THREE.Color('#627B3A'),
    new THREE.Color('#485E29'),
    new THREE.Color('#6E8743'),
  ];

  treePositions.forEach((t, idx) => {
    const s = t.scale;

    // Ground contact shadow disc
    dummy.position.set(t.x, 0.01, t.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(0.85 * s, 1, 0.85 * s);
    dummy.updateMatrix();
    treeAoInstanced.setMatrixAt(idx, dummy.matrix);

    // Tree planter curb ring
    dummy.position.set(t.x, 0.02, t.z);
    dummy.scale.set(s, 1, s);
    dummy.updateMatrix();
    treePitInstanced.setMatrixAt(idx, dummy.matrix);

    // Trunk
    dummy.position.set(t.x, 0.23 * s, t.z);
    dummy.rotation.set(0, idx * 1.1, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunkInstanced.setMatrixAt(idx, dummy.matrix);

    // 4 Organic Clustered Canopy Sub-Volumes per Tree (Multi-part silhouette)
    dummy.position.set(t.x, 0.52 * s, t.z);
    dummy.scale.set(1.12 * s, 0.88 * s, 1.12 * s);
    dummy.updateMatrix();
    canopyCenterInstanced.setMatrixAt(idx, dummy.matrix);
    canopyCenterInstanced.setColorAt(idx, olivePalette[idx % olivePalette.length]);

    dummy.position.set(t.x - 0.14 * s, 0.48 * s, t.z + 0.08 * s);
    dummy.scale.set(0.82 * s, 0.74 * s, 0.82 * s);
    dummy.updateMatrix();
    canopyLeftInstanced.setMatrixAt(idx, dummy.matrix);
    canopyLeftInstanced.setColorAt(
      idx,
      olivePalette[(idx + 1) % olivePalette.length]
    );

    dummy.position.set(t.x + 0.14 * s, 0.5 * s, t.z - 0.07 * s);
    dummy.scale.set(0.84 * s, 0.76 * s, 0.84 * s);
    dummy.updateMatrix();
    canopyRightInstanced.setMatrixAt(idx, dummy.matrix);
    canopyRightInstanced.setColorAt(
      idx,
      olivePalette[(idx + 2) % olivePalette.length]
    );

    dummy.position.set(t.x + 0.03 * s, 0.68 * s, t.z - 0.02 * s);
    dummy.scale.set(0.75 * s, 0.68 * s, 0.75 * s);
    dummy.updateMatrix();
    canopyCrownInstanced.setMatrixAt(idx, dummy.matrix);
    canopyCrownInstanced.setColorAt(
      idx,
      olivePalette[(idx + 3) % olivePalette.length]
    );
  });

  for (const inst of [
    treeAoInstanced,
    treePitInstanced,
    trunkInstanced,
    canopyCenterInstanced,
    canopyLeftInstanced,
    canopyRightInstanced,
    canopyCrownInstanced,
  ]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  }

  return {
    group,
    roundaboutGroup,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
