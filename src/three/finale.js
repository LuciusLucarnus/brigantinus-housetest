import * as THREE from 'three';
import {
  material,
  glowMaterial,
  basicMaterial,
  box,
  cylinder,
  sphere,
  torus,
  tube,
  addGlow,
  glowSprite,
  createMotes,
  createStars,
  starTexture,
  mulberry32,
  clamp,
  lerp,
  lerp3,
  smoothstep,
  easeInOutSine,
} from './helpers.js';
import { buildThunderbird, buildWolpertinger, buildNachtmahr, buildIrrlicht, buildHeinzelmann } from './creatures.js';

const hexNumber = (value) => parseInt(String(value).replace('#', ''), 16);

function rawColor(value) {
  const hex = typeof value === 'string' ? hexNumber(value) : value;
  return new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
}

/* ---------------------------------------------------------------- Robe */

const ROBE = {
  radiusTop: 0.66,
  radiusBottom: 1.56,
  flare: 0.17,
  height: 5.45,
  pleats: 14,
  pleatDepth: 0.14,
  gap: 0.2,
  curve: 1.6,
};

function robeRadius(v, theta) {
  const profile = Math.pow(v, ROBE.curve);
  let r = lerp(ROBE.radiusTop, ROBE.radiusBottom, profile) + ROBE.flare * Math.pow(v, 5);
  r += Math.sin(theta * ROBE.pleats + v * 1.8) * ROBE.pleatDepth * (0.25 + v);
  r += Math.sin(v * 9 + theta * 3) * ROBE.pleatDepth * 0.25 * Math.sin(Math.PI * v);
  return r;
}

function makeRobeSurfaceGeometry({
  radiusTop = ROBE.radiusTop,
  radiusBottom = ROBE.radiusBottom,
  flare = ROBE.flare,
  height = ROBE.height,
  pleats = ROBE.pleats,
  pleatDepth = ROBE.pleatDepth,
  gap = ROBE.gap,
  curve = ROBE.curve,
  radial = 64,
  rows = 28,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const thetaSpan = Math.PI * 2 - gap * 2;
  const radiusAt = (v, theta) => {
    const profile = Math.pow(v, curve);
    let r = lerp(radiusTop, radiusBottom, profile) + flare * Math.pow(v, 5);
    r += Math.sin(theta * pleats + v * 1.8) * pleatDepth * (0.25 + v);
    r += Math.sin(v * 9 + theta * 3) * pleatDepth * 0.25 * Math.sin(Math.PI * v);
    return r;
  };
  for (let j = 0; j <= rows; j += 1) {
    const v = j / rows;
    for (let i = 0; i <= radial; i += 1) {
      const u = i / radial;
      const theta = gap + u * thetaSpan;
      const r = radiusAt(v, theta);
      positions.push(Math.sin(theta) * r, -v * height + 0.09 * Math.sin(Math.PI * v) * 0.0, Math.cos(theta) * r);
      uvs.push(u, v);
    }
  }
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < radial; i += 1) {
      const a = j * (radial + 1) + i;
      const b = a + radial + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeSleeveGeometry(side) {
  const rows = 18;
  const radial = 18;
  const positions = [];
  const uvs = [];
  const indices = [];
  const center = (s) => {
    const y = -0.1 - 1.92 * s + 0.1 * Math.sin(Math.PI * s);
    const x = side * (0.58 + 1.22 * s + 0.34 * s * s);
    const z = 0.08 + 0.3 * Math.sin(Math.PI * s) + 0.06 * s;
    return [x, y, z];
  };
  for (let j = 0; j <= rows; j += 1) {
    const s = j / rows;
    const [cx, cy, cz] = center(s);
    const r = lerp(0.29, 0.62, Math.pow(s, 0.82));
    for (let i = 0; i <= radial; i += 1) {
      const u = i / radial;
      const theta = u * Math.PI * 2;
      const fold = Math.sin(theta * 8 + s * 4.2) * 0.065 * s;
      const rr = r + fold;
      positions.push(cx + Math.cos(theta) * rr, cy, cz + Math.sin(theta) * rr);
      uvs.push(u, s * 0.82);
    }
  }
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < radial; i += 1) {
      const a = j * (radial + 1) + i;
      const b = a + radial + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, center };
}

function buildRobe(house) {
  const stage = new THREE.Group();
  stage.name = 'Magische Robe';

  const uniforms = {
    uTime: { value: 0 },
    uColorMix: { value: 0 },
    uHouseColor: { value: rawColor(house.accent) },
    uHouseSoft: { value: rawColor(house.accentSoft) },
    uGold: { value: rawColor(house.gold || '#e8c77a') },
    uFlash: { value: 0 },
  };

  const robeMat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uColorMix;
      uniform float uFlash;
      uniform vec3 uHouseColor;
      uniform vec3 uHouseSoft;
      uniform vec3 uGold;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(vec3(-0.35, 0.72, 0.6));
        float diff = 0.42 + 0.58 * max(dot(N, L), 0.0);
        float diff2 = 0.36 + 0.64 * max(dot(N, normalize(vec3(0.55, 0.25, 0.8))), 0.0);
        float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2);

        // Samt im neutralen Zustand: kühles Silberblau mit hellen Falten
        vec3 neutralDark = vec3(0.16, 0.2, 0.33);
        vec3 neutralLight = vec3(0.64, 0.7, 0.86);
        vec3 neutral = mix(neutralDark, neutralLight, diff * 0.78 + diff2 * 0.16);
        neutral += vec3(0.42, 0.56, 0.95) * rim * 0.34;

        // Hausfarbe: sattes Tuch mit hellen Kanten und wanderndem Schimmer
        vec3 houseDark = uHouseColor * 0.34 + vec3(0.02, 0.025, 0.06);
        vec3 houseBase = mix(houseDark, uHouseColor, diff * 0.86 + diff2 * 0.14);
        vec3 colored = houseBase + uHouseSoft * rim * 0.62;
        float weave = pow(max(0.0, sin(vUv.x * 118.0 + uTime * 1.6 + vUv.y * 22.0)), 18.0);
        colored += uGold * weave * 0.36;

        // Farbe fließt von oben nach unten in die Robe
        float fill = clamp((uColorMix * 1.38 - vUv.y * 0.58) / 0.28, 0.0, 1.0);
        fill = fill * fill * (3.0 - 2.0 * fill);
        float band = exp(-pow((fill - 0.5) * 5.6, 2.0));
        band *= smoothstep(0.02, 0.2, uColorMix) * (1.0 - smoothstep(0.86, 1.0, uColorMix));

        vec3 col = mix(neutral, colored, fill);
        col += uHouseSoft * band * 0.72;
        col += uGold * band * (0.32 + 0.32 * sin(vUv.x * 40.0 + uTime * 3.0));
        col += uHouseSoft * uFlash * 0.18;

        // Innenseite der Robe bleibt dunkler und samtiger
        if (!gl_FrontFacing) {
          vec3 inside = mix(vec3(0.05, 0.07, 0.14), uHouseColor * 0.28 + vec3(0.015, 0.02, 0.05), fill);
          col = mix(inside, col * 0.38, 0.28) + uHouseColor * rim * 0.16;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const robeGroup = new THREE.Group();
  stage.add(robeGroup);

  // Hauptrobe
  const mainGeo = makeRobeSurfaceGeometry({});
  const mainMesh = new THREE.Mesh(mainGeo, robeMat);
  robeGroup.add(mainMesh);

  // Schultercape / Kragen
  const collarGeo = makeRobeSurfaceGeometry({
    radiusTop: 0.63,
    radiusBottom: 0.98,
    flare: 0.04,
    height: 1.16,
    pleats: 12,
    pleatDepth: 0.1,
    gap: 0.55,
    curve: 1.25,
    radial: 46,
    rows: 12,
  });
  const collarMesh = new THREE.Mesh(collarGeo, robeMat);
  collarMesh.position.y = 0.08;
  robeGroup.add(collarMesh);

  // Ärmel
  const cuffs = [];
  for (const side of [-1, 1]) {
    const { geo, center } = makeSleeveGeometry(side);
    const sleeve = new THREE.Mesh(geo, robeMat);
    robeGroup.add(sleeve);
    const [cx, cy, cz] = center(1);
    const ringPoints = [];
    for (let i = 0; i < 28; i += 1) {
      const a = (i / 28) * Math.PI * 2;
      const fold = Math.sin(a * 8 + 4.2) * 0.065;
      ringPoints.push([cx + Math.cos(a) * (0.62 + fold), cy, cz + Math.sin(a) * (0.62 + fold)]);
    }
    cuffs.push({ ringPoints, center: [cx, cy, cz] });
  }

  // Goldene Borten
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xeacb88,
    roughness: 0.28,
    metalness: 0.72,
    emissive: 0x7d5b25,
    emissiveIntensity: 0.38,
  });
  const thetaSpan = Math.PI * 2 - ROBE.gap * 2;
  // Saum
  const hemPoints = [];
  for (let i = 0; i <= 70; i += 1) {
    const theta = ROBE.gap + (i / 70) * thetaSpan;
    const r = robeRadius(1, theta);
    hemPoints.push([Math.sin(theta) * r, -ROBE.height, Math.cos(theta) * r]);
  }
  tube(robeGroup, hemPoints, 0.052, trimMat, { segments: 110, radialSegments: 6 });
  // zweite, feinere Goldlinie über dem Saum
  const hem2 = hemPoints.map(([x, , z]) => [x * 0.955, -ROBE.height + 0.24, z * 0.955]);
  tube(robeGroup, hem2, 0.024, trimMat, { segments: 100, radialSegments: 5 });
  // Vorderkanten
  for (const side of [0, 1]) {
    const pts = [];
    for (let j = 0; j <= 32; j += 1) {
      const v = j / 32;
      const theta = side === 0 ? ROBE.gap : Math.PI * 2 - ROBE.gap;
      const r = robeRadius(v, theta) + 0.012;
      pts.push([Math.sin(theta) * r, -v * ROBE.height, Math.cos(theta) * r]);
    }
    tube(robeGroup, pts, 0.042, trimMat, { segments: 60, radialSegments: 6 });
  }
  // Kragenborte
  const collarHem = [];
  for (let i = 0; i <= 40; i += 1) {
    const theta = 0.55 + (i / 40) * (Math.PI * 2 - 1.1);
    const v = 1;
    const profile = Math.pow(v, 1.25);
    let r = lerp(0.63, 0.98, profile) + 0.04 + Math.sin(theta * 12 + v * 1.8) * 0.1 * (0.25 + v);
    collarHem.push([Math.sin(theta) * r, 0.08 - 1.16, Math.cos(theta) * r]);
  }
  tube(robeGroup, collarHem, 0.038, trimMat, { segments: 64, radialSegments: 6 });
  // Ärmelborten
  cuffs.forEach(({ ringPoints }) => {
    tube(robeGroup, ringPoints, 0.042, trimMat, { segments: 42, radialSegments: 6, closed: true });
  });
  // Schulternaht
  const shoulderLine = [];
  for (let i = 0; i <= 36; i += 1) {
    const theta = 0.55 + (i / 36) * (Math.PI * 2 - 1.1);
    const r = 0.68 + Math.sin(theta * 12) * 0.06;
    shoulderLine.push([Math.sin(theta) * r, 0.12, Math.cos(theta) * r]);
  }
  tube(robeGroup, shoulderLine, 0.032, trimMat, { segments: 52, radialSegments: 5 });

  // Brosche mit Hausjuwel
  const brooch = new THREE.Group();
  brooch.position.set(0, -0.38, 0.7);
  robeGroup.add(brooch);
  torus(brooch, 0.135, 0.034, [0, 0, 0], trimMat, { radialSegments: 6, tubularSegments: 24 });
  const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.108, 0), new THREE.MeshBasicMaterial({ color: hexNumber(house.accent), toneMapped: false }));
  jewel.scale.set(0.85, 1.15, 0.55);
  brooch.add(jewel);
  addGlow(brooch, hexNumber(house.accent), 0.9, 0, 0, 0.16, 0.7);
  // kleine goldene Strahlen an der Brosche
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const ray = box(brooch, [0.028, 0.09, 0.03], [Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0], trimMat);
    ray.rotation.z = a - Math.PI / 2;
  }

  // dunkler Innenraum am Hals
  sphere(robeGroup, 0.4, [0, 0.02, -0.08], basicMaterial(0x050812, { toneMapped: false }), { scale: [1.05, 0.5, 0.85], widthSegments: 16, heightSegments: 10 });

  // goldener Faden am Saum, der aufsteigt
  const halo = torus(stage, 2.05, 0.016, [-0.02, -2.22, 0.0], new THREE.MeshBasicMaterial({ color: hexNumber(house.gold || '#e8c77a'), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }), {
    rotation: [Math.PI / 2, 0, 0],
    radialSegments: 5,
    tubularSegments: 56,
  });

  return { stage: robeGroup, outer: stage, uniforms, halo, trimMat };
}

/* ---------------------------------------------------------------- Aufsteigende Funken */

function createRisingSparks({ count, colors, seed = 5, size = 0.22, low = false }) {
  const rand = mulberry32(seed);
  const baseAngle = new Float32Array(count);
  const baseRadius = new Float32Array(count);
  const speed = new Float32Array(count);
  const offset = new Float32Array(count);
  const centerX = new Float32Array(count);
  const centerZ = new Float32Array(count);
  const colorIndex = new Uint8Array(count);
  const positions = new Float32Array(count * 3);
  const colorAttr = new Float32Array(count * 3);
  positions.fill(-100);
  for (let i = 0; i < count; i += 1) {
    baseAngle[i] = rand() * Math.PI * 2;
    // 70 % rund um die Robe, 30 % um das Wappentier
    const nearRobe = rand() < 0.72;
    baseRadius[i] = nearRobe ? 0.7 + rand() * 2.2 : 1.0 + rand() * 2.6;
    speed[i] = 0.055 + rand() * 0.09;
    offset[i] = rand();
    centerX[i] = nearRobe ? -1.25 + (rand() - 0.5) * 0.6 : 2.35 + (rand() - 0.5) * 1.2;
    centerZ[i] = nearRobe ? 0.1 + (rand() - 0.5) * 0.6 : -0.9 + (rand() - 0.5) * 0.9;
    colorIndex[i] = Math.floor(rand() * colors.length);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colorAttr, 3));
  const mat = new THREE.PointsMaterial({
    map: starTexture(),
    size,
    transparent: true,
    opacity: 0.95,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  const colorVecs = colors.map((c) => rawColor(c));
  let first = true;
  const tick = (time, mix) => {
    const pos = geo.attributes.position.array;
    const col = geo.attributes.color.array;
    for (let i = 0; i < count; i += 1) {
      const frac = (((time * speed[i] + offset[i]) % 1) + 1) % 1;
      const a = baseAngle[i] + frac * 2.2 + time * 0.11;
      const r = baseRadius[i] * (0.6 + 0.62 * frac);
      const y = -2.25 + frac * 8.4 + Math.sin(time * 0.9 + i) * 0.12;
      pos[i * 3] = centerX[i] + Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = centerZ[i] + Math.sin(a) * r * 0.72;
      const fadeIn = smoothstep(0.0, 0.1, frac);
      const fadeOut = 1 - smoothstep(0.68, 1.0, frac);
      const pulse = 0.72 + 0.28 * Math.sin(time * 3.2 + i * 1.9);
      const k = fadeIn * fadeOut * pulse * mix;
      const c = colorVecs[colorIndex[i]];
      col[i * 3] = c.x * k;
      col[i * 3 + 1] = c.y * k;
      col[i * 3 + 2] = c.z * k;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };
  if (first) {
    tick(0, 0);
    first = false;
  }
  return { points, tick };
}

/* ---------------------------------------------------------------- Finale */

export function buildFinale({ house, low = false } = {}) {
  const group = new THREE.Group();
  group.name = `Finale – ${house.name}`;
  const accentHex = hexNumber(house.accent);
  const accentSoftHex = hexNumber(house.accentSoft);
  const goldHex = hexNumber(house.gold || '#e8c77a');
  const deepHex = hexNumber(house.deep);
  const robeX = -1.25;
  const robes = buildRobe(house);
  robes.outer.position.set(robeX, 0, 0);
  group.add(robes.outer);

  // Podest
  const darkMetal = material(0x0a1020, { roughness: 0.3, metalness: 0.62, emissive: deepHex, emissiveIntensity: 0.6 });
  cylinder(group, [2.34, 2.5], 0.3, [robeX, -2.5, 0], darkMetal, { segments: 48 });
  torus(group, 2.34, 0.045, [robeX, -2.34, 0], new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.8, toneMapped: false }), {
    rotation: [Math.PI / 2, 0, 0],
    radialSegments: 6,
    tubularSegments: 64,
  });
  const podestGlow = addGlow(group, accentHex, 7.5, robeX, -2.25, 0, 0.3);
  podestGlow.scale.set(8.5, 2.8, 1);
  // Boden
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(deepHex).multiplyScalar(0.45), roughness: 0.35, metalness: 0.5 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.66;
  group.add(floor);
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(3.2, 3.28, 72),
    new THREE.MeshBasicMaterial({ color: goldHex, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(0.45, -2.63, -0.2);
  group.add(floorRing);

  // Kometenhafte Schleier hinter der Robe
  addGlow(group, accentHex, 10.5, robeX, 1.3, -3.4, 0.26);
  addGlow(group, goldHex, 4.2, robeX - 0.8, 3.2, -2.0, 0.2);
  addGlow(group, accentSoftHex, 6.5, 2.3, 3.8, -3.4, 0.22);
  const haloRing = torus(group, 3.1, 0.022, [robeX, 1.05, -2.2], new THREE.MeshBasicMaterial({ color: goldHex, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), {
    arc: Math.PI * 1.45,
    radialSegments: 5,
    tubularSegments: 72,
    rotation: [0, 0, -0.95],
  });
  haloRing.name = 'goldener Bogen';

  // Sterne und Partikel
  const stars = createStars({ count: low ? 95 : 190, radius: 50, minRadius: 22, yMin: 0.5, yMax: 30, size: low ? 0.6 : 0.52, color: 0xe7efff, seed: 8, opacity: 0.9 });
  group.add(stars);
  const ambientMotes = createMotes({
    count: low ? 34 : 78,
    min: [-6.5, -1.2, -3.2],
    max: [6.5, 7.8, 3.2],
    color: accentSoftHex,
    size: low ? 0.22 : 0.17,
    opacity: 0.72,
    seed: 13,
    speed: 0.26,
    amplitude: 0.55,
  });
  group.add(ambientMotes);
  const goldMotes = createMotes({
    count: low ? 22 : 48,
    min: [-4.8, -1.0, -2.2],
    max: [5.2, 7.0, 2.5],
    color: goldHex,
    size: low ? 0.24 : 0.19,
    opacity: 0.78,
    seed: 27,
    speed: 0.32,
    amplitude: 0.48,
  });
  group.add(goldMotes);
  const rising = createRisingSparks({
    count: low ? 80 : 190,
    colors: [house.gold || '#e8c77a', house.accent, house.accentSoft, '#ffffff'],
    seed: 39,
    size: low ? 0.26 : 0.21,
    low,
  });
  group.add(rising.points);

  // Wappentier
  let animal;
  let animalBase;
  let animalRotation = 0;
  let pedestal = null;
  if (house.id === 'sturm') {
    animal = buildThunderbird({ scale: 0.92, accent: accentHex });
    animalBase = [2.15, 4.55, -1.0];
    animalRotation = -0.14;
  } else if (house.id === 'wildnis') {
    animal = buildWolpertinger({ scale: 0.98 });
    animalBase = [2.35, 1.45, -0.6];
    animalRotation = -0.3;
    pedestal = { radius: 1.36, topY: 1.43 };
  } else if (house.id === 'tiefe') {
    animal = buildNachtmahr({ scale: 1.02, accent: accentHex });
    animalBase = [2.55, 1.1, -0.9];
    animalRotation = -0.42;
    pedestal = { radius: 1.68, topY: 1.08 };
  } else if (house.id === 'geist') {
    animal = buildIrrlicht({ scale: 1.5, accent: accentHex });
    animalBase = [2.35, 4.35, -0.6];
    animalRotation = 0;
  } else {
    animal = buildHeinzelmann({ scale: 1.06, phase: 0.15 });
    animalBase = [2.45, 1.5, -0.55];
    animalRotation = -0.42;
    pedestal = { radius: 1.32, topY: 1.48 };
  }
  animal.position.set(...animalBase);
  animal.rotation.y = animalRotation;
  group.add(animal);

  if (pedestal) {
    const pedX = animalBase[0];
    const pedZ = animalBase[2] + 0.05;
    cylinder(group, [pedestal.radius, pedestal.radius * 1.12], 0.24, [pedX, pedestal.topY - 0.13, pedZ], darkMetal, { segments: 36 });
    torus(group, pedestal.radius, 0.035, [pedX, pedestal.topY - 0.01, pedZ], new THREE.MeshBasicMaterial({ color: goldHex, transparent: true, opacity: 0.72, toneMapped: false }), {
      rotation: [Math.PI / 2, 0, 0],
      radialSegments: 5,
      tubularSegments: 44,
    });
    const pg = addGlow(group, accentHex, 4.2, pedX, pedestal.topY - 0.35, pedZ, 0.3);
    pg.scale.set(4.6, 1.6, 1);
  }
  addGlow(group, accentHex, 8.8, animalBase[0], animalBase[1] + 1.5, animalBase[2] - 1.5, 0.25);
  addGlow(group, goldHex, 2.8, animalBase[0] + 0.2, animalBase[1] + 2.0, animalBase[2] + 0.2, 0.22);

  // Lichter
  group.add(new THREE.HemisphereLight(0xaebfff, deepHex, 1.15));
  group.add(new THREE.AmbientLight(0x3a4470, 0.55));
  const keyLight = new THREE.DirectionalLight(0xfff0dc, 2.1);
  keyLight.position.set(4, 9, 8);
  group.add(keyLight);
  const robeLight = new THREE.PointLight(accentHex, 10, 13, 1.9);
  robeLight.position.set(robeX + 0.9, 1.4, 2.8);
  group.add(robeLight);
  const goldLight = new THREE.PointLight(goldHex, 18, 10, 1.9);
  goldLight.position.set(robeX - 0.9, 3.1, 1.8);
  group.add(goldLight);
  const crestLight = new THREE.PointLight(accentHex, 58, 16, 1.8);
  crestLight.position.set(animalBase[0] + 0.7, animalBase[1] + 2.2, animalBase[2] + 2.3);
  group.add(crestLight);
  const crestWarm = new THREE.PointLight(0xffd9a0, 24, 12, 1.9);
  crestWarm.position.set(animalBase[0] - 0.6, animalBase[1] + 1.2, animalBase[2] + 2.0);
  group.add(crestWarm);

  // Treffer-Glühen für das Heinzelmännchen
  let hitPulse = 0;
  const hitGlow = glowSprite(0xffd88a, 1.6, 0);
  hitGlow.position.set(0.3, 1.16, 1.0);
  animal.add(hitGlow);

  const cameraAt = (t, narrow = false) => {
    let pos;
    let look;
    if (narrow) {
      const posKeys = [
        [0, [-0.85, 0.5, 11.6]],
        [3.2, [-0.15, 1.5, 18.0]],
        [6.5, [0.92, 2.25, 26.8]],
      ];
      const lookKeys = [
        [0, [-1.25, 0.5, 0]],
        [3.2, [-0.55, 1.7, 0]],
        [6.5, [0.7, 2.55, 0]],
      ];
      pos = easeVectorKeys(posKeys, t);
      look = easeVectorKeys(lookKeys, t);
    } else {
      const posKeys = [
        [0, [-1.1, 0.55, 9.7]],
        [3.2, [-0.2, 1.4, 12.5]],
        [6.5, [0.95, 2.25, 15.9]],
      ];
      const lookKeys = [
        [0, [-1.25, 0.5, 0]],
        [3.2, [-0.6, 1.4, 0]],
        [6.5, [0.55, 2.55, 0]],
      ];
      pos = easeVectorKeys(posKeys, t);
      look = easeVectorKeys(lookKeys, t);
    }
    if (t > 6.5) {
      const k = t - 6.5;
      pos[0] += Math.sin(k * 0.11) * 0.3;
      pos[1] += Math.sin(k * 0.17) * 0.09;
      look[0] += Math.sin(k * 0.09 + 0.5) * 0.14;
      look[1] += Math.sin(k * 0.13) * 0.05;
    }
    return { pos, look };
  };

  const tick = (ctx) => {
    const { time, t, dt } = ctx;
    const mix = smoothstep(0.65, 3.3, t);
    const reveal = smoothstep(0.02, 1.25, t);
    robes.uniforms.uTime.value = time;
    robes.uniforms.uColorMix.value = mix;
    robes.uniforms.uFlash.value = Math.sin(clamp((t - 2.9) / 1.1, 0, 1) * Math.PI) * 0.9;
    robes.stage.position.y = 3.25 - 0.28 * (1 - reveal) + Math.sin(time * 0.85) * 0.045;
    const scale = 0.93 + 0.07 * reveal;
    robes.stage.scale.setScalar(scale);
    robes.stage.rotation.y = Math.sin(time * 0.34) * 0.035;
    robes.halo.rotation.z = time * 0.12;
    robes.halo.material.opacity = 0.15 + 0.3 * mix;

    ambientMotes.userData.tick(time);
    goldMotes.userData.tick(time);
    rising.tick(time, smoothstep(0.45, 2.4, t));
    stars.rotation.y = time * 0.004;
    haloRing.rotation.z = -0.95 + Math.sin(time * 0.22) * 0.08;

    // Wappentier
    if (house.id === 'sturm') {
      animal.userData.tick(time, 1.25);
      animal.position.set(animalBase[0] + Math.sin(time * 0.28) * 0.16, animalBase[1] + Math.sin(time * 0.55) * 0.16, animalBase[2]);
    } else if (house.id === 'wildnis') {
      animal.userData.tick(time);
      animal.position.y = animalBase[1] + Math.sin(time * 0.62) * 0.045;
    } else if (house.id === 'tiefe') {
      animal.userData.tick(time);
      animal.position.y = animalBase[1] + Math.sin(time * 0.55) * 0.05;
    } else if (house.id === 'geist') {
      animal.userData.tick(time);
      animal.position.set(animalBase[0] + Math.sin(time * 0.42) * 0.2, animalBase[1] + Math.sin(time * 0.7) * 0.18, animalBase[2] + Math.cos(time * 0.42) * 0.1);
    } else {
      hitPulse = Math.max(0, hitPulse - dt * 5.2);
      animal.userData.tick(time, () => {
        hitPulse = 1;
      }, 0);
      animal.position.y = animalBase[1] + Math.sin(time * 0.6) * 0.035;
      hitGlow.material.opacity = hitPulse * 0.9;
      hitGlow.scale.setScalar(1.3 + (1 - hitPulse) * 1.4);
    }

    robeLight.intensity = 8 + mix * 76 + Math.sin(time * 1.4) * 4 * mix;
    goldLight.intensity = 16 + mix * 26 + Math.sin(time * 1.1 + 0.6) * 3;
    crestLight.intensity = 46 + Math.sin(time * 0.9) * 7 + hitPulse * 26 + mix * 16;
    crestWarm.intensity = 20 + Math.sin(time * 1.3 + 0.5) * 4;
    goldMotes.material.opacity = 0.55 + 0.25 * mix;
  };

  return {
    kind: 'finale',
    house,
    group,
    bg: new THREE.Color(deepHex).multiplyScalar(0.52).getHex(),
    fog: [new THREE.Color(deepHex).multiplyScalar(0.6).getHex(), 0.0125],
    exposure: 1.1,
    shots: [],
    cameraAt,
    tick,
  };
}

function easeVectorKeys(keys, t) {
  if (t <= keys[0][0]) return [...keys[0][1]];
  for (let i = 0; i < keys.length - 1; i += 1) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      return lerp3(v0, v1, easeInOutSine(clamp((t - t0) / (t1 - t0), 0, 1)));
    }
  }
  return [...keys[keys.length - 1][1]];
}
