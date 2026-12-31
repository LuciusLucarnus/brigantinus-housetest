import * as THREE from 'three';
import {
  material,
  glowMaterial,
  basicMaterial,
  box,
  cylinder,
  sphere,
  cone,
  torus,
  tube,
  tubeBetween,
  addGlow,
  glowSprite,
  createMotes,
  createStars,
  ribbonGeometry,
  mulberry32,
  clamp,
  lerp,
} from './helpers.js';
import { buildWolpertinger, buildNachtmahr, buildFish } from './creatures.js';

/* ================================================================ BAUMHAUS / WILDNIS */

export function buildWilderness({ low = false } = {}) {
  const group = new THREE.Group();
  group.name = 'Baumhaus mit Indoor-Wald';
  const rand = mulberry32(77);

  const bark = material(0x3d2b20, { roughness: 0.96 });
  const barkLight = material(0x5b3e2b, { roughness: 0.94 });
  const barkDark = material(0x2a1c15, { roughness: 0.97 });
  const wood = material(0x4c3322, { roughness: 0.88 });
  const woodWarm = material(0x6d4a2e, { roughness: 0.86 });
  const woodDark = material(0x2a1b12, { roughness: 0.92 });
  const mossMat = material(0x346b3a, { roughness: 1 });
  const mossLight = material(0x4e8a4d, { roughness: 1 });
  const leafDark = material(0x17452f, { roughness: 0.96, flatShading: true });
  const leafMid = material(0x24603f, { roughness: 0.95, flatShading: true });
  const leafWarm = material(0x3b6a36, { roughness: 0.95, flatShading: true });

  // Waldboden
  const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 48), material(0x0f2719, { roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.42;
  group.add(ground);

  // Hintergrundwald
  for (let i = 0; i < (low ? 9 : 15); i += 1) {
    const x = -15 + rand() * 30;
    const z = -21 + rand() * 13;
    const height = 12 + rand() * 6;
    const radius = 0.34 + rand() * 0.36;
    const trunkMat = i % 2 ? bark : barkDark;
    cylinder(group, [radius * 0.7, radius], height, [x, height / 2 - 0.5, z], trunkMat, { segments: 8 });
    // Wurzelnde Baumfüße
    sphere(group, radius * 1.7, [x, 0.1, z], trunkMat, { scale: [1.2, 0.5, 1.2], widthSegments: 10, heightSegments: 7 });
  }
  // Baumkronen als Instanzen
  const foliageGeo = new THREE.IcosahedronGeometry(1, 1);
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, flatShading: true });
  const canopyCount = low ? 52 : 108;
  const canopy = new THREE.InstancedMesh(foliageGeo, foliageMat, canopyCount);
  const dummy = new THREE.Object3D();
  const palette = [0x123d2d, 0x1a4b36, 0x1e5a40, 0x2b6040, 0x183f33, 0x275338];
  for (let i = 0; i < canopyCount; i += 1) {
    const layer = i / canopyCount;
    let x;
    let y;
    let z;
    if (layer < 0.58) {
      // ferne Baumkronen
      x = (rand() - 0.5) * 30;
      z = -22 + rand() * 15;
      y = 5.5 + rand() * 7.5;
    } else if (layer < 0.82) {
      // hohes Blätterdach
      const side = rand() > 0.5 ? 1 : -1;
      x = side * (2.8 + rand() * 7.5);
      z = -6.5 + rand() * 9.5;
      y = 8.2 + rand() * 3.8;
    } else {
      // niedrige Büsche seitlich
      const side = rand() > 0.5 ? 1 : -1;
      x = side * (5.2 + rand() * 5.6);
      z = -5.5 + rand() * 7;
      y = 1.2 + rand() * 3.0;
    }
    const scale = 1.25 + rand() * 2.1;
    dummy.position.set(x, y, z);
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    dummy.scale.set(scale * (0.9 + rand() * 0.5), scale * (0.72 + rand() * 0.35), scale * (0.9 + rand() * 0.4));
    dummy.updateMatrix();
    canopy.setMatrixAt(i, dummy.matrix);
    canopy.setColorAt(i, new THREE.Color(palette[Math.floor(rand() * palette.length)]));
  }
  canopy.instanceMatrix.needsUpdate = true;
  if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true;
  group.add(canopy);

  // Baumhaus-Deck
  cylinder(group, [5.35, 5.55], 0.3, [0, -0.16, -1.3], wood, { segments: 40 });
  const deckTop = cylinder(group, [5.2, 5.2], 0.08, [0, 0.01, -1.3], woodWarm, { segments: 40 });
  // Dielenlinien
  for (let i = -4; i <= 4; i += 1) {
    box(group, [0.045, 0.02, 7.5], [i * 1.05, 0.055, 0.1], woodDark);
  }
  // Deckkante
  const deckEdge = torus(group, 5.3, 0.15, [0, -0.04, -1.3], woodDark, { radialSegments: 8, tubularSegments: 60 });
  deckEdge.rotation.x = Math.PI / 2;
  // Balustrade hinten links und rechts
  const addRail = (startAngle, endAngle, steps) => {
    const pts = [];
    for (let i = 0; i <= steps; i += 1) {
      const a = lerp(startAngle, endAngle, i / steps);
      const x = Math.cos(a) * 5.0;
      const z = -1.3 + Math.sin(a) * 5.0;
      pts.push([x, 1.25, z]);
      if (i % 2 === 0) {
        cylinder(group, [0.07, 0.09], 1.35, [x, 0.68, z], wood, { segments: 7 });
        sphere(group, 0.11, [x, 1.4, z], woodWarm, { widthSegments: 8, heightSegments: 6 });
      }
    }
    tube(group, pts, 0.065, woodWarm, { segments: steps * 6, radialSegments: 6 });
  };
  addRail(Math.PI * 1.12, Math.PI * 1.85, 10);
  addRail(-Math.PI * 0.85, -Math.PI * 0.12, 10);

  // zentraler Baumstamm
  const trunkBase = new THREE.Vector3(0, 0, -1.3);
  cylinder(group, [1.35, 1.95], 11.5, [0, 5.45, -1.3], bark, { segments: 22 });
  // Rindenrippen
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 5; k += 1) {
      const y = 0.3 + k * 2.0;
      const r = lerp(1.92, 1.4, k / 5) + 0.05;
      const twist = a + k * 0.24;
      pts.push([Math.cos(twist) * r, y, -1.3 + Math.sin(twist) * r]);
    }
    tube(group, pts, 0.13, i % 2 ? barkDark : barkLight, { segments: 36, radialSegments: 6 });
  }
  // Wurzeln
  const roots = [
    [[-0.7, 0.75, -0.8], [-1.45, 0.34, -0.15], [-2.45, 0.16, 0.45], [-3.45, 0.07, 0.85], [-4.25, 0.04, 0.6]],
    [[0.55, 0.75, -0.65], [0.95, 0.36, -0.05], [0.82, 0.16, 0.66], [0.52, 0.06, 1.14]],
    [[0.85, 0.8, -0.55], [1.82, 0.34, 0.16], [2.45, 0.16, 0.72], [3.25, 0.07, 1.08], [4.05, 0.04, 0.92]],
    [[-1.25, 0.8, -1.25], [-2.55, 0.36, -1.85], [-3.9, 0.14, -1.45], [-4.9, 0.05, -1.75]],
    [[1.3, 0.8, -1.05], [2.65, 0.36, -1.9], [3.95, 0.15, -1.55], [4.8, 0.05, -1.85]],
    [[-0.2, 0.8, -2.2], [-0.55, 0.35, -3.5], [-1.3, 0.12, -4.55]],
  ];
  roots.forEach((pts, i) => {
    tube(group, pts, 0.31 - i * 0.015, i % 2 ? bark : barkLight, { segments: 34, radialSegments: 8 });
    const end = pts[pts.length - 1];
    sphere(group, 0.26, end, barkDark, { scale: [1.2, 0.6, 1.2], widthSegments: 10, heightSegments: 7 });
    // Moos auf der Wurzel
    const mid = pts[2];
    sphere(group, 0.42, [mid[0], mid[1] + 0.2, mid[2]], mossMat, { scale: [1.25, 0.28, 0.9], rotation: [0, i * 0.3, 0], widthSegments: 12, heightSegments: 8 });
  });
  // große Äste
  tube(group, [[-1.3, 6.2, -1.3], [-3.0, 6.9, -1.2], [-4.9, 8.0, -1.6], [-6.2, 7.6, -2.2]], 0.34, bark, { segments: 26, radialSegments: 8 });
  tube(group, [[1.3, 6.5, -1.3], [3.0, 7.5, -1.2], [4.9, 8.7, -1.7], [6.4, 8.2, -2.3]], 0.34, bark, { segments: 26, radialSegments: 8 });
  tube(group, [[0.2, 7.4, -2.2], [0.6, 8.4, -4.4], [1.6, 9.4, -6.4]], 0.27, barkLight, { segments: 20, radialSegments: 8 });
  // Moos und Blattpolster an den Ästen
  [
    [-4.2, 7.6, -1.5, 1.5],
    [4.3, 8.2, -1.5, 1.6],
    [1.0, 9.0, -5.2, 1.4],
  ].forEach(([x, y, z, s], i) => sphere(group, s, [x, y, z], i === 1 ? leafMid : leafDark, { scale: [1.3, 0.6, 1.1], widthSegments: 8, heightSegments: 6 }));

  // Wendeltreppe um den Stamm
  const stepCount = low ? 22 : 28;
  const stepStart = 0.55;
  const stepEnd = 0.55 + Math.PI * 3.6;
  const stairRadius = 2.5;
  const railPoints = [];
  for (let i = 0; i <= stepCount; i += 1) {
    const u = i / stepCount;
    const a = lerp(stepStart, stepEnd, u);
    const y = 0.36 + u * 5.6;
    const x = Math.cos(a) * stairRadius;
    const z = -1.3 + Math.sin(a) * stairRadius;
    const step = box(group, [1.02, 0.1, 0.58], [x, y, z], i % 3 === 0 ? woodWarm : wood);
    step.rotation.y = -(a + Math.PI / 2);
    step.rotation.z = 0.03 * Math.sin(i);
    // Stufenhalterung
    if (i % 4 === 0) {
      tubeBetween(group, [Math.cos(a) * 1.75, y + 0.02, -1.3 + Math.sin(a) * 1.75], [Math.cos(a) * 3.0, y + 0.02, -1.3 + Math.sin(a) * 3.0], 0.085, woodDark, { segments: 7 });
    }
    // Geländerstützen
    if (i % 2 === 0) {
      const rx = Math.cos(a) * (stairRadius + 0.5);
      const rz = -1.3 + Math.sin(a) * (stairRadius + 0.5);
      cylinder(group, [0.045, 0.055], 1.02, [rx, y + 0.5, rz], woodDark, { segments: 6 });
    }
    railPoints.push([Math.cos(a) * (stairRadius + 0.5), y + 1.02, -1.3 + Math.sin(a) * (stairRadius + 0.5)]);
  }
  tube(group, railPoints, 0.065, woodWarm, { segments: stepCount * 8, radialSegments: 6 });
  // obere Plattform
  const endAngle = stepEnd;
  const platX = Math.cos(endAngle) * 2.5;
  const platZ = -1.3 + Math.sin(endAngle) * 2.5;
  const platform = cylinder(group, [1.45, 1.45], 0.13, [platX, 6.02, platZ], wood, { segments: 22 });
  tube(group, [[platX - 1.0, 6.95, platZ], [platX, 7.05, platZ - 0.6], [platX + 1.0, 6.95, platZ]], 0.055, woodWarm, { segments: 16, radialSegments: 6 });
  // magische Liane als Aufzug
  tube(group, [[-2.4, 6.15, 1.2], [-2.0, 4.0, 1.55], [-1.7, 2.0, 1.2], [-2.1, 0.3, 1.6]], 0.055, material(0x4a7a3c, { roughness: 0.85, emissive: 0x2d6b3e, emissiveIntensity: 0.35 }), { segments: 28, radialSegments: 6 });
  for (let i = 0; i < 5; i += 1) {
    const t = i / 5;
    const wrap = cylinder(group, [0.16, 0.16], 0.06, [lerp(-2.4, -2.1, t) + 0.04, 5.6 - t * 5.1, lerp(1.2, 1.6, t) + 0.06], woodWarm, { rotation: [Math.PI / 2, 0, 0], segments: 10 });
    wrap.rotation.z = 1.56;
  }

  // Hängematte
  const hammockMat = material(0xd8b37e, { roughness: 0.95, side: THREE.DoubleSide });
  const hammock = new THREE.Mesh(ribbonGeometry([[-4.55, 3.72, -0.5], [-3.65, 3.22, -0.3], [-2.7, 2.98, -0.2], [-1.75, 3.42, -0.45]], 0.92, 26), hammockMat);
  group.add(hammock);
  tube(group, [[-4.6, 3.76, -0.5], [-4.7, 4.3, -0.6]], 0.03, material(0x9c845f, { roughness: 0.9 }), { segments: 6, radialSegments: 5 });
  tubeBetween(group, [-4.55, 3.72, -0.5], [-5.0, 4.55, -1.0], 0.035, material(0x8f7a5a, { roughness: 0.9 }), { segments: 6 });
  tubeBetween(group, [-1.75, 3.42, -0.45], [-1.25, 4.2, -1.1], 0.035, material(0x8f7a5a, { roughness: 0.9 }), { segments: 6 });

  // schwebende Laternen
  const lanterns = [];
  const lanternSpecs = [
    [-3.7, 4.9, 0.9, 0xffd48a],
    [3.9, 5.2, 0.2, 0xffd48a],
    [-0.9, 5.8, 1.3, 0x9cebd4],
    [2.7, 3.9, -2.6, 0x9cebd4],
  ];
  lanternSpecs.forEach(([x, y, z, color], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    group.add(pivot);
    cylinder(pivot, [0.025, 0.025], 1.8, [0, 0.95, 0], woodDark, { segments: 5 });
    sphere(pivot, 0.2, [0, 0, 0], basicMaterial(0xfff3d4, { toneMapped: false }), { widthSegments: 12, heightSegments: 8 });
    torus(pivot, 0.23, 0.03, [0, 0, 0], material(0x7b5a38, { roughness: 0.5, metalness: 0.5 }), { rotation: [Math.PI / 2, 0, 0], radialSegments: 5, tubularSegments: 18 });
    torus(pivot, 0.23, 0.025, [0, 0, 0], material(0x7b5a38, { roughness: 0.5, metalness: 0.5 }), { rotation: [0, 0, 0], radialSegments: 5, tubularSegments: 18 });
    addGlow(pivot, color, 1.7, 0, 0, 0, 0.6);
    lanterns.push({ pivot, baseX: x, phase: i * 1.2, speed: 0.45 + i * 0.07 });
  });
  const warmLight1 = new THREE.PointLight(0xffc77a, 26, 12, 1.9);
  warmLight1.position.set(-3.7, 4.7, 0.9);
  group.add(warmLight1);
  const warmLight2 = new THREE.PointLight(0xffc77a, 22, 11, 1.9);
  warmLight2.position.set(3.8, 4.9, 0.2);
  group.add(warmLight2);

  // Leuchtende Pflanzen
  const glowMushroom = (x, y, z, scale = 1, color = 0x66e6d0) => {
    const still = material(0xe8dfca, { roughness: 0.9 });
    cylinder(group, [0.055 * scale, 0.095 * scale], 0.34 * scale, [x, y + 0.17 * scale, z], still, { segments: 8 });
    const cap = sphere(group, 0.23 * scale, [x, y + 0.36 * scale, z], glowMaterial(color, 1.25, { roughness: 0.5 }), { scale: [1.15, 0.55, 1.05], widthSegments: 14, heightSegments: 10 });
    addGlow(group, color, 0.85 * scale, x, y + 0.38 * scale, z, 0.55);
    return cap;
  };
  const glowFlower = (x, y, z, scale = 1, color = 0x7de8ff) => {
    const stem = material(0x3f7d4b, { roughness: 0.9 });
    tube(group, [[x, y, z], [x + 0.08 * scale, y + 0.55 * scale, z + 0.04 * scale], [x - 0.04 * scale, y + 1.05 * scale, z]], 0.035 * scale, stem, { segments: 10, radialSegments: 5 });
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const petal = sphere(group, 0.2 * scale, [x - 0.04 * scale + Math.cos(a) * 0.26 * scale, y + 1.05 * scale + Math.sin(a) * 0.26 * scale, z + 0.02], glowMaterial(color, 0.95, { roughness: 0.5, side: THREE.DoubleSide }), { scale: [1.1, 0.62, 0.22], rotation: [0, 0, a], widthSegments: 12, heightSegments: 8 });
      petal.name = 'bluetenblatt';
    }
    sphere(group, 0.13 * scale, [x - 0.04 * scale, y + 1.05 * scale, z + 0.07], basicMaterial(0xfff6cf, { toneMapped: false }), { widthSegments: 10, heightSegments: 8 });
    addGlow(group, color, 1.9 * scale, x - 0.04 * scale, y + 1.05 * scale, z, 0.5);
    // Blätter
    for (let i = 0; i < 3; i += 1) {
      const a = i * 2.1 + 0.5;
      const leaf = cone(group, 0.13 * scale, 0.6 * scale, [x + Math.cos(a) * 0.25 * scale, y + 0.35 * scale + i * 0.12, z + Math.sin(a) * 0.1], material(0x2f7a4c, { roughness: 0.9 }), { segments: 6 });
      leaf.rotation.z = Math.cos(a) * 0.9;
      leaf.scale.z = 0.35;
    }
  };
  const fern = (x, z, scale = 1, colorMat = leafMid) => {
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2 + 0.2;
      const frond = cone(group, 0.13 * scale, 1.05 * scale, [x + Math.cos(a) * 0.32 * scale, 0.42 * scale, z + Math.sin(a) * 0.32 * scale], colorMat, { segments: 6 });
      frond.rotation.z = Math.cos(a) * 1.05;
      frond.rotation.x = -Math.sin(a) * 1.05;
      frond.scale.z = 0.22;
    }
  };
  // Moospolster
  [
    [-2.4, 0.13, 0.4, 1.55, 0.9],
    [2.35, 0.13, 0.45, 1.4, 0.9],
    [-1.2, 0.12, 1.35, 1.15, 0.75],
    [0.45, 0.12, 1.75, 0.95, 0.62],
    [3.55, 0.13, 0.6, 1.1, 0.72],
    [-3.7, 0.12, -0.7, 1.25, 0.8],
    [2.15, 0.12, 2.25, 0.95, 0.62],
  ].forEach(([x, y, z, sx, sz], i) => {
    sphere(group, 0.75, [x, y, z], i % 2 ? mossLight : mossMat, { scale: [sx, 0.17, sz], widthSegments: 14, heightSegments: 8 });
  });

  // leuchtende Pilze an Wurzeln und Treppe
  [
    [-2.7, 0.18, 0.82, 0.9, 0x66e6d0],
    [-2.25, 0.14, 0.6, 0.62, 0x8cf0da],
    [-3.4, 0.08, 0.35, 0.78, 0x66e6d0],
    [3.25, 0.17, 0.98, 0.88, 0x8be0ff],
    [3.6, 0.09, 0.65, 0.58, 0x66e6d0],
    [-0.65, 0.1, 1.72, 0.68, 0xb6f07a],
    [0.85, 0.09, 1.95, 0.52, 0x8be0ff],
    [4.25, 0.08, -0.5, 0.8, 0xffd27a],
    [-4.2, 0.08, 1.35, 0.72, 0x8be0ff],
    [-1.75, 1.05, 1.15, 0.62, 0x66e6d0],
    [1.5, 1.7, 1.25, 0.58, 0x8cf0da],
    [2.75, 0.08, 2.75, 0.66, 0xb6f07a],
  ].forEach(([x, y, z, s, c]) => glowMushroom(x, y, z, s, c));

  glowFlower(-3.85, 0.1, -1.65, 1.15, 0x7de8ff);
  glowFlower(3.7, 0.1, -1.35, 1.0, 0xffa8dd);
  glowFlower(-1.55, 0.12, -0.25, 0.66, 0xb9f58c);
  glowFlower(4.15, 0.1, 1.65, 0.74, 0x7de8ff);

  fern(-4.25, 0.45, 1.25, leafMid);
  fern(-3.15, 2.15, 1.05, leafDark);
  fern(4.55, 0.25, 1.2, leafMid);
  fern(3.15, 2.85, 0.95, leafMid);
  fern(-1.25, 2.6, 0.9, leafDark);

  // Kletterpflanzen an der Treppe
  const vineMat = material(0x2e6b42, { roughness: 0.9, emissive: 0x123b26, emissiveIntensity: 0.45 });
  for (let i = 0; i < 3; i += 1) {
    const start = 0.8 + i * 0.7;
    const pts = [];
    for (let k = 0; k < 5; k += 1) {
      const a = start + k * 0.22;
      pts.push([Math.cos(a) * (2.0 + (k % 2) * 0.12), 0.3 + k * 0.85 + i * 0.8, -1.3 + Math.sin(a) * (2.0 + (k % 2) * 0.12)]);
    }
    tube(group, pts, 0.04, vineMat, { segments: 24, radialSegments: 5 });
    for (let k = 0; k < 5; k += 1) {
      const p = pts[k];
      const leaf = sphere(group, 0.17, [p[0] + (k % 2 ? 0.18 : -0.16), p[1] + 0.1, p[2] + 0.12], k % 2 ? leafMid : mossLight, { scale: [1.2, 0.5, 0.75], widthSegments: 8, heightSegments: 6 });
      leaf.name = 'rankenblatt';
    }
  }
  // magische Kräuter und Leuchtpflanzen in Töpfen am Rand
  glowMushroom(-4.45, 0.12, 2.2, 0.75, 0x66e6d0);
  glowMushroom(4.65, 0.1, 2.3, 0.7, 0xffd27a);

  // Wolpertinger zwischen den Wurzeln
  const wolpertinger = buildWolpertinger({ scale: 0.76 });
  wolpertinger.position.set(1.58, 0.02, 0.55);
  wolpertinger.rotation.y = -0.16;
  group.add(wolpertinger);
  addGlow(group, 0xffdfae, 3.4, 1.58, 1.2, 0.95, 0.3);
  const sunSpot = new THREE.PointLight(0xffd7a0, 22, 8, 1.9);
  sunSpot.position.set(1.2, 2.6, 2.2);
  group.add(sunSpot);
  // kleines Pilzpaar direkt neben ihm
  glowMushroom(0.42, 0.12, 1.05, 0.6, 0xb6f07a);

  // Glühwürmchen und Licht
  const fireflies = createMotes({
    count: low ? 48 : 110,
    min: [-6.0, 0.5, -2.6],
    max: [6.0, 6.5, 4.0],
    color: 0xb6f58a,
    size: low ? 0.22 : 0.18,
    opacity: 0.82,
    seed: 91,
    speed: 0.34,
    amplitude: 0.5,
  });
  group.add(fireflies);
  const cyanMotes = createMotes({
    count: low ? 26 : 58,
    min: [-5.2, 0.3, -1.8],
    max: [5.2, 4.2, 2.8],
    color: 0x8fe9ff,
    size: low ? 0.2 : 0.16,
    opacity: 0.7,
    seed: 17,
    speed: 0.28,
    amplitude: 0.42,
  });
  group.add(cyanMotes);

  group.add(new THREE.HemisphereLight(0x85c6ab, 0x1a2c1d, 1.55));
  const moonLight = new THREE.DirectionalLight(0xc4efd8, 1.9);
  moonLight.position.set(4, 10, 7);
  group.add(moonLight);
  const mossLight3 = new THREE.PointLight(0x6fe8c6, 26, 13, 1.8);
  mossLight3.position.set(-3.3, 1.4, 0.4);
  group.add(mossLight3);
  const forestRim = new THREE.PointLight(0x6aa8ff, 38, 30, 1.6);
  forestRim.position.set(-2, 6, -9);
  group.add(forestRim);

  const shots = [
    {
      from: [4.9, 2.7, 10.5],
      to: [2.1, 3.0, 8.8],
      lookFrom: [0.5, 2.7, -0.8],
      lookTo: [0.55, 2.85, -0.8],
      duration: 32,
    },
    {
      from: [-4.2, 2.4, 9.6],
      to: [-1.5, 3.05, 8.6],
      lookFrom: [0.65, 2.7, -0.85],
      lookTo: [0.85, 2.85, -0.85],
      duration: 32,
    },
    {
      from: [1.4, 4.0, 11.0],
      to: [3.8, 2.6, 9.0],
      lookFrom: [0.4, 2.7, -0.8],
      lookTo: [0.55, 2.8, -0.8],
      duration: 32,
    },
  ];

  group.userData.tick = (ctx) => {
    const { time } = ctx;
    fireflies.userData.tick(time);
    cyanMotes.userData.tick(time);
    wolpertinger.userData.tick(time);
    canopy.rotation.y = Math.sin(time * 0.08) * 0.01;
    lanterns.forEach(({ pivot, baseX, phase, speed }) => {
      pivot.rotation.z = Math.sin(time * speed + phase) * 0.09;
      pivot.rotation.x = Math.cos(time * speed * 0.8 + phase) * 0.05;
      pivot.position.x = baseX + Math.sin(time * speed * 0.5 + phase) * 0.06;
    });
    // Glühen der Blumen leicht pulsieren
    const pulse = 0.5 + 0.5 * Math.sin(time * 1.7);
    sunSpot.intensity = 20 + pulse * 5;
    mossLight3.intensity = 24 + Math.sin(time * 1.3 + 0.8) * 4;
    // obere Treppenplattform bleibt ruhig
    platform.rotation.y = 0;
  };

  return {
    kind: 'wilderness',
    group,
    bg: 0x05130e,
    fog: [0x071912, 0.0135],
    exposure: 1.14,
    shots,
    tick: group.userData.tick,
  };
}
