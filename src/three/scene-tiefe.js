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

/* ================================================================ TURM UNTER WASSER / TIEFE */

export function buildDepth({ low = false } = {}) {
  const group = new THREE.Group();
  group.name = 'Turm unter dem Wasserspiegel';

  const stone = material(0x121b31, { roughness: 0.72, metalness: 0.25, emissive: 0x070d1d, emissiveIntensity: 0.6 });
  const stoneLight = material(0x233253, { roughness: 0.65, metalness: 0.3, emissive: 0x0a1730, emissiveIntensity: 0.5 });
  const metal = material(0x2b3a58, { roughness: 0.32, metalness: 0.8 });
  const floorMat = material(0x070f21, { roughness: 0.24, metalness: 0.62, emissive: 0x050b1a, emissiveIntensity: 0.5 });
  const brass = material(0xb28a4f, { roughness: 0.32, metalness: 0.82, emissive: 0x3a2510, emissiveIntensity: 0.35 });
  const brassDark = material(0x70522f, { roughness: 0.42, metalness: 0.75 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.35, roughness: 0.08, metalness: 0.1, emissive: 0x52b8e8, emissiveIntensity: 0.55 });
  const silverGlow = glowMaterial(0xd3dcff, 1.1, { roughness: 0.32, metalness: 0.4 });

  // Boden
  cylinder(group, [7.45, 7.45], 0.24, [0, -0.12, 1.0], floorMat, { segments: 48 });
  // Sternenkreis auf dem Boden
  const floorRing = new THREE.Mesh(new THREE.RingGeometry(2.45, 2.56, 64), basicMaterial(0xb9caff, { transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(1.75, 0.024, -1.7);
  group.add(floorRing);
  const floorRing2 = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.46, 48), basicMaterial(0xb9caff, { transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  floorRing2.rotation.x = -Math.PI / 2;
  floorRing2.position.set(1.75, 0.025, -1.7);
  group.add(floorRing2);
  // Sternenkreis-Muster
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const mark = box(group, [0.05, 0.01, 0.65], [1.75 + Math.cos(a) * 1.95, 0.026, -1.7 + Math.sin(a) * 1.95], basicMaterial(0xaabfff, { transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    mark.rotation.y = -a + Math.PI / 2;
  }
  // Spiegelnder Lichtschein
  addGlow(group, 0x3d8fdf, 7.5, 0.5, 0.08, -1.2, 0.12).scale.set(7.5, 2.2, 1);
  addGlow(group, 0x92aaff, 5.0, 1.75, 0.07, -1.5, 0.16).scale.set(4.6, 1.5, 1);

  // Unterwasser-Fensterwand
  const R = 7.35;
  const windowMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float h = vUv.y;
        vec3 deep = vec3(0.006, 0.028, 0.075);
        vec3 mid = vec3(0.018, 0.12, 0.21);
        vec3 shallow = vec3(0.065, 0.31, 0.39);
        vec3 col = mix(deep, mid, smoothstep(0.0, 0.58, h));
        col = mix(col, shallow, smoothstep(0.58, 1.0, h) * 0.72);
        float ray = pow(max(0.0, sin(vUv.x * 34.0 + sin(vUv.x * 9.0 + uTime * 0.22) * 2.2 + h * 3.0)), 6.0);
        ray *= smoothstep(0.1, 0.95, h) * 0.2;
        col += vec3(0.25, 0.64, 0.7) * ray;
        float c = sin(vUv.x * 42.0 + uTime * 0.5 + sin(vUv.y * 15.0 + uTime * 0.35) * 1.8) * sin(vUv.y * 25.0 - uTime * 0.42 + sin(vUv.x * 19.0) * 1.4);
        c = pow(max(0.0, c), 8.0) * smoothstep(0.28, 1.0, h) * 0.32;
        col += vec3(0.3, 0.78, 0.84) * c;
        col += vec3(0.2, 0.5, 0.62) * smoothstep(0.9, 1.0, h) * 0.35;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const windowWall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 7.6, 32, 1, true, Math.PI - 1.14, 2.28), windowMat);
  windowWall.position.set(0, 3.8, 1.0);
  group.add(windowWall);
  // Fensterrahmen
  const pierAngles = [-1.14, -0.68, -0.22, 0.22, 0.68, 1.14];
  const posAt = (a, r) => [Math.sin(a) * r, 0, 1.0 + Math.cos(a) * r];
  pierAngles.forEach((a) => {
    const [x, , z] = posAt(a, R - 0.12);
    cylinder(group, [0.15, 0.17], 7.15, [x, 3.55, z], metal, { segments: 10 });
    cylinder(group, [0.23, 0.23], 0.24, [x, 6.72, z], brassDark, { segments: 10 });
    box(group, [0.5, 0.5, 0.45], [x, 0.32, z], stone, { rotation: [0, a, 0] });
  });
  // Fensterbank und Sturz
  const sill = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.22, R - 0.22, 0.45, 32, 1, true, Math.PI - 1.14, 2.28), material(0x16223d, { roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }));
  sill.position.set(0, 0.58, 1.0);
  group.add(sill);
  const lintel = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.2, R - 0.2, 0.5, 32, 1, true, Math.PI - 1.14, 2.28), material(0x182847, { roughness: 0.58, metalness: 0.3, side: THREE.DoubleSide }));
  lintel.position.set(0, 6.75, 1.0);
  group.add(lintel);

  // Seitenwände
  box(group, [0.5, 7.8, 12.5], [-6.95, 3.9, 1.2], stone);
  box(group, [0.5, 7.8, 12.5], [6.95, 3.9, 1.2], stone);
  for (const side of [-1, 1]) {
    [0.3, 3.6, 6.8].forEach((z) => {
      box(group, [0.72, 7.0, 0.55], [side * 6.65, 3.5, z], stoneLight);
    });
  }
  // Decke + Sternenhimmel
  const ceilingMat = new THREE.MeshBasicMaterial({ color: 0x040711, side: THREE.DoubleSide });
  const ceiling = new THREE.Mesh(new THREE.CircleGeometry(R + 0.3, 44), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 7.5, 1.0);
  group.add(ceiling);

  // Sterne an der Decke (leicht gewölbt)
  const starCount = low ? 90 : 190;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starRand = mulberry32(303);
  for (let i = 0; i < starCount; i += 1) {
    const x = (starRand() - 0.5) * 17.5;
    const z = -5.6 + starRand() * 12.2;
    const dome = 7.16 - Math.pow(Math.abs(x) / 9, 2) * 0.62 - Math.pow(Math.abs(z - 1) / 6.5, 2) * 0.42;
    starPos[i * 3] = x;
    starPos[i * 3 + 1] = dome;
    starPos[i * 3 + 2] = z;
    const tint = starRand();
    const color = tint > 0.78 ? [1.0, 0.88, 0.68] : tint > 0.45 ? [0.75, 0.84, 1.0] : [0.95, 0.97, 1.0];
    starCol[i * 3] = color[0];
    starCol[i * 3 + 1] = color[1];
    starCol[i * 3 + 2] = color[2];
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    map: createStars({ count: 1, radius: 1, minRadius: 1, yMin: 0, yMax: 1 }).material.map,
    size: low ? 0.28 : 0.22,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    fog: false,
  });
  const ceilingStars = new THREE.Points(starGeo, starMat);
  ceilingStars.frustumCulled = false;
  group.add(ceilingStars);

  // Sternbilder
  const constellations = [
    [
      [-3.6, 7.02, -0.9],
      [-2.65, 7.06, -1.6],
      [-1.55, 7.08, -1.3],
      [-0.95, 7.06, -2.25],
      [0.15, 7.02, -2.0],
    ],
    [
      [2.6, 7.03, 0.6],
      [3.45, 7.06, 0.05],
      [4.1, 7.05, 0.85],
      [4.9, 7.0, 0.3],
      [4.5, 7.02, -0.65],
    ],
    [
      [-0.3, 7.02, 3.0],
      [0.55, 7.0, 2.55],
      [1.25, 7.0, 3.15],
      [2.15, 6.96, 2.75],
    ],
  ];
  const constellationMat = new THREE.LineBasicMaterial({ color: 0xa9c2ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  constellations.forEach((pts) => {
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p)));
    group.add(new THREE.Line(lineGeo, constellationMat));
    pts.forEach((p, i) => addGlow(group, i % 2 ? 0xffe6b8 : 0xcfe0ff, 0.62, p[0], p[1] + 0.03, p[2], 0.85));
  });
  // goldene Sternlinien an der Decke
  for (let i = 0; i < 3; i += 1) {
    const ringArc = torus(group, 3.4 + i * 1.2, 0.015, [0, 7.08 - i * 0.05, 0.5], basicMaterial(0x9eaee8, { transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), { radialSegments: 4, tubularSegments: 64, arc: Math.PI * (1.2 + i * 0.1), rotation: [Math.PI / 2, 0, i * 0.8] });
    ringArc.name = 'sternbahn';
  }
  // hängender Halbmond
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-2.85, 6.1, -2.2);
  group.add(moonGroup);
  tube(moonGroup, [[0, 0.45, 0], [0, 1.25, 0]], 0.02, metal, { segments: 4, radialSegments: 4 });
  const crescent = torus(moonGroup, 0.42, 0.085, [0, 0, 0], glowMaterial(0xf2e2b3, 1.35, { roughness: 0.3 }), { arc: Math.PI * 1.38, radialSegments: 6, tubularSegments: 30 });
  crescent.rotation.z = 0.55;
  crescent.rotation.y = 0.15;
  addGlow(moonGroup, 0xffe9b8, 2.0, 0, 0, 0, 0.45);
  // hängende Sterne an Fäden
  const hangingStars = [];
  [
    [-4.6, 5.15, -1.0, 0.2],
    [4.5, 5.35, -1.4, 0.24],
    [2.9, 4.62, -3.1, 0.17],
    [-1.1, 5.5, -3.4, 0.19],
  ].forEach(([x, y, z, size], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    group.add(pivot);
    cylinder(pivot, [0.012, 0.012], 2.4, [0, 1.2, 0], metal, { segments: 4 });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), glowMaterial(i % 2 ? 0xd9e3ff : 0xf2e2b3, 1.25, { roughness: 0.3, metalness: 0.4 }));
    star.scale.y = 1.45;
    pivot.add(star);
    addGlow(pivot, 0xcfe0ff, size * 7, 0, 0, 0, 0.4);
    hangingStars.push({ pivot, phase: i * 1.1, baseX: x });
  });

  // Teleskope
  const buildTelescope = (scale = 1) => {
    const scope = new THREE.Group();
    // Stativ
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      tubeBetween(scope, [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [Math.cos(a) * 0.1, 1.55, Math.sin(a) * 0.1], 0.035, brassDark, { segments: 7 });
      sphere(scope, 0.055, [Math.cos(a) * 0.62, 0.02, Math.sin(a) * 0.62], brassDark, { widthSegments: 8, heightSegments: 6 });
    }
    // Mittelsäule
    cylinder(scope, [0.07, 0.11], 0.9, [0, 0.75, 0], brassDark, { segments: 10 });
    const gimbal = new THREE.Group();
    gimbal.position.set(0, 1.6, 0);
    scope.add(gimbal);
    sphere(gimbal, 0.15, [0, 0, 0], brass, { widthSegments: 12, heightSegments: 8 });
    const tubeGroup = new THREE.Group();
    gimbal.add(tubeGroup);
    // Tubus entlang +Y
    cylinder(tubeGroup, [0.15, 0.17], 1.5, [0, 0.55, 0], brass, { segments: 18 });
    cylinder(tubeGroup, [0.22, 0.18], 0.62, [0, 1.45, 0], brass, { segments: 18 });
    cylinder(tubeGroup, [0.09, 0.12], 0.36, [0, -0.35, 0], brassDark, { segments: 14 });
    cylinder(tubeGroup, [0.13, 0.13], 0.09, [0, 0.2, 0], material(0x4c3a24, { roughness: 0.45, metalness: 0.6 }), { segments: 16 });
    cylinder(tubeGroup, [0.18, 0.18], 0.07, [0, 1.0, 0], material(0x4c3a24, { roughness: 0.45, metalness: 0.6 }), { segments: 18 });
    const lens = cylinder(tubeGroup, [0.2, 0.2], 0.04, [0, 1.77, 0], glassMat, { segments: 18 });
    lens.name = 'linse';
    addGlow(tubeGroup, 0x8fdcff, 0.9, 0, 1.82, 0, 0.45);
    // Sucher
    cylinder(tubeGroup, [0.035, 0.04], 0.48, [0.22, 0.5, 0], brassDark, { segments: 8 });
    scope.userData.gimbal = gimbal;
    scope.userData.tubeGroup = tubeGroup;
    scope.scale.setScalar(scale);
    return scope;
  };
  const telescopeA = buildTelescope(1.16);
  telescopeA.position.set(-3.65, 0.02, 0.65);
  telescopeA.rotation.y = 0.5;
  telescopeA.userData.gimbal.rotation.x = 0.92;
  telescopeA.userData.gimbal.rotation.z = -0.2;
  group.add(telescopeA);
  const telescopeB = buildTelescope(0.88);
  telescopeB.position.set(-1.85, 0.02, -2.95);
  telescopeB.rotation.y = -0.45;
  telescopeB.userData.gimbal.rotation.x = 0.85;
  telescopeB.userData.gimbal.rotation.z = 0.15;
  group.add(telescopeB);

  // Kristallkugel auf kleinem Tisch
  const tableX = -3.05;
  const tableZ = -2.55;
  cylinder(group, [0.52, 0.52], 0.09, [tableX, 0.98, tableZ], material(0x1b2946, { roughness: 0.4, metalness: 0.4 }), { segments: 20 });
  cylinder(group, [0.06, 0.1], 0.9, [tableX, 0.5, tableZ], metal, { segments: 10 });
  cylinder(group, [0.34, 0.42], 0.08, [tableX, 0.06, tableZ], metal, { segments: 16 });
  const crystalBall = sphere(group, 0.27, [tableX, 1.33, tableZ], glassMat, { widthSegments: 22, heightSegments: 16 });
  torus(group, 0.2, 0.045, [tableX, 1.08, tableZ], brass, { rotation: [Math.PI / 2, 0, 0], radialSegments: 6, tubularSegments: 20 });
  addGlow(group, 0x88d9ff, 2.2, tableX, 1.33, tableZ, 0.5);
  // Sternenkarten
  const scroll = cylinder(group, [0.15, 0.15], 0.5, [tableX + 0.35, 1.08, tableZ + 0.22], material(0xe1d3b2, { roughness: 0.9 }), { rotation: [Math.PI / 2, 0, 0.6], segments: 10 });

  // Kristallcluster am Boden
  const crystals = [];
  [
    [-4.4, 0.3, 0.1, 0.24, 1.8, 0x7fbfff],
    [-4.05, 0.22, -0.15, 0.18, 1.3, 0xa992ff],
    [-4.62, 0.18, -0.22, 0.15, 1.15, 0x8fe7ff],
  ].forEach(([x, y, z, size, stretch, color], i) => {
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), glowMaterial(color, 1.15, { roughness: 0.22, metalness: 0.25, transparent: true, opacity: 0.9 }));
    crystal.position.set(x, y, z);
    crystal.scale.y = stretch;
    crystal.rotation.z = (i - 1) * 0.22;
    group.add(crystal);
    crystals.push(crystal);
    addGlow(group, color, size * 7, x, y + 0.08, z, 0.45);
  });

  // Nachtmahr im Sternenlicht
  const nachtmahr = buildNachtmahr({ scale: 0.96 });
  nachtmahr.position.set(1.78, 0.03, -1.85);
  nachtmahr.rotation.y = -0.26;
  group.add(nachtmahr);
  addGlow(group, 0xa9b8ff, 6.8, 1.78, 2.7, -1.7, 0.22);
  addGlow(group, 0xd7e1ff, 2.4, 1.45, 3.25, -0.75, 0.2);
  const starSpot = new THREE.PointLight(0xc5d4ff, 70, 14, 1.8);
  starSpot.position.set(1.4, 6.0, -0.9);
  group.add(starSpot);
  const rimBlue = new THREE.PointLight(0x4cbcff, 44, 16, 1.8);
  rimBlue.position.set(-0.5, 3.6, -4.4);
  group.add(rimBlue);

  // Schwebende Fische
  const fishList = [];
  const insideFish = [
    { color: 0x7fe5ff, accent: 0xfff0c7, scale: 0.58, cx: 0.4, cy: 2.5, cz: 1.0, rx: 3.1, ry: 0.45, rz: 1.5, speed: 0.33, phase: 0.3 },
    { color: 0xb9c8ff, accent: 0xffe4a6, scale: 0.42, cx: 0.8, cy: 3.6, cz: -0.8, rx: 2.3, ry: 0.4, rz: 1.4, speed: -0.42, phase: 2.0 },
    { color: 0xffb7d2, accent: 0xfff3dc, scale: 0.36, cx: -1.0, cy: 1.9, cz: 0.8, rx: 2.2, ry: 0.35, rz: 1.1, speed: 0.5, phase: 4.1 },
    { color: 0x86f0dd, accent: 0xc6f6ff, scale: 0.66, cx: 1.6, cy: 4.2, cz: -1.6, rx: 2.0, ry: 0.35, rz: 1.2, speed: 0.28, phase: 5.2 },
    { color: 0xffe08f, accent: 0xffffff, scale: 0.3, cx: -2.2, cy: 2.9, cz: 1.6, rx: 1.2, ry: 0.3, rz: 0.9, speed: -0.62, phase: 1.1 },
    { color: 0x9fbdff, accent: 0xffe4a6, scale: 0.32, cx: 3.1, cy: 2.1, cz: 1.7, rx: 0.9, ry: 0.3, rz: 0.8, speed: 0.58, phase: 3.4 },
  ];
  const insideCount = low ? 3 : 6;
  insideFish.slice(0, insideCount).forEach((spec) => {
    const fish = buildFish({ color: spec.color, accent: spec.accent, scale: spec.scale });
    group.add(fish);
    fishList.push({ ...spec, fish, inside: true });
  });
  // große Schattenfische draußen vor dem Fenster
  const outsideFish = [
    { color: 0x1a4f68, accent: 0x1a4f68, scale: 2.0, cx: 0.5, cy: 4.8, cz: -9.5, rx: 6.0, ry: 0.5, rz: 0.4, speed: 0.1, phase: 0.2 },
    { color: 0x15415a, accent: 0x15415a, scale: 1.5, cx: -1.5, cy: 2.3, cz: -9.0, rx: 5.2, ry: 0.4, rz: 0.3, speed: -0.14, phase: 2.6 },
    { color: 0x1e5770, accent: 0x1e5770, scale: 1.15, cx: 2.4, cy: 6.4, cz: -10.5, rx: 4.6, ry: 0.4, rz: 0.3, speed: 0.17, phase: 4.0 },
  ].slice(0, low ? 2 : 3);
  outsideFish.forEach((spec) => {
    const fish = buildFish({ color: spec.color, accent: spec.accent, scale: spec.scale });
    fish.traverse((child) => {
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          m.transparent = true;
          m.opacity = 0.42;
          m.depthWrite = false;
          if ('emissiveIntensity' in m) m.emissiveIntensity = 0.25;
        });
      }
    });
    group.add(fish);
    fishList.push({ ...spec, fish, inside: false });
  });

  // Blubberblasen und schwebende Lichtteilchen
  const bubbles = createMotes({
    count: low ? 28 : 64,
    min: [-5.2, 0.5, -5.8],
    max: [5.2, 6.3, -3.4],
    color: 0xa8e8ff,
    size: low ? 0.15 : 0.12,
    opacity: 0.6,
    seed: 71,
    speed: 0.48,
    amplitude: 0.32,
  });
  group.add(bubbles);
  const silverMotes = createMotes({
    count: low ? 34 : 80,
    min: [-4.2, 0.4, -3.2],
    max: [4.2, 6.0, 3.0],
    color: 0xcdd8ff,
    size: low ? 0.2 : 0.15,
    opacity: 0.66,
    seed: 29,
    speed: 0.25,
    amplitude: 0.4,
  });
  group.add(silverMotes);

  // Licht
  group.add(new THREE.HemisphereLight(0x4d7ec4, 0x03050f, 1.1));
  const moonLight = new THREE.DirectionalLight(0x92c4ff, 1.5);
  moonLight.position.set(2, 10, 6);
  group.add(moonLight);
  const warmCandle = new THREE.PointLight(0xffc77a, 16, 9, 1.9);
  warmCandle.position.set(-3.05, 1.6, -2.55);
  group.add(warmCandle);

  const shots = [
    {
      from: [3.7, 2.65, 7.7],
      to: [1.15, 2.9, 6.65],
      lookFrom: [0.55, 3.55, -2.4],
      lookTo: [0.55, 3.65, -2.55],
      duration: 32,
    },
    {
      from: [-3.1, 2.55, 6.95],
      to: [-0.55, 3.05, 7.5],
      lookFrom: [0.75, 3.55, -2.4],
      lookTo: [0.45, 3.65, -2.5],
      duration: 32,
    },
    {
      from: [1.2, 3.6, 7.5],
      to: [2.8, 2.5, 6.95],
      lookFrom: [0.25, 3.75, -2.4],
      lookTo: [0.65, 3.55, -2.5],
      duration: 32,
    },
  ];

  group.userData.tick = (ctx) => {
    const { time } = ctx;
    windowMat.uniforms.uTime.value = time;
    bubbles.userData.tick(time);
    silverMotes.userData.tick(time);
    nachtmahr.userData.tick(time);
    ceilingStars.rotation.y = Math.sin(time * 0.06) * 0.012;
    hangingStars.forEach(({ pivot, phase, baseX }) => {
      pivot.rotation.z = Math.sin(time * 0.5 + phase) * 0.07;
      pivot.position.x = baseX + Math.sin(time * 0.3 + phase) * 0.08;
    });
    telescopeA.userData.gimbal.rotation.y = Math.sin(time * 0.16) * 0.18;
    telescopeB.userData.gimbal.rotation.y = Math.sin(time * 0.14 + 1.3) * 0.14;
    crystalBall.position.y = 1.33 + Math.sin(time * 0.8) * 0.025;
    crystals.forEach((crystal, i) => {
      crystal.rotation.y = time * (0.2 + i * 0.06);
    });
    fishList.forEach((entry) => {
      const { fish, cx, cy, cz, rx, ry, rz, speed, phase, inside } = entry;
      const a = time * speed + phase;
      const x = cx + Math.cos(a) * rx;
      const z = cz + Math.sin(a) * rz;
      const y = cy + Math.sin(a * 1.7 + phase) * ry;
      fish.position.set(x, y, z);
      const dx = -Math.sin(a) * rx * speed;
      const dz = Math.cos(a) * rz * speed;
      fish.rotation.y = Math.atan2(-dz, dx);
      fish.rotation.x = Math.sin(time * 0.9 + phase) * 0.08;
      if (fish.userData.tail) {
        fish.userData.tail.rotation.y = Math.sin(time * 4 + phase) * 0.22;
      }
      if (inside) {
        fish.position.y += Math.sin(time * 1.2 + phase) * 0.06;
      }
    });
    starSpot.intensity = 66 + Math.sin(time * 0.9) * 6;
    warmCandle.intensity = 15 + Math.sin(time * 3.1) * 2;
  };

  return {
    kind: 'depth',
    group,
    bg: 0x030713,
    fog: [0x040b1b, 0.012],
    exposure: 1.15,
    shots,
    tick: group.userData.tick,
  };
}
