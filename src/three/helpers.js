import * as THREE from 'three';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t) => t * t * t;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.74, metalness: 0.06, ...options });
}

export function glowMaterial(color, intensity = 1.6, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.42,
    metalness: 0.05,
    ...options,
  });
}

export function basicMaterial(color, options = {}) {
  return new THREE.MeshBasicMaterial({ color, ...options });
}

export function makeCanvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

let _glowTexture;
export function glowTexture() {
  if (!_glowTexture) {
    _glowTexture = makeCanvasTexture(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.22, 'rgba(255,255,255,.72)');
      g.addColorStop(0.55, 'rgba(255,255,255,.2)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }
  return _glowTexture;
}

let _dotTexture;
export function dotTexture() {
  if (!_dotTexture) {
    _dotTexture = makeCanvasTexture(64, 64, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.4, 'rgba(255,255,255,.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }
  return _dotTexture;
}

let _starTexture;
export function starTexture() {
  if (!_starTexture) {
    _starTexture = makeCanvasTexture(96, 96, (ctx, w, h) => {
      ctx.translate(w / 2, h / 2);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.48);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.25, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, 0);
      ctx.lineTo(w * 0.42, 0);
      ctx.moveTo(0, -w * 0.42);
      ctx.lineTo(0, w * 0.42);
      ctx.stroke();
    });
  }
  return _starTexture;
}

export function glowSprite(color = 0xffdf9e, size = 2, opacity = 0.8) {
  const mat = new THREE.SpriteMaterial({
    map: glowTexture(),
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

export function addGlow(parent, color, size, x, y, z, opacity = 0.75) {
  const sprite = glowSprite(color, size, opacity);
  sprite.position.set(x, y, z);
  parent.add(sprite);
  return sprite;
}

export function box(parent, size, position, mat, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat);
  mesh.position.set(position[0], position[1], position[2]);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  parent.add(mesh);
  return mesh;
}

export function cylinder(parent, radii, height, position, mat, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radii[0], radii[1], height, options.segments ?? 16, 1, options.open ?? false),
    mat,
  );
  mesh.position.set(position[0], position[1], position[2]);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  parent.add(mesh);
  return mesh;
}

export function sphere(parent, radius, position, mat, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, options.widthSegments ?? 20, options.heightSegments ?? 14),
    mat,
  );
  mesh.position.set(position[0], position[1], position[2]);
  if (options.scale) mesh.scale.set(...options.scale);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  parent.add(mesh);
  return mesh;
}

export function cone(parent, radius, height, position, mat, options = {}) {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, options.segments ?? 14), mat);
  mesh.position.set(position[0], position[1], position[2]);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  if (options.scale) mesh.scale.set(...options.scale);
  parent.add(mesh);
  return mesh;
}

export function torus(parent, radius, tube, position, mat, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, options.radialSegments ?? 8, options.tubularSegments ?? 40, options.arc ?? Math.PI * 2),
    mat,
  );
  mesh.position.set(position[0], position[1], position[2]);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  parent.add(mesh);
  return mesh;
}

export function capsule(parent, radius, length, position, mat, options = {}) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 5, 12), mat);
  mesh.position.set(position[0], position[1], position[2]);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  if (options.scale) mesh.scale.set(...options.scale);
  parent.add(mesh);
  return mesh;
}

export function tube(parent, points, radius, mat, options = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, options.segments ?? 48, radius, options.radialSegments ?? 6, options.closed ?? false),
    mat,
  );
  parent.add(mesh);
  return mesh;
}

export function tubeBetween(parent, a, b, radius, mat, options = {}) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const mid = start.clone().add(end).multiplyScalar(0.5);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(options.radiusTop ?? radius, options.radiusBottom ?? radius, start.distanceTo(end), options.segments ?? 8),
    mat,
  );
  mesh.position.copy(mid);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
  parent.add(mesh);
  return mesh;
}

export function extrudeShape(points, depth, mat, options = {}) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], index) => {
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 8,
  });
  geo.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geo, mat);
}

export function createMotes(options = {}) {
  const {
    count = 80,
    min = [-5, 0, -4],
    max = [5, 6, 2],
    color = 0xffdf9e,
    size = 0.16,
    opacity = 0.8,
    seed = 1,
    speed = 0.35,
    amplitude = 0.35,
    texture = 'star',
    blending = THREE.AdditiveBlending,
  } = options;
  const rand = mulberry32(seed);
  const base = new Float32Array(count * 3);
  const phases = new Float32Array(count * 3);
  const amps = new Float32Array(count * 3);
  const freqs = new Float32Array(count * 3);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    for (let a = 0; a < 3; a += 1) {
      base[i * 3 + a] = lerp(min[a], max[a], rand());
      phases[i * 3 + a] = rand() * Math.PI * 2;
      amps[i * 3 + a] = amplitude * (0.35 + rand() * 0.95);
      freqs[i * 3 + a] = speed * (0.5 + rand() * 1.3);
      positions[i * 3 + a] = base[i * 3 + a];
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    map: texture === 'star' ? starTexture() : dotTexture(),
    color,
    size,
    transparent: true,
    opacity,
    blending,
    depthWrite: false,
    sizeAttenuation: true,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.userData.tick = (time) => {
    const pos = geo.attributes.position.array;
    for (let i = 0; i < count; i += 1) {
      for (let a = 0; a < 3; a += 1) {
        const k = i * 3 + a;
        pos[k] = base[k] + Math.sin(time * freqs[k] + phases[k]) * amps[k];
      }
    }
    geo.attributes.position.needsUpdate = true;
  };
  return points;
}

export function createStars(options = {}) {
  const {
    count = 320,
    radius = 42,
    minRadius = 24,
    color = 0xeaf2ff,
    size = 0.55,
    opacity = 0.9,
    seed = 4,
    yMin = 2,
    yMax = 34,
    flatten = 0.45,
  } = options;
  const rand = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const baseColor = new THREE.Color(color);
  for (let i = 0; i < count; i += 1) {
    const theta = rand() * Math.PI * 2;
    const r = lerp(minRadius, radius, Math.pow(rand(), 0.6));
    const y = lerp(yMin, yMax, Math.pow(rand(), 0.8));
    positions[i * 3] = Math.cos(theta) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * r * flatten;
    const tint = 0.65 + rand() * 0.35;
    colors[i * 3] = baseColor.r * tint;
    colors[i * 3 + 1] = baseColor.g * (tint * (0.9 + rand() * 0.1));
    colors[i * 3 + 2] = baseColor.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    map: starTexture(),
    size,
    transparent: true,
    opacity,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}

export function ribbonGeometry(points, width, segments = 64) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize().multiplyScalar(width * 0.5);
    positions.push(p.x + side.x, p.y, p.z + side.z, p.x - side.x, p.y, p.z - side.z);
    uvs.push(t * 3.5, 0, t * 3.5, 1);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function easeShotValue(keys, t) {
  // keys: [[time, value], ...] mit aufsteigender Zeit; weich interpoliert.
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i += 1) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const u = smoothstep(t0, t1, t);
      return Array.isArray(v0) ? lerp3(v0, v1, u) : lerp(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
}

export function setOpacity(object, opacity) {
  object.traverse((child) => {
    if (!child.material) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    mats.forEach((mat) => {
      if ('opacity' in mat) {
        if (mat.userData.baseOpacity === undefined) mat.userData.baseOpacity = mat.opacity;
        mat.transparent = true;
        mat.opacity = mat.userData.baseOpacity * opacity;
      }
    });
  });
}
