import * as THREE from 'three';
import { buildIsland, buildStorm } from './scene-island-storm.js';
import { buildWilderness, buildDepth } from './scene-wildnis-tiefe.js';
import { buildMind, buildCrafts } from './scene-geist-zuenfte.js';
import { buildFinale } from './finale.js';
import { clamp, lerp3, easeInOutSine, easeInCubic, easeOutCubic, glowSprite, glowMaterial, basicMaterial, extrudeShape } from './helpers.js';

const BUILDERS = {
  island: buildIsland,
  storm: buildStorm,
  wilderness: buildWilderness,
  depth: buildDepth,
  mind: buildMind,
  crafts: buildCrafts,
};

export class SceneEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.options = options;
    this.low = window.innerWidth < 900 || window.matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.hasWebGL = false;
    this.renderer = null;
    this.cache = new Map();
    this.active = null;
    this.transition = null;
    this.composition = { mode: 'left-panel', mobileUp: 0.25 };
    this.pointerTarget = { x: 0, y: 0 };
    this.pointer = { x: 0, y: 0 };
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.sceneKinds = [];
    this.preloadTimers = [];
    this.onSceneChange = null;
    this.onThunder = options.onThunder ?? null;
    this.last = 0;
    this.globalTime = 0;
    this.boundFrame = this.frame.bind(this);

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      });
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.renderer.setClearColor(0x050b1c, 1);
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x050b1c);
      this.scene.fog = new THREE.FogExp2(0x071226, 0.0075);
      this.camera = new THREE.PerspectiveCamera(42, this.width / this.height, 0.1, 180);
      this.world = new THREE.Group();
      this.world.name = 'Welt';
      this.scene.add(this.world);
      this.buildTransitionFx();
      this.hasWebGL = true;
      this.resize();
      this.bindEvents();
      this.raf = requestAnimationFrame(this.boundFrame);
    } catch (error) {
      console.warn('WebGL ist nicht verfügbar. Die App läuft mit dem statischen Hintergrund weiter.', error);
      this.hasWebGL = false;
      document.body.classList.add('no-webgl');
      if (canvas) canvas.style.display = 'none';
    }
  }

  bindEvents() {
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', (event) => {
      this.pointerTarget.x = (event.clientX / this.width) * 2 - 1;
      this.pointerTarget.y = -((event.clientY / this.height) * 2 - 1);
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      this.pointerTarget.x = 0;
      this.pointerTarget.y = 0;
    });
    window.addEventListener('pointerup', (event) => {
      if (event.pointerType !== 'mouse') {
        this.pointerTarget.x = 0;
        this.pointerTarget.y = 0;
      }
    });
    window.addEventListener('pointercancel', () => {
      this.pointerTarget.x = 0;
      this.pointerTarget.y = 0;
    });
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.onMotionChange = (event) => {
        this.reducedMotion = event.matches;
      };
      if (mq.addEventListener) mq.addEventListener('change', this.onMotionChange);
    }
  }

  resize() {
    if (!this.renderer) return;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, this.low ? 1.5 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.applyViewOffset();
  }

  setComposition(mode = 'center', mobileUp = 0.25) {
    this.composition = { mode, mobileUp };
    this.applyViewOffset();
  }

  applyViewOffset() {
    if (!this.camera) return;
    const w = this.width;
    const h = this.height;
    if (w < 900) {
      this.camera.setViewOffset(w, h, 0, this.composition.mobileUp * h, w, h);
    } else {
      const fx = this.composition.mode === 'left-panel' ? -0.18 : this.composition.mode === 'right-panel' ? 0.18 : 0;
      this.camera.setViewOffset(w, h, fx * w, 0, w, h);
    }
    this.camera.updateProjectionMatrix();
  }

  buildTransitionFx() {
    const fx = new THREE.Group();
    fx.visible = false;
    this.scene.add(fx);
    this.fxGroup = fx;

    const bird = new THREE.Group();
    fx.add(bird);
    const goldMat = basicMaterial(0xffdf9e, { toneMapped: false });
    const goldDark = basicMaterial(0xd6a85a, { toneMapped: false });
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
    body.scale.set(1.7, 0.55, 0.6);
    bird.add(body);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 6), goldMat);
    head.rotation.z = -Math.PI / 2;
    head.position.set(0.62, 0.04, 0);
    bird.add(head);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), goldDark);
    tail.rotation.z = Math.PI / 2;
    tail.position.set(-0.66, 0.06, 0);
    tail.scale.z = 0.35;
    bird.add(tail);
    // Flügel eines Origami-Vogels: einer nach oben, einer nach unten geklappt
    const wingShape = [
      [0.0, 0.0],
      [0.34, 0.28],
      [0.95, 0.62],
      [1.48, 1.12],
      [0.82, 0.95],
      [0.5, 0.66],
      [0.34, 0.96],
      [0.06, 0.5],
      [-0.08, 0.24],
    ];
    const wings = [];
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(0.06, side * 0.06, 0);
      pivot.scale.y = side;
      const wing = extrudeShape(wingShape, 0.035, side > 0 ? goldMat : basicMaterial(0xffefc4, { toneMapped: false }));
      pivot.add(wing);
      bird.add(pivot);
      wings.push({ pivot, side });
    }
    const aura = glowSprite(0xffd58a, 3.8, 0.85);
    bird.add(aura);
    const auraWide = glowSprite(0x8fb6ff, 6.5, 0.25);
    bird.add(auraWide);
    this.fxBird = bird;
    this.fxWings = wings;

    this.fxTrail = [];
    for (let i = 0; i < 9; i += 1) {
      const mote = glowSprite(i % 3 === 0 ? 0xffffff : i % 2 ? 0xffdf9e : 0xbfd1ff, 0.52 - i * 0.04, 0.75);
      fx.add(mote);
      this.fxTrail.push(mote);
    }
  }

  fxPath(p, side) {
    const dir = -side;
    return [
      dir * (-10.5 + 21 * p),
      1.7 + 2.5 * Math.sin(Math.PI * p) - 0.35 * p,
      3.25 + 0.35 * Math.cos(Math.PI * p),
    ];
  }

  updateFx(p, progressSide) {
    const side = progressSide;
    const bird = this.fxBird;
    bird.position.set(...this.fxPath(p, side));
    bird.rotation.set(0.1 * Math.sin(p * Math.PI * 2), (-side * Math.PI) / 2 + side * 0.22, -side * 0.2 + Math.sin(p * Math.PI) * side * 0.18);
    const flap = Math.sin(p * Math.PI * 14);
    this.fxWings.forEach(({ pivot, side }) => {
      pivot.scale.y = side * (0.86 + 0.22 * flap);
      pivot.rotation.x = side * (0.18 + 0.32 * flap);
      pivot.rotation.z = side * 0.08 * Math.cos(p * Math.PI * 14);
    });
    const envelope = Math.sin(Math.PI * clamp(p, 0, 1));
    bird.scale.setScalar(0.88 + envelope * 0.18);
    bird.children.forEach((child) => {
      if (child.isSprite) child.material.opacity = (child.scale.x > 4 ? 0.22 : 0.8) * (0.35 + 0.65 * envelope);
    });
    this.fxTrail.forEach((mote, index) => {
      const lag = 0.028 * (index + 1);
      const pj = clamp(p - lag, 0, 1);
      const [x, y, z] = this.fxPath(pj, side);
      mote.position.set(x + Math.sin(index * 1.7 + p * 16) * 0.1, y + Math.cos(index * 1.3 + p * 12) * 0.08, z + 0.05 * index);
      const baseSize = 0.52 - index * 0.04;
      mote.scale.setScalar(baseSize * (0.7 + 0.4 * envelope));
      mote.material.opacity = (0.8 - index * 0.07) * envelope;
    });
  }

  prepare(kind) {
    if (this.cache.has(kind)) return this.cache.get(kind);
    const builder = BUILDERS[kind];
    if (!builder) throw new Error(`Unbekannte Szene: ${kind}`);
    const def = builder({ low: this.low });
    def.group.visible = false;
    this.world.add(def.group);
    this.cache.set(kind, def);
    this.sceneKinds = [...this.cache.keys()];
    return def;
  }

  prepareFinale(house) {
    const key = `finale:${house.id}`;
    if (this.cache.has(key)) return this.cache.get(key);
    const def = buildFinale({ house, low: this.low });
    def.group.visible = false;
    def.houseId = house.id;
    this.world.add(def.group);
    this.cache.set(key, def);
    this.sceneKinds = [...this.cache.keys()];
    return def;
  }

  preloadRemaining() {
    const kinds = ['island', 'storm', 'wilderness', 'depth', 'mind', 'crafts'];
    let index = 0;
    const step = () => {
      const kind = kinds[index];
      index += 1;
      if (!kind) return;
      if (!this.cache.has(kind)) {
        try {
          this.prepare(kind);
        } catch (error) {
          console.warn(`Szene ${kind} konnte nicht vorbereitet werden.`, error);
        }
      }
      if (index < kinds.length) {
        const id = setTimeout(step, 420);
        this.preloadTimers.push(id);
      }
    };
    const id = setTimeout(step, 1100);
    this.preloadTimers.push(id);
  }

  activateDef(def, shotIndex = 0, finaleHouse = null) {
    if (this.active && this.active.def.group && this.active.def.group !== def.group) {
      this.active.def.group.visible = false;
    }
    def.group.visible = true;
    this.scene.background = new THREE.Color(def.bg);
    this.scene.fog = new THREE.FogExp2(def.fog[0], def.fog[1]);
    this.renderer.toneMappingExposure = def.exposure ?? 1.1;
    const shots = def.shots ?? [];
    const shot = shots.length ? shots[shotIndex % shots.length] : null;
    this.active = {
      def,
      kind: def.kind,
      shotIndex,
      shot,
      t: 0,
      isFinale: def.kind === 'finale',
      houseId: finaleHouse ?? def.houseId ?? null,
      justStarted: true,
    };
    if (this.onSceneChange) this.onSceneChange(def.kind, shotIndex, this.active.houseId);
  }

  show(kind, shotIndex = 0, { instant = true } = {}) {
    if (!this.renderer) {
      this.onSceneChange?.('fallback', shotIndex, null);
      return;
    }
    const def = this.prepare(kind);
    this.world.position.set(0, 0, 0);
    this.world.rotation.set(0, 0, 0);
    this.activateDef(def, shotIndex, null);
    if (instant) {
      this.active.t = 0;
    }
  }

  transitionTo(next, { onMidpoint = null, duration = 1900 } = {}) {
    return new Promise((resolve) => {
      if (!this.renderer) {
        onMidpoint?.();
        setTimeout(resolve, this.reducedMotion ? 60 : 420);
        return;
      }
      let def;
      if (next.finaleHouse) {
        def = this.prepareFinale(next.finaleHouse);
      } else {
        def = this.prepare(next.kind);
      }
      if (!this.active) {
        this.activateDef(def, next.shot ?? 0, next.finaleHouse?.id ?? null);
        onMidpoint?.();
        setTimeout(resolve, this.reducedMotion ? 80 : 500);
        return;
      }
      const dur = this.reducedMotion ? 360 : duration;
      this.transition = {
        start: performance.now(),
        duration: dur,
        nextDef: def,
        nextShot: next.shot ?? 0,
        finaleHouse: next.finaleHouse ?? null,
        onMidpoint,
        swapped: false,
        side: Math.random() > 0.5 ? 1 : -1,
        resolve,
      };
      this.fxGroup.visible = true;
    });
  }

  swapToNext() {
    const tr = this.transition;
    if (!tr) return;
    this.world.position.set(tr.side * 10, -0.35, 0);
    this.world.rotation.set(0, -tr.side * 0.07, 0);
    this.activateDef(tr.nextDef, tr.nextShot, tr.finaleHouse ? tr.nextDef.houseId : null);
    tr.swapped = true;
    const callback = tr.onMidpoint;
    tr.onMidpoint = null;
    if (callback) callback();
  }

  frame(now) {
    if (!this.hasWebGL) return;
    this.raf = requestAnimationFrame(this.boundFrame);
    if (!this.last) this.last = now;
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    this.globalTime += dt;
    const time = this.globalTime;

    let transitionP = 0;
    if (this.transition) {
      const tr = this.transition;
      transitionP = clamp((now - tr.start) / tr.duration, 0, 1);
      if (!tr.swapped && transitionP >= 0.5) {
        this.swapToNext();
      }
      if (transitionP >= 1) {
        this.world.position.set(0, 0, 0);
        this.world.rotation.set(0, 0, 0);
        this.fxGroup.visible = false;
        const done = tr.resolve;
        this.transition = null;
        transitionP = 0;
        if (done) done();
      }
    }

    const active = this.active;
    if (active) {
      if (!this.transition || this.transition.swapped) {
        active.t += dt;
        active.justStarted = false;
        if (active.def.tick) {
          active.def.tick({
            time,
            dt,
            t: active.t,
            low: this.low,
            onThunder: this.onThunder,
          });
        }
      }

      // Kamera
      let pos;
      let look;
      if (active.def.cameraAt) {
        const at = this.reducedMotion ? Math.max(6.6, active.t) : active.t;
        ({ pos, look } = active.def.cameraAt(at, this.width < 900));
      } else {
        const shot = active.shot;
        if (shot) {
          const u = this.reducedMotion ? 0.5 : clamp(active.t / shot.duration, 0, 1);
          const e = easeInOutSine(u);
          pos = lerp3(shot.from, shot.to, e);
          look = lerp3(shot.lookFrom, shot.lookTo, e);
          if (!this.reducedMotion) {
            pos[0] += Math.sin(time * 0.17) * 0.13;
            pos[1] += Math.sin(time * 0.23 + 0.8) * 0.065;
            look[0] += Math.sin(time * 0.11 + 0.4) * 0.055;
          }
        } else {
          pos = [0, 2, 10];
          look = [0, 2, 0];
        }
      }

      if (!this.reducedMotion) {
        const ease = 1 - Math.exp(-dt * 3.5);
        this.pointer.x += (this.pointerTarget.x - this.pointer.x) * ease;
        this.pointer.y += (this.pointerTarget.y - this.pointer.y) * ease;
        pos[0] += this.pointer.x * 0.24;
        pos[1] += this.pointer.y * 0.13;
        look[0] += this.pointer.x * 0.1;
        look[1] += this.pointer.y * 0.05;
      }

      // Kameraflug und Weltenwechsel während des Übergangs
      if (this.transition) {
        const tr = this.transition;
        if (!tr.swapped) {
          const out = easeInCubic(clamp(transitionP * 2, 0, 1));
          this.world.position.x = -tr.side * 9.5 * out;
          this.world.position.y = -0.6 * out;
          this.world.rotation.y = tr.side * 0.08 * out;
        } else {
          const enter = easeOutCubic(clamp((transitionP - 0.5) * 2, 0, 1));
          this.world.position.x = tr.side * 9.5 * (1 - enter);
          this.world.position.y = -0.5 * (1 - enter);
          this.world.rotation.y = -tr.side * 0.07 * (1 - enter);
        }
        if (!this.reducedMotion) {
          const flight = Math.sin(Math.PI * transitionP);
          pos[2] += flight * 1.45;
          pos[0] += -tr.side * flight * 0.85;
          pos[1] += flight * 0.22;
        }
        this.updateFx(transitionP, tr.side);
      }

      this.camera.position.set(pos[0], pos[1], pos[2]);
      this.camera.lookAt(look[0], look[1], look[2]);
    }

    this.renderer.render(this.scene, this.camera);
  }

  getDebug() {
    return {
      hasWebGL: this.hasWebGL,
      low: this.low,
      reducedMotion: this.reducedMotion,
      activeKind: this.active?.kind ?? null,
      activeShot: this.active?.shotIndex ?? 0,
      activeHouse: this.active?.houseId ?? null,
      sceneTime: this.active?.t ?? 0,
      loaded: [...this.cache.keys()],
      inTransition: Boolean(this.transition),
    };
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.preloadTimers.forEach((id) => clearTimeout(id));
    window.removeEventListener('resize', this.onResize);
    if (this.renderer) this.renderer.dispose();
  }
}
