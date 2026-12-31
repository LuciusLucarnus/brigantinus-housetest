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
  capsule,
  tube,
  tubeBetween,
  extrudeShape,
  glowSprite,
  addGlow,
  clamp,
  lerp,
  easeInCubic,
  easeOutCubic,
  easeInOutSine,
} from './helpers.js';

/* ---------------------------------------------------------------- Donnervogel */

export function buildThunderbird({ scale = 1, accent = 0x4f9bff } = {}) {
  const group = new THREE.Group();
  group.name = 'Donnervogel';
  const bodyMat = material(0x1b3158, { roughness: 0.58, metalness: 0.22, emissive: 0x10234a, emissiveIntensity: 0.6 });
  const wingMat = material(0x274b80, { roughness: 0.55, metalness: 0.2, emissive: accent, emissiveIntensity: 0.16, side: THREE.DoubleSide });
  const wingInnerMat = material(0x3e6ca3, { roughness: 0.5, metalness: 0.2, emissive: accent, emissiveIntensity: 0.22 });
  const featherMat = material(0x162644, { roughness: 0.6, metalness: 0.18 });
  const goldMat = glowMaterial(0xe8c77a, 0.45, { roughness: 0.36, metalness: 0.55 });
  const eyeMat = basicMaterial(0xc6ecff, { toneMapped: false });

  const body = sphere(group, 0.78, [0, 0, 0], bodyMat, { scale: [0.78, 0.9, 1.18], widthSegments: 24 });
  sphere(group, 0.56, [0, -0.04, 0.55], material(0x476fa4, { roughness: 0.54, metalness: 0.2, emissive: accent, emissiveIntensity: 0.14 }), {
    scale: [0.82, 0.95, 0.72],
  });

  const head = new THREE.Group();
  head.position.set(0, 0.68, 0.72);
  group.add(head);
  sphere(head, 0.42, [0, 0, 0], bodyMat, { scale: [0.95, 0.96, 1.05], widthSegments: 22 });
  const beak = cone(head, 0.19, 0.58, [0, -0.05, 0.5], goldMat, { segments: 10 });
  beak.rotation.x = Math.PI / 2;
  const beakTip = cone(head, 0.11, 0.3, [0, -0.17, 0.5], material(0xb88a3f, { metalness: 0.45, roughness: 0.35 }), { segments: 8 });
  beakTip.rotation.x = Math.PI * 0.62;
  for (const side of [-1, 1]) {
    sphere(head, 0.075, [side * 0.21, 0.12, 0.33], eyeMat, { widthSegments: 12, heightSegments: 8 });
    sphere(head, 0.038, [side * 0.235, 0.125, 0.39], basicMaterial(0x06101e), { widthSegments: 8, heightSegments: 6 });
    const tuft = cone(head, 0.075, 0.36, [side * 0.13, 0.38, -0.04], featherMat, { segments: 8 });
    tuft.rotation.z = -side * 0.35;
    tuft.rotation.x = -0.4;
  }
  addGlow(head, accent, 1.2, 0, 0.05, 0.2, 0.28);

  const wingOutline = [
    [0.0, 0.18],
    [0.5, 0.58],
    [1.3, 0.82],
    [2.35, 0.96],
    [3.45, 0.68],
    [3.0, 0.42],
    [3.32, 0.1],
    [2.68, 0.18],
    [2.84, -0.22],
    [2.08, -0.04],
    [2.12, -0.46],
    [1.37, -0.2],
    [1.12, -0.68],
    [0.61, -0.37],
    [0.23, -0.7],
    [0.05, -0.22],
  ];
  const innerOutline = [
    [0.08, 0.16],
    [0.52, 0.48],
    [1.2, 0.62],
    [1.92, 0.68],
    [1.9, 0.24],
    [1.32, 0.05],
    [1.22, -0.34],
    [0.56, -0.22],
    [0.2, -0.48],
  ];
  const wings = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.46, 0.25, -0.02);
    pivot.scale.x = side;
    group.add(pivot);

    const wing = extrudeShape(wingOutline, 0.09, wingMat);
    pivot.add(wing);
    const inner = extrudeShape(innerOutline, 0.12, wingInnerMat);
    inner.position.z = 0.01;
    pivot.add(inner);

    // Federkiele als sichtbare Struktur auf der Flügelfläche
    const featherSpecs = [
      [1.18, 0.36, 1.08, 0.14],
      [1.6, 0.06, 1.32, 0.2],
      [2.05, -0.18, 1.24, 0.18],
      [2.52, 0.18, 0.92, 0.14],
    ];
    featherSpecs.forEach(([x, y, len, rot], index) => {
      const feather = box(pivot, [len, 0.07, 0.13], [x, y, 0.09], index % 2 ? featherMat : goldMat);
      feather.rotation.z = rot;
    });

    // goldene Armschwingenkante
    const leading = tube(pivot, [[0.02, 0.2, 0.08], [0.55, 0.6, 0.08], [1.35, 0.83, 0.08], [2.38, 0.95, 0.08], [3.42, 0.68, 0.08]], 0.034, goldMat, {
      segments: 28,
      radialSegments: 5,
    });
    leading.name = 'goldkante';
    wings.push({ pivot, side });
  }

  // Schwanzfächer
  const tail = new THREE.Group();
  tail.position.set(0, 0.03, -0.92);
  group.add(tail);
  for (let i = -2; i <= 2; i += 1) {
    const feather = extrudeShape(
      [
        [0, 0.09],
        [0.82 + (2 - Math.abs(i)) * 0.12, 0.2],
        [0.98 + (2 - Math.abs(i)) * 0.12, 0],
        [0.82 + (2 - Math.abs(i)) * 0.12, -0.2],
        [0, -0.09],
      ],
      0.06,
      i >= 0 ? wingMat : featherMat,
    );
    feather.rotation.y = i * 0.25;
    feather.rotation.z = Math.PI + i * 0.06;
    feather.rotation.x = -0.1;
    tail.add(feather);
  }

  // Klauen
  for (const side of [-1, 1]) {
    const leg = tube(group, [[side * 0.26, -0.62, 0.3], [side * 0.33, -0.95, 0.48], [side * 0.3, -1.02, 0.62]], 0.075, goldMat, { segments: 12, radialSegments: 6 });
    leg.name = 'kralle';
  }

  group.scale.setScalar(scale);
  group.userData.tick = (time, speed = 1.45) => {
    const flap = Math.sin(time * speed) * 0.34;
    wings.forEach(({ pivot, side }) => {
      pivot.rotation.z = 0.13 + flap + (side > 0 ? 0.02 : 0);
      pivot.rotation.x = Math.sin(time * speed * 0.5) * 0.06;
    });
    tail.rotation.x = Math.sin(time * 1.1) * 0.06;
    head.rotation.y = Math.sin(time * 0.55) * 0.16;
    head.rotation.x = Math.sin(time * 0.8) * 0.04;
    group.position.y += 0; // Höhe steuert die Szene
    body.rotation.z = Math.sin(time * 0.4) * 0.03;
  };
  return group;
}

/* ---------------------------------------------------------------- Wolpertinger */

export function buildWolpertinger({ scale = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'Wolpertinger';
  const fur = material(0xa97850, { roughness: 0.92 });
  const furDark = material(0x7c5538, { roughness: 0.95 });
  const cream = material(0xf0dfc6, { roughness: 0.95 });
  const antler = material(0x6d4a33, { roughness: 0.82 });
  const antlerTip = material(0xd8b98c, { roughness: 0.7 });
  const pink = material(0xdf9d97, { roughness: 0.8 });
  const dark = basicMaterial(0x160e0a);
  const glint = basicMaterial(0xffffff, { toneMapped: false });
  const wingMat = material(0xd6b890, { roughness: 0.9, side: THREE.DoubleSide });

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // Hinterläufe und Füße
  for (const side of [-1, 1]) {
    sphere(bodyGroup, 0.43, [side * 0.38, 0.5, -0.16], furDark, { scale: [0.86, 1.05, 1.02] });
    sphere(bodyGroup, 0.2, [side * 0.44, 0.12, 0.28], cream, { scale: [1.05, 0.55, 2.05] });
    sphere(bodyGroup, 0.13, [side * 0.25, 0.68, 0.46], cream, { scale: [0.85, 1.35, 0.85] });
    sphere(bodyGroup, 0.12, [side * 0.27, 0.44, 0.63], fur, { scale: [1.05, 0.72, 1.15] });
  }

  // Rumpf, Brust, Blume
  sphere(bodyGroup, 0.56, [0, 0.98, -0.14], fur, { scale: [0.84, 0.98, 1.22], widthSegments: 24 });
  sphere(bodyGroup, 0.45, [0, 1.02, 0.28], cream, { scale: [0.72, 0.92, 0.66] });
  sphere(bodyGroup, 0.24, [0, 1.12, -0.92], cream, { scale: [0.95, 1.0, 0.8], widthSegments: 14 });
  sphere(bodyGroup, 0.2, [0, 0.95, -1.08], fur, { scale: [0.95, 0.95, 0.8], widthSegments: 14 });

  // kleine Flügel
  for (const side of [-1, 1]) {
    const wing = extrudeShape(
      [
        [0, 0.1],
        [0.5, 0.34],
        [0.96, 0.26],
        [0.78, 0.02],
        [0.94, -0.2],
        [0.42, -0.12],
        [0.05, -0.3],
      ],
      0.05,
      wingMat,
    );
    wing.position.set(side * 0.36, 1.24, -0.5);
    wing.rotation.y = side * -0.72;
    wing.rotation.z = side * -0.34;
    if (side < 0) wing.scale.x = -1;
    bodyGroup.add(wing);
  }

  // Kopf
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.62, 0.48);
  bodyGroup.add(headGroup);
  sphere(headGroup, 0.4, [0, 0, 0], fur, { scale: [0.95, 1.0, 0.96], widthSegments: 24 });
  sphere(headGroup, 0.26, [0, -0.1, 0.31], cream, { scale: [1.05, 0.72, 0.95] });
  sphere(headGroup, 0.2, [-0.16, -0.12, 0.28], cream, { scale: [0.7, 0.68, 0.72] });
  sphere(headGroup, 0.2, [0.16, -0.12, 0.28], cream, { scale: [0.7, 0.68, 0.72] });
  sphere(headGroup, 0.078, [0, -0.05, 0.6], pink, { scale: [1.05, 0.82, 0.9], widthSegments: 14 });
  for (const side of [-1, 1]) {
    sphere(headGroup, 0.066, [side * 0.215, 0.12, 0.31], dark, { widthSegments: 12, heightSegments: 8 });
    sphere(headGroup, 0.022, [side * 0.235, 0.145, 0.365], glint, { widthSegments: 8, heightSegments: 6 });
    // Schnurrhaare
    for (let i = 0; i < 2; i += 1) {
      const whisker = cylinder(headGroup, [0.006, 0.006], 0.34, [side * 0.33, -0.09 - i * 0.035, 0.48], cream, { segments: 5 });
      whisker.rotation.z = side * (Math.PI / 2 - 0.18 + i * 0.18);
      whisker.rotation.y = side * 0.28;
    }
  }

  // Ohren mit leicht geknicktem rechten Ohr
  const earPivots = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2, 0.3, 0.02);
    headGroup.add(pivot);
    const outer = capsule(pivot, 0.115, 0.68, [0, 0.42, 0], fur, {});
    outer.scale.z = 0.55;
    const inner = capsule(pivot, 0.06, 0.52, [0, 0.42, 0.045], pink, {});
    inner.scale.z = 0.35;
    if (side > 0) {
      pivot.rotation.z = -0.42;
      pivot.rotation.x = -0.18;
      const tip = capsule(pivot, 0.085, 0.3, [0.14, 0.95, 0.02], fur, {});
      tip.rotation.z = -0.66;
      tip.scale.z = 0.55;
    } else {
      pivot.rotation.z = 0.13;
      pivot.rotation.x = -0.1;
    }
    earPivots.push({ pivot, side });
  }

  // Geweih
  for (const side of [-1, 1]) {
    const beam = [
      [side * 0.18, 0.3, -0.02],
      [side * 0.33, 0.62, -0.06],
      [side * 0.48, 0.95, -0.14],
      [side * 0.54, 1.26, -0.25],
    ];
    tube(headGroup, beam, 0.048, antler, { segments: 20, radialSegments: 6 });
    tube(headGroup, [beam[1], [side * 0.66, 0.86, -0.05], [side * 0.78, 1.04, -0.06]], 0.038, antler, { segments: 12, radialSegments: 6 });
    tube(headGroup, [beam[2], [side * 0.25, 1.16, -0.16], [side * 0.16, 1.38, -0.18]], 0.035, antlerTip, { segments: 12, radialSegments: 6 });
    tube(headGroup, [beam[2], [side * 0.74, 1.16, -0.2], [side * 0.86, 1.34, -0.28]], 0.032, antlerTip, { segments: 12, radialSegments: 6 });
    const tip = cone(headGroup, 0.045, 0.16, [side * 0.54, 1.34, -0.27], antlerTip, { segments: 6 });
    tip.rotation.z = side * -0.2;
  }

  // weiches Licht an der Brust
  addGlow(group, 0xffe5b0, 2.4, 0, 1.0, 0.8, 0.16);

  group.scale.setScalar(scale);
  group.userData.tick = (time) => {
    const breathe = 1 + Math.sin(time * 1.8) * 0.018;
    bodyGroup.scale.y = breathe;
    headGroup.rotation.z = Math.sin(time * 0.62) * 0.045;
    headGroup.rotation.x = Math.sin(time * 0.9) * 0.025;
    earPivots.forEach(({ pivot, side }) => {
      if (side > 0) pivot.rotation.z = -0.42 + Math.sin(time * 1.7) * 0.07;
      else pivot.rotation.z = 0.13 + Math.sin(time * 1.4 + 0.8) * 0.045;
    });
  };
  return group;
}

/* ---------------------------------------------------------------- Nachtmahr */

export function buildNachtmahr({ scale = 1, accent = 0xa9b8ff } = {}) {
  const group = new THREE.Group();
  group.name = 'Nachtmahr';
  const coat = material(0x0c1430, {
    roughness: 0.34,
    metalness: 0.5,
    emissive: 0x15265e,
    emissiveIntensity: 0.38,
  });
  const coatLight = material(0x1a2850, { roughness: 0.38, metalness: 0.45, emissive: 0x1e3472, emissiveIntensity: 0.35 });
  const silver = glowMaterial(0xc9d8ff, 1.25, { roughness: 0.3, metalness: 0.55 });
  const silverSoft = glowMaterial(0x93a9e8, 0.8, { roughness: 0.4, metalness: 0.45 });
  const hoof = material(0x080b16, { roughness: 0.4, metalness: 0.7 });
  const eyeMat = basicMaterial(0xe4efff, { toneMapped: false });
  const crescentMat = glowMaterial(0xecd28f, 1.0, { roughness: 0.3, metalness: 0.6 });

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  sphere(bodyGroup, 1.0, [0, 1.72, -0.15], coat, { scale: [0.64, 0.7, 1.36], widthSegments: 28, heightSegments: 18 });
  sphere(bodyGroup, 0.65, [0, 1.74, 0.7], coatLight, { scale: [0.82, 1.02, 0.94] });
  sphere(bodyGroup, 0.62, [0, 1.72, -1.02], coat, { scale: [0.92, 1.03, 0.95] });

  // Hals und Kopf
  const neck = capsule(bodyGroup, 0.35, 0.92, [0, 2.42, 0.98], coatLight, { rotation: [0.55, 0, 0] });
  neck.scale.set(0.9, 1, 1.05);
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.08, 1.42);
  headGroup.rotation.x = 0.24;
  bodyGroup.add(headGroup);
  sphere(headGroup, 0.32, [0, 0, 0], coatLight, { scale: [0.84, 0.94, 1.12] });
  sphere(headGroup, 0.24, [0, -0.14, 0.42], coat, { scale: [0.76, 0.72, 1.24] });
  sphere(headGroup, 0.17, [0, -0.19, 0.69], coatLight, { scale: [0.85, 0.72, 0.82] });
  for (const side of [-1, 1]) {
    const ear = cone(headGroup, 0.075, 0.28, [side * 0.16, 0.3, -0.04], coatLight, { segments: 8 });
    ear.rotation.z = side * -0.16;
    sphere(headGroup, 0.052, [side * 0.21, 0.07, 0.18], eyeMat, { widthSegments: 10, heightSegments: 8 });
    sphere(headGroup, 0.026, [side * 0.225, 0.075, 0.225], basicMaterial(0x06101e), { widthSegments: 8, heightSegments: 6 });
    sphere(headGroup, 0.035, [side * 0.13, -0.12, 0.76], material(0x04060d), { widthSegments: 8, heightSegments: 6 });
  }
  const crescent = torus(headGroup, 0.105, 0.026, [0, 0.2, 0.29], crescentMat, { arc: Math.PI * 1.32, rotation: [0.1, 0, -0.65] });
  crescent.rotation.x = -0.3;

  // Mähne: fließende Silbersträhnen
  const maneGroup = new THREE.Group();
  maneGroup.position.set(0, 3.22, 0.98);
  bodyGroup.add(maneGroup);
  const maneStrands = [];
  const strandCount = 8;
  for (let i = 0; i < strandCount; i += 1) {
    const zOff = -i * 0.095;
    const yOff = -i * 0.015;
    const strand = new THREE.Group();
    strand.position.set((i % 2 ? 1 : -1) * 0.04, 0.16 + yOff, zOff);
    maneGroup.add(strand);
    const points = [
      [0, 0, 0],
      [0.08, 0.04, -0.22],
      [-0.08, -0.08, -0.48 - i * 0.02],
      [0.1, -0.3 - i * 0.035, -0.76 - i * 0.035],
      [-0.04, -0.58 - i * 0.04, -0.92 - i * 0.03],
    ];
    tube(strand, points, 0.06 - i * 0.002, i % 3 === 0 ? silver : silverSoft, { segments: 22, radialSegments: 6 });
    maneStrands.push({ strand, phase: i * 0.55, baseZ: (i % 2 ? 1 : -1) * 0.04 });
  }
  for (let i = 0; i < 5; i += 1) {
    const spark = addGlow(maneGroup, accent, 0.42 + (i % 2) * 0.2, -0.2 + (i % 3) * 0.22, -0.35 - i * 0.16, -0.35 - i * 0.2, 0.6);
    spark.userData.phase = i * 1.3;
  }

  // Beine
  const legPairs = [
    [0.34, 1.44, 0.74, 0.35, 0.78, 0.83, 0.34, 0.1, 0.87],
    [-0.34, 1.44, 0.74, -0.37, 0.78, 0.88, -0.34, 0.1, 0.84],
    [0.37, 1.42, -0.86, 0.41, 0.74, -1.06, 0.37, 0.1, -0.83],
    [-0.37, 1.42, -0.86, -0.41, 0.74, -1.06, -0.37, 0.1, -0.83],
  ];
  legPairs.forEach(([x1, y1, z1, x2, y2, z2, x3, y3, z3], index) => {
    const front = index < 2;
    tubeBetween(bodyGroup, [x1, y1, z1], [x2, y2, z2], front ? 0.15 : 0.18, coat, { radiusBottom: front ? 0.105 : 0.125, segments: 10 });
    tubeBetween(bodyGroup, [x2, y2, z2], [x3, y3, z3], 0.09, coatLight, { radiusBottom: 0.075, segments: 10 });
    sphere(bodyGroup, front ? 0.13 : 0.16, [x2, y2, z2], coatLight, { scale: [0.9, 0.85, 0.95] });
    cylinder(bodyGroup, [0.13, 0.16], 0.16, [x3, 0.08, z3], hoof, { segments: 12 });
  });

  // Schweif
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 2.05, -1.42);
  bodyGroup.add(tailGroup);
  const tailStrands = [];
  for (let i = 0; i < 5; i += 1) {
    const strand = new THREE.Group();
    strand.position.set((i - 2) * 0.08, 0, 0);
    tailGroup.add(strand);
    const points = [
      [0, 0, 0],
      [(i - 2) * 0.08, -0.08, -0.45],
      [(i - 2) * 0.16, -0.48 - i * 0.03, -0.82],
      [(i - 2) * 0.2, -1.02 - i * 0.05, -0.9],
      [(i - 2) * 0.23, -1.48 - i * 0.06, -0.68],
    ];
    tube(strand, points, 0.065 - i * 0.004, i % 2 ? silverSoft : silver, { segments: 24, radialSegments: 6 });
    tailStrands.push({ strand, phase: i * 0.5, baseX: (i - 2) * 0.08 });
  }

  addGlow(group, accent, 4.2, 0, 2.2, 0.2, 0.14);
  addGlow(group, 0xecd28f, 1.1, 0, 3.2, 1.5, 0.28);

  group.scale.setScalar(scale);
  group.userData.tick = (time) => {
    const breathe = 1 + Math.sin(time * 1.35) * 0.012;
    bodyGroup.scale.y = breathe;
    headGroup.rotation.x = 0.24 + Math.sin(time * 0.8) * 0.035;
    headGroup.rotation.y = Math.sin(time * 0.42) * 0.07;
    maneStrands.forEach(({ strand, phase, baseZ }) => {
      strand.rotation.z = Math.sin(time * 1.45 + phase) * 0.16;
      strand.rotation.x = Math.sin(time * 1.1 + phase * 0.7) * 0.08;
      strand.position.z = baseZ + Math.sin(time * 1.25 + phase) * 0.04;
    });
    tailStrands.forEach(({ strand, phase }) => {
      strand.rotation.z = Math.sin(time * 1.15 + phase) * 0.22;
      strand.rotation.x = Math.sin(time * 0.9 + phase * 0.6) * 0.1;
    });
  };
  return group;
}

/* ---------------------------------------------------------------- Irrlicht */

export function buildIrrlicht({ scale = 1, accent = 0xb28cff } = {}) {
  const group = new THREE.Group();
  group.name = 'Irrlicht';
  const coreMat = basicMaterial(0xfff8dc, { toneMapped: false });
  const core = sphere(group, 0.24, [0, 0, 0], coreMat, { widthSegments: 20, heightSegments: 14 });
  sphere(group, 0.36, [0, 0, 0], basicMaterial(accent, { transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), {
    widthSegments: 18,
    heightSegments: 12,
  });
  addGlow(group, 0xfff0c2, 1.5, 0, 0, 0, 0.9);
  addGlow(group, accent, 2.8, 0, 0, -0.1, 0.42);
  addGlow(group, 0x8bd8ff, 4.4, 0, 0, -0.2, 0.18);

  const rings = [];
  const ringSpecs = [
    [0.52, 0.018, 0x8bd8ff, [1.1, 0.4, 0.2]],
    [0.72, 0.014, accent, [0.3, 1.15, -0.4]],
    [0.92, 0.012, 0xffe4a6, [0.7, 0.2, 1.2]],
  ];
  ringSpecs.forEach(([radius, tubeRadius, color, rotation], index) => {
    const mat = basicMaterial(color, { transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const ring = torus(group, radius, tubeRadius, [0, 0, 0], mat, {
      radialSegments: 6,
      tubularSegments: 48,
      arc: Math.PI * (index === 2 ? 1.3 : 1.75),
    });
    ring.rotation.set(...rotation);
    rings.push({ ring, speed: 0.45 + index * 0.22, axis: index });
  });

  const motes = [];
  for (let i = 0; i < 6; i += 1) {
    const mote = glowSprite(i % 2 ? 0xffe4a6 : accent, 0.3 + (i % 3) * 0.09, 0.8);
    group.add(mote);
    motes.push({ mote, radius: 0.55 + (i % 3) * 0.2, speed: 0.9 + i * 0.17, phase: i * 1.25, yAmp: 0.15 + (i % 2) * 0.12 });
  }

  for (let i = 0; i < 4; i += 1) {
    const tail = glowSprite(i === 0 ? 0xfff0c2 : accent, 0.52 - i * 0.09, 0.36 - i * 0.07);
    tail.position.set(-0.28 - i * 0.24, 0, -0.05 - i * 0.04);
    group.add(tail);
    motes.push({ mote: tail, trail: true, index: i });
  }

  group.scale.setScalar(scale);
  group.userData.tick = (time) => {
    const pulse = 1 + Math.sin(time * 2.2) * 0.08;
    core.scale.setScalar(pulse);
    rings.forEach(({ ring, speed, axis }) => {
      ring.rotation.z += 0.004 * speed * 60 * 0.016;
      ring.rotation.x += (axis === 1 ? 0.0025 : -0.0015);
    });
    motes.forEach((entry) => {
      if (entry.trail) {
        const k = entry.index + 1;
        entry.mote.position.x = -0.26 * k + Math.sin(time * 2.6 - k * 0.7) * 0.04 * k;
        entry.mote.position.y = Math.sin(time * 2.2 - k * 0.6) * 0.09 * k;
        entry.mote.material.opacity = (0.36 - k * 0.065) * (0.75 + 0.25 * Math.sin(time * 4 - k));
      } else {
        const angle = time * entry.speed + entry.phase;
        entry.mote.position.set(Math.cos(angle) * entry.radius, Math.sin(angle * 1.3) * entry.yAmp, Math.sin(angle) * entry.radius * 0.7);
      }
    });
  };
  return group;
}

/* ---------------------------------------------------------------- Heinzelmännchen */

export function buildHeinzelmann({ scale = 1, phase = 0 } = {}) {
  const group = new THREE.Group();
  group.name = 'Heinzelmännchen';
  const skin = material(0xe2ae88, { roughness: 0.8 });
  const skinWarm = material(0xd88d77, { roughness: 0.82 });
  const hat = material(0x9f3f20, { roughness: 0.84 });
  const hatDark = material(0x6e2b17, { roughness: 0.86 });
  const tunic = material(0x5f6b3c, { roughness: 0.92 });
  const apron = material(0xd9c7a3, { roughness: 0.94 });
  const leather = material(0x4c311d, { roughness: 0.86 });
  const boot = material(0x33200f, { roughness: 0.82 });
  const beard = material(0xf0f0ee, { roughness: 0.95 });
  const beardShade = material(0xcfd2d6, { roughness: 0.95 });
  const metal = material(0x7d8795, { roughness: 0.38, metalness: 0.75 });
  const wood = material(0x6f4829, { roughness: 0.82 });
  const dark = basicMaterial(0x160f0a);
  const glint = basicMaterial(0xffffff, { toneMapped: false });

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // Stiefel und Beine
  for (const side of [-1, 1]) {
    sphere(bodyGroup, 0.22, [side * 0.23, 0.13, 0.1], boot, { scale: [1.0, 0.72, 1.5] });
    cylinder(bodyGroup, [0.16, 0.19], 0.36, [side * 0.2, 0.4, 0], leather, { segments: 12 });
  }

  // Körper, Schürze, Gürtel
  sphere(bodyGroup, 0.52, [0, 0.9, 0], tunic, { scale: [0.95, 1.1, 0.84], widthSegments: 24 });
  sphere(bodyGroup, 0.42, [0, 0.82, 0.3], apron, { scale: [0.86, 1.08, 0.32], widthSegments: 20 });
  const belt = torus(bodyGroup, 0.5, 0.055, [0, 0.82, 0], leather, { radialSegments: 6, tubularSegments: 36 });
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(0.97, 0.86, 1);
  box(bodyGroup, [0.16, 0.15, 0.06], [0, 0.82, 0.5], glowMaterial(0xd8b98c, 0.25, { metalness: 0.6, roughness: 0.35 }));

  // Linker Arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 1.16, 0.04);
  bodyGroup.add(leftArm);
  capsule(leftArm, 0.16, 0.4, [-0.08, -0.24, 0.2], tunic, { rotation: [-0.72, 0, -0.25] });
  sphere(leftArm, 0.13, [-0.12, -0.4, 0.42], skin);
  const tongA = tube(leftArm, [[-0.12, -0.42, 0.46], [-0.16, -0.57, 0.74], [-0.13, -0.68, 0.92]], 0.022, metal, { segments: 8, radialSegments: 5 });
  const tongB = tube(leftArm, [[-0.09, -0.43, 0.46], [-0.06, -0.55, 0.74], [-0.08, -0.63, 0.92]], 0.022, metal, { segments: 8, radialSegments: 5 });

  // Kopf
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.58, 0.02);
  bodyGroup.add(headGroup);
  sphere(headGroup, 0.35, [0, 0, 0], skin, { scale: [1.0, 0.96, 0.95], widthSegments: 22 });
  for (const side of [-1, 1]) {
    sphere(headGroup, 0.1, [side * 0.35, -0.02, 0], skinWarm, { scale: [0.55, 1, 0.8] });
    sphere(headGroup, 0.065, [side * 0.135, 0.07, 0.29], dark, { widthSegments: 10, heightSegments: 8 });
    sphere(headGroup, 0.02, [side * 0.15, 0.09, 0.34], glint, { widthSegments: 6, heightSegments: 4 });
    sphere(headGroup, 0.095, [side * 0.19, -0.04, 0.23], skinWarm, { scale: [1, 0.8, 0.55] });
    const brow = capsule(headGroup, 0.04, 0.15, [side * 0.14, 0.17, 0.3], beard, { rotation: [0, 0, side * 1.1] });
    brow.scale.z = 0.6;
  }
  sphere(headGroup, 0.135, [0, -0.02, 0.32], skinWarm, { scale: [1, 0.92, 1.05], widthSegments: 18 });

  // Schnurrbart und Bart
  const beardGroup = new THREE.Group();
  beardGroup.position.set(0, -0.2, 0.17);
  headGroup.add(beardGroup);
  for (const side of [-1, 1]) {
    const stache = capsule(beardGroup, 0.07, 0.25, [side * 0.17, 0.07, 0.21], beard, { rotation: [0.1, 0, side * 1.38] });
    stache.scale.z = 0.72;
  }
  sphere(beardGroup, 0.27, [0, -0.2, 0.12], beard, { scale: [1.0, 1.15, 0.62], widthSegments: 18 });
  sphere(beardGroup, 0.17, [-0.18, -0.1, 0.14], beardShade, { scale: [0.8, 1.0, 0.62] });
  sphere(beardGroup, 0.17, [0.18, -0.1, 0.14], beard, { scale: [0.8, 1.0, 0.62] });
  const beardTip = cone(beardGroup, 0.22, 0.58, [0, -0.6, 0.1], beard, { segments: 12 });
  beardTip.rotation.x = Math.PI;
  beardTip.scale.z = 0.62;

  // Zipfelmütze
  const hatBrim = cylinder(headGroup, [0.43, 0.45], 0.09, [0, 0.3, -0.02], hatDark, { segments: 22 });
  hatBrim.rotation.x = -0.07;
  const hatCone = cone(headGroup, 0.38, 0.72, [0.07, 0.66, -0.15], hat, { segments: 20 });
  hatCone.rotation.z = -0.2;
  hatCone.rotation.x = -0.24;
  const hatTip = sphere(headGroup, 0.09, [0.23, 0.96, -0.33], glowMaterial(0xd8b98c, 0.2, { roughness: 0.7 }));

  // Hammerarm
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.45, 1.17, 0.06);
  bodyGroup.add(hammerPivot);
  capsule(hammerPivot, 0.16, 0.38, [0.08, -0.14, 0.2], tunic, { rotation: [-0.85, 0, 0.28] });
  sphere(hammerPivot, 0.135, [0.16, -0.2, 0.43], skin);
  tubeBetween(hammerPivot, [0.16, -0.2, 0.43], [0.3, 0.01, 0.98], 0.048, wood, { radiusTop: 0.04, segments: 10 });
  const hammerHead = new THREE.Group();
  hammerHead.position.set(0.3, 0.03, 1.0);
  hammerPivot.add(hammerHead);
  box(hammerHead, [0.5, 0.22, 0.24], [0, 0, 0], metal);
  box(hammerHead, [0.08, 0.25, 0.27], [0.25, 0, 0], material(0x9aa4b0, { metalness: 0.82, roughness: 0.3 }));
  box(hammerHead, [0.08, 0.25, 0.27], [-0.25, 0, 0], material(0x5c6672, { metalness: 0.82, roughness: 0.34 }));

  group.scale.setScalar(scale);
  const cycleLen = 2.4;
  let lastCycle = -1;
  group.userData.hammerHead = hammerHead;
  group.userData.strikeAt = 1.74;
  group.userData.tick = (time, onHit, hover = 0) => {
    const local = (((time + phase) % cycleLen) + cycleLen) % cycleLen;
    let rot;
    if (local < 1.3) {
      rot = -0.86 + Math.sin(local * 1.3) * 0.04;
    } else if (local < 1.74) {
      rot = lerp(-0.86, 0.4, easeInCubic((local - 1.3) / 0.44));
    } else if (local < 2.05) {
      rot = lerp(0.4, -0.25, easeOutCubic((local - 1.74) / 0.31));
    } else {
      rot = lerp(-0.25, -0.86, easeInOutSine((local - 2.05) / 0.35));
    }
    hammerPivot.rotation.x = rot;
    const cycleIndex = Math.floor((time + phase) / cycleLen);
    if (local >= 1.74 && local < 2.1 && cycleIndex !== lastCycle && time > 0.05) {
      lastCycle = cycleIndex;
      if (onHit) onHit(cycleIndex);
    }
    const bob = local > 1.72 && local < 1.95 ? -0.045 : 0;
    bodyGroup.position.y = Math.sin(time * 1.6) * 0.012 + bob + hover;
    headGroup.rotation.z = Math.sin(time * 0.9) * 0.035;
  };
  return group;
}

/* ---------------------------------------------------------------- Buch, Vogel, Fisch */

export function buildBook({ cover = 0x5a3fa0, accent = 0xe8c77a, phase = 0 } = {}) {
  const group = new THREE.Group();
  group.name = 'Fliegendes Buch';
  const coverMat = material(cover, { roughness: 0.62, metalness: 0.08 });
  const coverDark = material(new THREE.Color(cover).multiplyScalar(0.62), { roughness: 0.68 });
  const pageMat = material(0xf3ead6, { roughness: 0.92, side: THREE.DoubleSide });
  const inkMat = material(0x7f6a52, { roughness: 0.95 });
  const goldMat = glowMaterial(accent, 0.25, { roughness: 0.35, metalness: 0.55 });

  const spine = cylinder(group, [0.075, 0.075], 1.34, [0, 0, 0], coverDark, { segments: 10 });
  spine.rotation.x = Math.PI / 2;
  capsule(group, 0.085, 1.1, [0, 0, 0], coverDark, { rotation: [Math.PI / 2, 0, 0] }).scale.set(1, 1, 1);

  const makeSide = (side) => {
    const pivot = new THREE.Group();
    group.add(pivot);
    box(pivot, [0.94, 0.075, 1.24], [side * 0.48, 0, 0], coverMat);
    box(pivot, [0.86, 0.055, 1.14], [side * 0.45, 0.07, 0], pageMat);
    box(pivot, [0.9, 0.02, 1.18], [side * 0.46, -0.05, 0], coverDark);
    box(pivot, [0.08, 0.09, 1.16], [side * 0.93, 0.015, 0], goldMat);
    box(pivot, [0.8, 0.09, 0.07], [side * 0.46, 0.015, 0.58], goldMat);
    for (let i = 0; i < 3; i += 1) {
      box(pivot, [0.56, 0.012, 0.035], [side * 0.45, 0.098, -0.25 + i * 0.16], inkMat);
    }
    return pivot;
  };
  const left = makeSide(-1);
  const right = makeSide(1);
  // goldener Lesezeichenstreifen
  box(group, [0.07, 0.025, 0.5], [0.08, 0.05, -0.82], material(0xb33b3b, { roughness: 0.8 }));

  group.userData.tick = (time, speed = 2.2) => {
    const flap = 0.16 + Math.sin(time * speed + phase) * 0.36;
    left.rotation.z = -flap;
    right.rotation.z = flap;
    left.rotation.x = Math.sin(time * 0.8 + phase) * 0.04;
    right.rotation.x = Math.sin(time * 0.8 + phase) * 0.04;
  };
  return group;
}

export function buildBird({ color = 0x2d4263, belly = 0xe6d7ba, accent = 0xff9652, scale = 1, phase = 0 } = {}) {
  const group = new THREE.Group();
  group.name = 'Werkstattvogel';
  const bodyMat = material(color, { roughness: 0.7 });
  const bellyMat = material(belly, { roughness: 0.82 });
  const wingMat = material(new THREE.Color(color).multiplyScalar(1.25), { roughness: 0.68, side: THREE.DoubleSide });
  const beakMat = material(accent, { roughness: 0.5, metalness: 0.2 });
  const eyeMat = basicMaterial(0xffffff, { toneMapped: false });
  const pupilMat = basicMaterial(0x10100c);

  sphere(group, 0.17, [0, 0, 0], bodyMat, { scale: [0.95, 0.85, 1.55], widthSegments: 16 });
  sphere(group, 0.13, [0, -0.03, 0.12], bellyMat, { scale: [0.86, 0.75, 1.25] });
  sphere(group, 0.115, [0, 0.08, 0.24], bodyMat, { widthSegments: 14 });
  const beak = cone(group, 0.05, 0.16, [0, 0.06, 0.38], beakMat, { segments: 8 });
  beak.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    sphere(group, 0.026, [side * 0.075, 0.115, 0.3], eyeMat, { widthSegments: 8, heightSegments: 6 });
    sphere(group, 0.014, [side * 0.083, 0.117, 0.32], pupilMat, { widthSegments: 6, heightSegments: 4 });
  }
  const tail = extrudeShape(
    [
      [0, 0.09],
      [0.42, 0.12],
      [0.5, 0],
      [0.42, -0.12],
      [0, -0.09],
    ],
    0.045,
    wingMat,
  );
  tail.position.set(0, 0.01, -0.24);
  tail.rotation.y = Math.PI / 2;
  group.add(tail);

  const wings = [];
  const wingShape = [
    [0, 0.05],
    [0.28, 0.22],
    [0.62, 0.16],
    [0.82, -0.02],
    [0.5, -0.09],
    [0.22, -0.15],
    [0, -0.08],
  ];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.1, 0.06, 0.02);
    pivot.scale.x = side;
    const wing = extrudeShape(wingShape, 0.035, wingMat);
    pivot.add(wing);
    group.add(pivot);
    wings.push({ pivot, side });
  }
  group.scale.setScalar(scale);
  group.userData.tick = (time, speed = 9) => {
    const flap = Math.sin(time * speed + phase) * 0.55;
    wings.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * (0.12 + flap);
    });
  };
  return group;
}

export function buildFish({ color = 0x7fe5ff, accent = 0xffe4a6, scale = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'Schwebender Fisch';
  const bodyMat = material(color, {
    roughness: 0.35,
    metalness: 0.2,
    transparent: true,
    opacity: 0.86,
    emissive: color,
    emissiveIntensity: 0.55,
  });
  const finMat = material(accent, {
    roughness: 0.45,
    transparent: true,
    opacity: 0.7,
    emissive: accent,
    emissiveIntensity: 0.4,
    side: THREE.DoubleSide,
  });
  sphere(group, 0.24, [0, 0, 0], bodyMat, { scale: [1.55, 0.75, 0.45], widthSegments: 18 });
  sphere(group, 0.16, [0.28, 0.02, 0], material(0xffffff, { transparent: true, opacity: 0.28, roughness: 0.2, emissive: 0x9fe8ff, emissiveIntensity: 0.3 }), {
    scale: [1.0, 0.62, 0.35],
  });
  const tailShape = [
    [0, 0.03],
    [-0.34, 0.26],
    [-0.25, 0],
    [-0.34, -0.24],
    [0, -0.03],
  ];
  const tail = extrudeShape(tailShape, 0.035, finMat);
  tail.position.set(-0.33, 0, 0);
  group.add(tail);
  const dorsal = extrudeShape(
    [
      [0, 0],
      [0.18, 0.24],
      [0.3, 0],
    ],
    0.03,
    finMat,
  );
  dorsal.position.set(-0.1, 0.11, 0);
  group.add(dorsal);
  for (const side of [-1, 1]) {
    sphere(group, 0.032, [0.25, 0.07, side * 0.07], basicMaterial(0x08101c), { widthSegments: 8, heightSegments: 6 });
    sphere(group, 0.012, [0.27, 0.085, side * 0.095], basicMaterial(0xffffff, { toneMapped: false }), { widthSegments: 6, heightSegments: 4 });
  }
  const glow = glowSprite(color, 1.1, 0.3);
  group.add(glow);
  group.scale.setScalar(scale);
  group.userData.tail = tail;
  return group;
}
