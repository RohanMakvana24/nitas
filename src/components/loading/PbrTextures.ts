import * as THREE from 'three';

/**
 * Generates a tileable tangent-space normal map from a procedural height function
 * using central-difference Sobel gradients so concrete, asphalt, and brushed metal
 * exhibit authentic micro-surface light response under PBR lighting.
 */
export function createProceduralNormalMap(
  size = 256,
  scale = 1.8,
  mode: 'asphalt' | 'concrete' | 'brushed-metal' | 'fracture-rock' = 'concrete'
): THREE.DataTexture {
  const heights = new Float32Array(size * size);

  // Deterministic pseudo-random hash
  const hash = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h1 = hash(x, y);
      const h2 =
        0.25 *
        (hash((x + 1) % size, y) +
          hash((x - 1 + size) % size, y) +
          hash(x, (y + 1) % size) +
          hash(x, (y - 1 + size) % size));

      let val = h1 * 0.55 + h2 * 0.45;

      if (mode === 'brushed-metal') {
        // Anisotropic horizontal micro-grooves
        const streak = hash(Math.floor(x / 18), y);
        val = streak * 0.78 + h1 * 0.22;
      } else if (mode === 'asphalt') {
        // Coarse aggregate bitumen pebble grain
        const pebble = Math.pow(h1, 1.8);
        val = pebble * 0.75 + h2 * 0.25;
      } else if (mode === 'fracture-rock') {
        // Stratified craggy stone cleavage
        const wave = Math.sin((x / size) * Math.PI * 6 + h2 * 2.5) * 0.5 + 0.5;
        val = wave * 0.65 + h1 * 0.35;
      }

      heights[y * size + x] = val;
    }
  }

  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;

      const dX = (heights[y * size + xp] - heights[y * size + xm]) * scale;
      const dY = (heights[yp * size + x] - heights[ym * size + x]) * scale;

      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(((nx * invLen) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((ny * invLen) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a high-detail asphalt road surface albedo texture with
 * aggregate stone grain, subtle wheel-lane polish tracks, and curb edge shoulder lines.
 */
export function createAsphaltAlbedoTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Base weathered dark charcoal asphalt
    ctx.fillStyle = '#4B4A47';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle wheel track wear bands along the lanes
    const wearGrad = ctx.createLinearGradient(0, 0, 0, 512);
    wearGrad.addColorStop(0, '#41403D');
    wearGrad.addColorStop(0.12, '#4E4D49');
    wearGrad.addColorStop(0.28, '#555450');
    wearGrad.addColorStop(0.5, '#484744');
    wearGrad.addColorStop(0.72, '#555450');
    wearGrad.addColorStop(0.88, '#4E4D49');
    wearGrad.addColorStop(1, '#41403D');
    ctx.fillStyle = wearGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Micro mineral aggregate speckles
    for (let i = 0; i < 4200; i++) {
      const px = (i * 73) % 512;
      const py = (i * 139 + Math.floor(i / 7) * 19) % 512;
      const isLight = i % 3 === 0;
      ctx.fillStyle = isLight
        ? 'rgba(215, 210, 200, 0.11)'
        : 'rgba(24, 24, 22, 0.14)';
      ctx.fillRect(px, py, 2, 2);
    }

    // Subtle drainage gutter lines near top & bottom edges
    ctx.fillStyle = 'rgba(28, 27, 25, 0.35)';
    ctx.fillRect(0, 8, 512, 5);
    ctx.fillRect(0, 499, 512, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a tactile architectural sidewalk & concrete paving tile texture
 * with expansion joints and subtle travertine/sandstone warm limestone variation.
 */
export function createSidewalkPavingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#E2DBD0';
    ctx.fillRect(0, 0, 512, 512);

    const tileSize = 64;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const shade = ((r * 7 + c * 13) % 5) * 2 - 4;
        const base = 224 + shade;
        ctx.fillStyle = `rgb(${base}, ${base - 6}, ${base - 15})`;
        ctx.fillRect(
          c * tileSize + 2,
          r * tileSize + 2,
          tileSize - 4,
          tileSize - 4
        );
      }
    }

    // Recessed mortar joints
    ctx.strokeStyle = 'rgba(130, 122, 110, 0.38)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += tileSize) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft ambient occlusion contact shadow texture (radial or rectangular)
 * for grounding miniature buildings, trees, and the emerging Nita's Salon structure.
 */
export function createSoftContactShadowTexture(
  shape: 'rect' | 'radial' = 'rect'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    if (shape === 'radial') {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(22, 20, 17, 0.58)');
      grad.addColorStop(0.55, 'rgba(28, 25, 20, 0.26)');
      grad.addColorStop(1, 'rgba(28, 25, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    } else {
      // Feathered rectangular architectural footprint AO
      for (let i = 0; i < 28; i++) {
        const inset = i * 3.2;
        const alpha = Math.pow(i / 28, 1.8) * 0.036;
        ctx.fillStyle = `rgba(24, 21, 17, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.roundRect(inset, inset, 256 - inset * 2, 256 - inset * 2, 24);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
