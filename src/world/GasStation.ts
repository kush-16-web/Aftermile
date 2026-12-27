import * as THREE from 'three';

export interface GasStationShared {
  apronMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  roofMat: THREE.MeshStandardMaterial;
  wallMat: THREE.MeshStandardMaterial;
  metalMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  canopyLightMat: THREE.MeshStandardMaterial;
  lightPoolMat: THREE.MeshBasicMaterial;
  trimMats: THREE.MeshStandardMaterial[];
  signMats: THREE.MeshStandardMaterial[];
  pumpBodyMat: THREE.MeshStandardMaterial;
  pumpScreenMat: THREE.MeshStandardMaterial;
  yellowMat: THREE.MeshStandardMaterial;
  lineMat: THREE.MeshStandardMaterial;
  hedgeMat: THREE.MeshStandardMaterial;
  darkMat: THREE.MeshStandardMaterial;
  boxGeo: THREE.BoxGeometry;
  cylGeo: THREE.CylinderGeometry;
  planeGeo: THREE.PlaneGeometry;
}

const TRIM_COLORS = [0xd97706, 0x0f766e, 0xb91c1c];
const SIGN_LABELS = ['AFTERMILE', 'COASTWAY', 'SUNSET'];

let cachedShared: GasStationShared | null = null;

function makeLightPoolTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255, 224, 168, 0.58)');
  grad.addColorStop(0.45, 'rgba(255, 198, 120, 0.28)');
  grad.addColorStop(0.8, 'rgba(255, 175, 95, 0.08)');
  grad.addColorStop(1.0, 'rgba(255, 160, 80, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePriceSignTexture(label: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 492);

  // Header band
  ctx.fillStyle = accentHex;
  ctx.fillRect(14, 14, 228, 108);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 60);
  ctx.font = '600 22px sans-serif';
  ctx.fillText('FUEL & STOP', 128, 96);

  // Price rows
  const rows: Array<[string, string, string]> = [
    ['UNLEADED', '3.89', '#fde68a'],
    ['SUPER 98', '4.29', '#a7f3d0'],
    ['DIESEL', '4.05', '#bae6fd'],
  ];
  rows.forEach(([name, price, color], i) => {
    const y = 178 + i * 102;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(28, y - 36, 200, 74);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(name, 128, y - 16);
    ctx.fillStyle = color;
    ctx.font = 'bold 42px monospace';
    ctx.fillText(price, 128, y + 18);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getGasStationShared(): GasStationShared {
  if (cachedShared) return cachedShared;
  const trimMats = TRIM_COLORS.map((c) => new THREE.MeshStandardMaterial({
    color: c,
    emissive: c,
    emissiveIntensity: 0.42,
    roughness: 0.45,
    metalness: 0.15,
  }));
  const signMats = TRIM_COLORS.map((c, i) => {
    const hex = '#' + c.toString(16).padStart(6, '0');
    const tex = makePriceSignTexture(SIGN_LABELS[i], hex);
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 1.35, // triggers subtle HDR bloom under ACES Filmic
      roughness: 0.35,
      metalness: 0.1,
    });
  });

  cachedShared = {
    apronMat: new THREE.MeshStandardMaterial({ color: 0x2f333a, roughness: 0.88, metalness: 0.05 }),
    concreteMat: new THREE.MeshStandardMaterial({ color: 0x7a7d82, roughness: 0.9, metalness: 0.04 }),
    roofMat: new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.65, metalness: 0.2 }),
    wallMat: new THREE.MeshStandardMaterial({ color: 0xcbd5c8, roughness: 0.82, metalness: 0.02 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.72 }),
    glassMat: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xffd28a,
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.4,
    }),
    canopyLightMat: new THREE.MeshStandardMaterial({
      color: 0xfff7e6,
      emissive: 0xffdfb0,
      emissiveIntensity: 2.1, // warm canopy glow blooms softly
      roughness: 0.3,
    }),
    lightPoolMat: new THREE.MeshBasicMaterial({
      map: makeLightPoolTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    trimMats,
    signMats,
    pumpBodyMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5, metalness: 0.15 }),
    pumpScreenMat: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.1,
      roughness: 0.25,
    }),
    yellowMat: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55, metalness: 0.1 }),
    lineMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 }),
    hedgeMat: new THREE.MeshStandardMaterial({ color: 0x3a4e26, roughness: 0.94 }),
    darkMat: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.2 }),
    boxGeo: new THREE.BoxGeometry(1, 1, 1),
    cylGeo: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
    planeGeo: new THREE.PlaneGeometry(1, 1),
  };
  return cachedShared;
}

/**
 * Builds a modular, zero-PointLight roadside gas station aligned in local space:
 * - Local X runs away from the highway (+X = further off-road, highway shoulder sits at x = -8.5)
 * - Local Z runs along the highway
 * - Local Y = 0 sits at road surface elevation
 * Caller positions the group at the road point `(s, side * 16.5)` and rotates Y to match road heading.
 */
export function buildGasStationGroup(side: -1 | 1, variant: number): THREE.Group {
  const s = getGasStationShared();
  const v = ((variant % s.trimMats.length) + s.trimMats.length) % s.trimMats.length;
  const trim = s.trimMats[v];
  const signMat = s.signMats[v];

  const group = new THREE.Group();
  group.name = 'aftermile-gas-station';
  // Mirror across X when placed on the left side so canopy & store always face the highway.
  const dir = side;

  const box = (mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, cast = true, receive = true) => {
    const m = new THREE.Mesh(s.boxGeo, mat);
    m.position.set(x * dir, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = cast;
    m.receiveShadow = receive;
    group.add(m);
    return m;
  };

  // 1. Paved pull-off apron (connects from shoulder edge inward to store)
  // Group center sits at offset = 17.5m from road centerline, so road shoulder (8m) is at local x = -9.5m
  box(s.apronMat, 2.0, -0.02, 0, 24.0, 0.08, 64.0, false, true);
  // Concrete foundation skirt under apron so it sits cleanly on gently sloped terrain
  box(s.concreteMat, 2.0, -0.85, 0, 24.2, 1.6, 64.2, false, true);

  // 2. Canopy slab + colored trim stripe + 4 steel columns
  const canopyY = 5.4;
  box(s.roofMat, -0.6, canopyY, 0, 11.2, 0.55, 22.0);
  box(trim, -0.6, canopyY + 0.04, 0, 11.45, 0.28, 22.25, false, false);
  for (const px of [-4.2, 3.0]) {
    for (const pz of [-7.5, 7.5]) {
      const col = new THREE.Mesh(s.cylGeo, s.metalMat);
      col.position.set(px * dir, canopyY * 0.5, pz);
      col.scale.set(0.46, canopyY, 0.46);
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);
    }
  }

  // 3. Emissive ceiling light strips (blooms gently via UnrealBloomPass)
  for (const lz of [-5.2, 0, 5.2]) {
    box(s.canopyLightMat, -0.6, canopyY - 0.30, lz, 7.6, 0.06, 0.75, false, false);
  }

  // 4. Baked warm radial light pool on the apron (ZERO real PointLights!)
  const pool = new THREE.Mesh(s.planeGeo, s.lightPoolMat);
  pool.rotation.x = -Math.PI * 0.5;
  pool.position.set(-0.6 * dir, 0.035, 0);
  pool.scale.set(19, 28, 1);
  group.add(pool);

  // 5. Two pump islands with glowing display screens
  for (const iz of [-4.6, 4.6]) {
    box(s.concreteMat, -0.6, 0.14, iz, 2.2, 0.28, 6.2);
    for (const px of [-0.6, 0.0]) {
      // offset along island Z for 2 pumps per island
      const pz = iz + (px === -0.6 ? -1.4 : 1.4);
      box(s.pumpBodyMat, -0.6, 1.05, pz, 0.78, 1.65, 0.92);
      box(trim, -0.6, 1.92, pz, 0.84, 0.26, 0.98, false, false);
      box(s.pumpScreenMat, -1.01, 1.32, pz, 0.05, 0.36, 0.52, false, false);
      box(s.pumpScreenMat, -0.19, 1.32, pz, 0.05, 0.36, 0.52, false, false);
    }
    // Yellow steel safety bollards protecting each end of the pump island
    for (const bz of [iz - 3.35, iz + 3.35]) {
      const bollard = new THREE.Mesh(s.cylGeo, s.yellowMat);
      bollard.position.set(-0.6 * dir, 0.52, bz);
      bollard.scale.set(0.18, 1.04, 0.18);
      bollard.castShadow = true;
      group.add(bollard);
    }
  }

  // 6. Small roadside convenience store behind the canopy
  const storeX = 9.2;
  box(s.wallMat, storeX, 2.1, -1.5, 7.4, 4.2, 16.5);
  box(s.roofMat, storeX, 4.35, -1.5, 8.2, 0.45, 17.3);
  box(trim, storeX - 0.1, 4.28, -1.5, 8.35, 0.26, 17.45, false, false);
  // Warm glowing storefront window facing highway
  box(s.glassMat, storeX - 3.74, 1.65, -1.5, 0.12, 2.2, 11.4, false, false);
  // Rooftop HVAC unit for realistic silhouette
  box(s.metalMat, storeX + 0.6, 4.95, 2.2, 2.4, 0.9, 2.8);
  // Storefront vending machine / ice chest + trash bin
  box(s.pumpBodyMat, storeX - 4.15, 0.95, 5.2, 0.95, 1.9, 1.25);
  box(s.pumpScreenMat, storeX - 4.65, 1.1, 5.2, 0.05, 1.2, 0.9, false, false);
  box(s.darkMat, storeX - 4.2, 0.55, -8.2, 0.72, 1.1, 0.72);
  // Painted parking bay lines in front of the store
  for (let pz = -7.5; pz <= 4.5; pz += 3.0) {
    box(s.lineMat, storeX - 5.6, 0.03, pz, 3.2, 0.015, 0.14, false, true);
  }
  // Low perimeter hedge strip grounding the back edge of the station lot
  box(s.hedgeMat, 13.6, 0.55, 0, 1.4, 1.1, 58.0, true, true);
  box(s.hedgeMat, 4.0, 0.48, -31.2, 19.0, 0.96, 1.4, true, true);
  box(s.hedgeMat, 4.0, 0.48, 31.2, 19.0, 0.96, 1.4, true, true);
  // Small baked storefront glow pool
  const storePool = new THREE.Mesh(s.planeGeo, s.lightPoolMat);
  storePool.rotation.x = -Math.PI * 0.5;
  storePool.position.set((storeX - 5.2) * dir, 0.032, -1.5);
  storePool.scale.set(7.5, 15.0, 1);
  group.add(storePool);

  // 7. Tall highway price pylon sign (readable along Z from 600-800m away!)
  const signX = -6.8;
  const signZ = -21.0;
  box(s.metalMat, signX, 5.2, signZ, 0.42, 10.4, 0.42);
  box(s.metalMat, signX, 9.0, signZ, 2.7, 5.1, 0.46, false, false);
  for (const face of [-1, 1]) {
    const board = new THREE.Mesh(s.planeGeo, signMat);
    board.position.set(signX * dir, 9.0, signZ + face * 0.25);
    board.scale.set(2.45, 4.8, 1);
    board.rotation.y = face === 1 ? 0 : Math.PI;
    group.add(board);
  }

  return group;
}
