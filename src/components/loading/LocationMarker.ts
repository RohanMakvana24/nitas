import * as THREE from 'three';
import {
  createProceduralNormalMap,
  createSoftContactShadowTexture,
} from './PbrTextures';

export interface LocationMarkerResources {
  group: THREE.Group;
  pinBodyGroup: THREE.Group;
  markerLight: THREE.PointLight;
  updateIdle: (elapsedSeconds: number) => void;
  dispose: () => void;
}

/**
 * Generates the high-resolution circular salon emblem texture for the 3D Location Marker:
 * Deep architectural olive-green radial gradient disc, brushed champagne-gold inner ring,
 * and crisp white crossed styling scissors emblem (matching Panel 1 & Panel 2).
 */
function createSalonPinEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    // Rich satin olive-green radial gradient fill
    const grad = ctx.createRadialGradient(204, 178, 22, 256, 256, 242);
    grad.addColorStop(0, '#728435');
    grad.addColorStop(0.58, '#4F5E22');
    grad.addColorStop(1, '#2D3712');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(256, 256, 240, 0, Math.PI * 2);
    ctx.fill();

    // Subtle inner bevel shadow ring
    ctx.strokeStyle = 'rgba(18, 24, 8, 0.45)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.stroke();

    // Brushed champagne-gold perimeter trim ring
    ctx.strokeStyle = '#E8C87A';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(256, 256, 233, 0, Math.PI * 2);
    ctx.stroke();

    // Crossed Scissors Salon Emblem in crisp porcelain white with subtle drop shadow
    ctx.save();
    ctx.translate(256, 256);
    ctx.shadowColor = 'rgba(15, 20, 8, 0.38)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.strokeStyle = '#FAF8F2';
    ctx.fillStyle = '#FAF8F2';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Diagonal blade 1 (bottom-left to top-right)
    ctx.beginPath();
    ctx.moveTo(-54, 54);
    ctx.lineTo(88, -88);
    ctx.stroke();

    // Diagonal blade 2 (top-left to bottom-right)
    ctx.beginPath();
    ctx.moveTo(-54, -54);
    ctx.lineTo(88, 88);
    ctx.stroke();

    // Scissors finger loops on the left (-78, -78) and (-78, +78)
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.arc(-78, -78, 29, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-78, 78, 29, 0, Math.PI * 2);
    ctx.stroke();

    // Center brass pivot screw dot
    ctx.fillStyle = '#E8C87A';
    ctx.beginPath();
    ctx.arc(12, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the photorealistic 3D Teardrop Location Marker hovering above Nita's Salon
 * with clearcoated automotive-grade olive lacquer, brushed champagne-gold bezel,
 * glass cover lens, and soft ground contact shadow.
 */
export function createLocationMarker(maxAnisotropy: number): LocationMarkerResources {
  const group = new THREE.Group();
  const pinBodyGroup = new THREE.Group();
  group.add(pinBodyGroup);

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

  const metalNormalMap = trackTex(
    createProceduralNormalMap(64, 1.1, 'brushed-metal')
  );

  // 1. Extruded 3D Teardrop Pin Body with multi-segment bevel
  const pinRadius = 0.56;
  const tipY = 0;
  const centerY = 1.05;
  const tangentAngle = Math.asin(pinRadius / centerY);

  const pinShape = new THREE.Shape();
  pinShape.moveTo(0, tipY);
  pinShape.lineTo(
    Math.cos(tangentAngle) * pinRadius,
    centerY - Math.sin(tangentAngle) * pinRadius
  );
  pinShape.absarc(
    0,
    centerY,
    pinRadius,
    -tangentAngle,
    Math.PI + tangentAngle,
    false
  );
  pinShape.lineTo(0, tipY);

  const extrudeDepth = 0.15;
  const pinGeo = trackGeo(
    new THREE.ExtrudeGeometry(pinShape, {
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.038,
      bevelThickness: 0.038,
      curveSegments: 40,
    })
  );
  pinGeo.translate(0, 0, -extrudeDepth / 2);

  const olivePinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#536420',
      roughness: 0.24,
      metalness: 0.22,
      clearcoat: 0.72,
      clearcoatRoughness: 0.15,
      normalMap: metalNormalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      emissive: new THREE.Color('#2E3810'),
      emissiveIntensity: 0.16,
    })
  );

  const pinMesh = new THREE.Mesh(pinGeo, olivePinMat);
  pinBodyGroup.add(pinMesh);

  // 2. Brushed Champagne-Gold Metallic Bezel Rim around the Pin Head
  const haloRingGeo = trackGeo(
    new THREE.TorusGeometry(pinRadius + 0.032, 0.024, 20, 56)
  );
  const goldRimMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#E6C677',
      roughness: 0.22,
      metalness: 0.88,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      normalMap: metalNormalMap,
      normalScale: new THREE.Vector2(0.25, 0.25),
      emissive: new THREE.Color('#C89238'),
      emissiveIntensity: 0.24,
    })
  );
  const haloRing = new THREE.Mesh(haloRingGeo, goldRimMat);
  haloRing.position.set(0, centerY, 0);
  pinBodyGroup.add(haloRing);

  // Small metallic tip ferrule at the bottom point of the pin
  const tipConeGeo = trackGeo(new THREE.ConeGeometry(0.065, 0.15, 16));
  tipConeGeo.rotateX(Math.PI);
  const tipCone = new THREE.Mesh(tipConeGeo, goldRimMat);
  tipCone.position.set(0, 0.04, 0);
  pinBodyGroup.add(tipCone);

  // 3. Front & Back Circular Emblem Faces with Crossed Scissors Icon
  const emblemTex = trackTex(createSalonPinEmblemTexture());
  emblemTex.anisotropy = maxAnisotropy;
  const emblemMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: emblemTex,
      roughness: 0.3,
      metalness: 0.08,
      transparent: true,
    })
  );
  const faceGeo = trackGeo(new THREE.CircleGeometry(pinRadius * 0.87, 40));

  const frontFace = new THREE.Mesh(faceGeo, emblemMat);
  frontFace.position.set(0, centerY, extrudeDepth / 2 + 0.04);

  const backFace = new THREE.Mesh(faceGeo, emblemMat);
  backFace.rotation.y = Math.PI;
  backFace.position.set(0, centerY, -(extrudeDepth / 2 + 0.04));

  // Clear protective glass cover discs for realistic specular reflection
  const glassLensMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  const frontLens = new THREE.Mesh(faceGeo, glassLensMat);
  frontLens.position.set(0, centerY, extrudeDepth / 2 + 0.043);
  pinBodyGroup.add(frontFace, backFace, frontLens);

  // 4. Soft Radial Contact Shadow on the Plot Surface directly below the Floating Pin
  const shadowTex = trackTex(createSoftContactShadowTexture('radial'));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(0.95, 0.95));
  shadowGeo.rotateX(-Math.PI / 2);
  const contactShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadowMesh.position.set(0, -0.42, 0);
  group.add(contactShadowMesh);

  // 5. Restrained Warm Architectural PointLight casting subtle glow onto the plot below
  const markerLight = new THREE.PointLight('#F2C26B', 1.75, 5.8, 1.6);
  markerLight.position.set(0, 0.45, 0.35);
  group.add(markerLight);

  // Default position above the Nita's Salon plot
  group.position.set(0, 0.52, 0);

  const updateIdle = (elapsedSeconds: number) => {
    const hoverOffset = Math.sin(elapsedSeconds * 3.0) * 0.075;
    pinBodyGroup.position.y = hoverOffset;
    pinBodyGroup.rotation.y = Math.sin(elapsedSeconds * 1.5) * 0.14;
    const shadowScale = 1.0 - hoverOffset * 0.85;
    contactShadowMesh.scale.setScalar(shadowScale);
  };

  return {
    group,
    pinBodyGroup,
    markerLight,
    updateIdle,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
