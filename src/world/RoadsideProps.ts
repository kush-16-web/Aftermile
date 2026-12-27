import * as THREE from 'three';

interface RoadsideShared {
  postMat: THREE.MeshStandardMaterial;
  reflectorWhiteMat: THREE.MeshStandardMaterial;
  reflectorAmberMat: THREE.MeshStandardMaterial;
  chevronMat: THREE.MeshStandardMaterial;
  fuelAheadMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  barnRedMat: THREE.MeshStandardMaterial;
  barnRoofMat: THREE.MeshStandardMaterial;
  siloMat: THREE.MeshStandardMaterial;
  poleMat: THREE.MeshStandardMaterial;
  wireMat: THREE.LineBasicMaterial;
  apronMat: THREE.MeshStandardMaterial;
  boxGeo: THREE.BoxGeometry;
  cylGeo: THREE.CylinderGeometry;
  planeGeo: THREE.PlaneGeometry;
}

let cached: RoadsideShared | null = null;

function makeChevronTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(28, 10);
  ctx.lineTo(74, 10);
  ctx.lineTo(108, 64);
  ctx.lineTo(74, 118);
  ctx.lineTo(28, 118);
  ctx.lineTo(62, 64);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFuelAheadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 144);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FUEL', 128, 62);
  ctx.font = '600 28px sans-serif';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('300 M', 128, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getRoadsideShared(): RoadsideShared {
  if (cached) return cached;
  const chevTex = makeChevronTexture();
  const fuelTex = makeFuelAheadTexture();
  cached = {
    postMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.1 }),
    reflectorWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 1.05, roughness: 0.3 }),
    reflectorAmberMat: new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.15, roughness: 0.3 }),
    chevronMat: new THREE.MeshStandardMaterial({ map: chevTex, emissiveMap: chevTex, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.45, side: THREE.DoubleSide }),
    fuelAheadMat: new THREE.MeshStandardMaterial({ map: fuelTex, emissiveMap: fuelTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4, side: THREE.DoubleSide }),
    woodMat: new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.9, metalness: 0.0 }),
    barnRedMat: new THREE.MeshStandardMaterial({ color: 0x7c2d23, roughness: 0.88, metalness: 0.02 }),
    barnRoofMat: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78, metalness: 0.25 }),
    siloMat: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.45 }),
    poleMat: new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.92, metalness: 0.0 }),
    wireMat: new THREE.LineBasicMaterial({ color: 0x1f2937, transparent: true, opacity: 0.55 }),
    apronMat: new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.9, metalness: 0.02 }),
    boxGeo: new THREE.BoxGeometry(1, 1, 1),
    cylGeo: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
    planeGeo: new THREE.PlaneGeometry(1, 1),
  };
  return cached;
}

export function buildMilepost(isRight: boolean): THREE.Group {
  const s = getRoadsideShared();
  const g = new THREE.Group();
  const post = new THREE.Mesh(s.boxGeo, s.postMat);
  post.position.y = 0.5;
  post.scale.set(0.11, 1.0, 0.06);
  g.add(post);

  const tip = new THREE.Mesh(s.boxGeo, isRight ? s.reflectorAmberMat : s.reflectorWhiteMat);
  tip.position.set(0, 0.86, 0);
  tip.scale.set(0.125, 0.14, 0.075);
  g.add(tip);
  return g;
}

export function buildChevronBoard(curveSign: number): THREE.Group {
  const s = getRoadsideShared();
  const g = new THREE.Group();
  const post = new THREE.Mesh(s.boxGeo, s.poleMat);
  post.position.y = 0.9;
  post.scale.set(0.12, 1.8, 0.12);
  g.add(post);

  const board = new THREE.Mesh(s.planeGeo, s.chevronMat);
  board.position.set(0, 1.48, 0.08);
  board.scale.set(curveSign >= 0 ? 0.92 : -0.92, 0.92, 1);
  g.add(board);
  return g;
}

export function buildFuelAheadSign(): THREE.Group {
  const s = getRoadsideShared();
  const g = new THREE.Group();
  for (const px of [-0.65, 0.65]) {
    const post = new THREE.Mesh(s.boxGeo, s.siloMat);
    post.position.set(px, 1.55, 0);
    post.scale.set(0.1, 3.1, 0.1);
    g.add(post);
  }
  const board = new THREE.Mesh(s.planeGeo, s.fuelAheadMat);
  board.position.set(0, 2.55, 0.07);
  board.scale.set(2.1, 1.32, 1);
  g.add(board);
  return g;
}

/** Scenic viewing turnout placed at the 6 km hero crest facing the valley vista. */
export function buildCrestOverlookGroup(side: -1 | 1): THREE.Group {
  const s = getRoadsideShared();
  const dir = side;
  const g = new THREE.Group();
  g.name = 'aftermile-crest-overlook';

  // Paved lookout apron extending from shoulder edge outward
  const apron = new THREE.Mesh(s.boxGeo, s.apronMat);
  apron.position.set(0, -0.02, 0);
  apron.scale.set(12.5, 0.08, 44.0);
  apron.receiveShadow = true;
  g.add(apron);

  const skirt = new THREE.Mesh(s.boxGeo, s.poleMat);
  skirt.position.set(0, -0.82, 0);
  skirt.scale.set(12.7, 1.55, 44.2);
  g.add(skirt);

  // Timber post-and-rail fence along the vista edge
  const edgeX = 5.6 * dir;
  for (let z = -20; z <= 20; z += 4) {
    const post = new THREE.Mesh(s.boxGeo, s.woodMat);
    post.position.set(edgeX, 0.55, z);
    post.scale.set(0.18, 1.1, 0.18);
    post.castShadow = true;
    g.add(post);
  }
  for (const ry of [0.55, 0.95]) {
    const rail = new THREE.Mesh(s.boxGeo, s.woodMat);
    rail.position.set(edgeX, ry, 0);
    rail.scale.set(0.12, 0.12, 40.4);
    g.add(rail);
  }

  // Timber lookout shelter + bench
  const sx = 3.2 * dir;
  for (const px of [-1.4, 1.4]) {
    for (const pz of [-2.4, 2.4]) {
      const p = new THREE.Mesh(s.boxGeo, s.woodMat);
      p.position.set(sx + px, 1.45, pz);
      p.scale.set(0.22, 2.9, 0.22);
      p.castShadow = true;
      g.add(p);
    }
  }
  const roof = new THREE.Mesh(s.boxGeo, s.barnRoofMat);
  roof.position.set(sx, 3.0, 0);
  roof.scale.set(3.9, 0.24, 6.2);
  roof.castShadow = true;
  g.add(roof);

  const bench = new THREE.Mesh(s.boxGeo, s.woodMat);
  bench.position.set(sx + 0.6 * dir, 0.45, 0);
  bench.scale.set(0.55, 0.14, 2.6);
  g.add(bench);

  return g;
}

/** Wooden roadside utility pole with cross-arm and ceramic insulators. */
export function buildUtilityPole(): THREE.Group {
  const s = getRoadsideShared();
  const g = new THREE.Group();
  const pole = new THREE.Mesh(s.cylGeo, s.poleMat);
  pole.position.y = 4.6;
  pole.scale.set(0.24, 9.2, 0.24);
  pole.castShadow = true;
  g.add(pole);

  const arm = new THREE.Mesh(s.boxGeo, s.woodMat);
  arm.position.y = 8.4;
  arm.scale.set(2.4, 0.18, 0.18);
  g.add(arm);

  for (const ix of [-1.05, 0, 1.05]) {
    const ins = new THREE.Mesh(s.cylGeo, s.siloMat);
    ins.position.set(ix, 8.62, 0);
    ins.scale.set(0.14, 0.26, 0.14);
    g.add(ins);
  }
  return g;
}

/** Distant rural barn & grain silo silhouette for countryside horizon variety. */
export function buildBarnLandmarkGroup(variant: number): THREE.Group {
  const s = getRoadsideShared();
  const g = new THREE.Group();
  g.name = 'aftermile-barn-landmark';

  // Main barn body
  const wallMat = variant === 2 ? s.woodMat : s.barnRedMat;
  const body = new THREE.Mesh(s.boxGeo, wallMat);
  body.position.y = 4.2;
  body.scale.set(14.0, 8.4, 18.0);
  body.castShadow = false;
  body.receiveShadow = true;
  g.add(body);

  // Sloped pitched roof (two angled slabs)
  for (const side of [-1, 1]) {
    const slab = new THREE.Mesh(s.boxGeo, s.barnRoofMat);
    slab.position.set(side * 3.85, 9.8, 0);
    slab.scale.set(8.6, 0.4, 19.2);
    slab.rotation.z = -side * 0.42;
    g.add(slab);
  }

  // Tall metallic grain silo alongside barn (skip on variant 1 for variety)
  if (variant !== 1) {
    const silo = new THREE.Mesh(s.cylGeo, s.siloMat);
    silo.position.set(9.8, 7.2, -4.5);
    silo.scale.set(4.6, 14.4, 4.6);
    g.add(silo);
    const dome = new THREE.Mesh(s.cylGeo, s.barnRoofMat);
    dome.position.set(9.8, 14.8, -4.5);
    dome.scale.set(4.8, 1.2, 4.8);
    g.add(dome);
  }

  return g;
}
