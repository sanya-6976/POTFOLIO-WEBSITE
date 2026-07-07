import * as THREE from 'three';
import { COLOR_THEME } from './theme.js';

// ── ANTI-GRAVITY AMBIENT CUBE FIELD ──────────────────────────────────────────
// Thousands of small emissive cubes floating through deep space.
// Single InstancedMesh draw call — GPU efficient.
// Features: idle drift, scroll trail, mouse physics (repel/attract/orbit),
//           layered parallax depth, per-cube color palette.

const isMobile =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
  window.innerWidth < 768;

function getPlatformCount() {
  return 250;
}

// ── EMISSIVE COLOR PALETTE ───────────────────────────────────────────────────
// Raw HDR values matching the centralized theme configuration
const PALETTE_RAW = [
  COLOR_THEME.hdr.primary,    // index 0: Neon Orange (dominant)
  COLOR_THEME.hdr.secondary,  // index 1: Neon Purple (ambient/rim)
  COLOR_THEME.hdr.accent,     // index 2: Electric Blue (special/portal)
];

// Layer configs: [rMin, rMax, cubeSize, paletteIndices[]]
const LAYERS = [
  { rMin: 3,  rMax: 9,  size: 0.055, pal: [0, 1, 2], split: 0.20 }, // foreground — large, bright
  { rMin: 9,  rMax: 18, size: 0.036, pal: [0, 1, 2], split: 0.45 }, // midground
  { rMin: 18, rMax: 32, size: 0.018, pal: [0, 1],    split: 0.35 }, // background (mostly orange/purple to keep blue rare)
];

const _dummy = new THREE.Object3D();

export class AmbientCubeField {
  constructor() {
    this.count   = getPlatformCount();
    this._group  = new THREE.Group();
    /** Expose as `.mesh` so main.js can scene.add(field.mesh) */
    this.mesh    = this._group;

    // Physics state — flat typed arrays for speed
    this.ox  = new Float32Array(this.count); // origin x
    this.oy  = new Float32Array(this.count); // origin y
    this.oz  = new Float32Array(this.count); // origin z
    this.px  = new Float32Array(this.count); // current x
    this.py  = new Float32Array(this.count); // current y
    this.pz  = new Float32Array(this.count); // current z
    this.vx  = new Float32Array(this.count); // velocity x
    this.vy  = new Float32Array(this.count); // velocity y
    this.vz  = new Float32Array(this.count); // velocity z
    this.ph  = new Float32Array(this.count); // phase offset
    this.sp  = new Float32Array(this.count); // drift speed
    this.sc  = new Float32Array(this.count); // base scale
    this.lay = new Uint8Array(this.count);   // layer id 0/1/2

    // Per-cube colour (RGB, raw HDR)
    this.cr = new Float32Array(this.count);
    this.cg = new Float32Array(this.count);
    this.cb = new Float32Array(this.count);

    // Mouse world position (z=0 plane)
    this.mx = 99999;
    this.my = 99999;
    this._prevMx = 99999;
    this._prevMy = 99999;
    this._mvx = 0; // mouse velocity x
    this._mvy = 0; // mouse velocity y

    // Interaction radii
    this.REPEL_R   = 3.5;
    this.ATTRACT_R = 7.5;
    this.REPEL_F   = 22.0;
    this.ATTRACT_F = 4.0;
    this.ORBIT_F   = 3.2;
    this.RETURN_F  = 5.5;
    this.DAMP      = 0.86;

    // GSAP-compatible opacity shim
    // MeshBasicMaterial doesn't support opacity in AdditiveBlending meaningfully,
    // so we scale the emissiveIntensity via instanceColor brightness instead.
    this._opacityScale = 0;
    const self = this;
    this.material = {
      get opacity() { return self._opacityScale; },
      set opacity(v) {
        self._opacityScale = Math.max(0, Math.min(1, v));
        // Fade in: scale all colors by opacityScale
        self._applyOpacity(self._opacityScale);
      }
    };

    // Hover target coordinates for magnetic swarming
    this.hx = 0;
    this.hy = 0;
    this.hz = 0;
    this.hasHoverTarget = false;
    this.isPortalHovered = false;
    this.isTimeSuspended = false;
    this.portalHoverProgress = 0.0;
    this.currentCubeState = 'INTEGRATED';
    this.stateTimer = 0.0;

    this._build();
    this._init();
  }

  // ── GEOMETRY / MATERIAL BUILD ────────────────────────────────────────────────
  _build() {
    const geo = new THREE.BoxGeometry(1, 1, 1);

    // MeshBasicMaterial with AdditiveBlending: colour IS the emitted light
    this._mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1, 1, 1),
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    this._mesh = new THREE.InstancedMesh(geo, this._mat, this.count);
    this._mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._mesh.frustumCulled = false;

    // Instance colour buffer (holds per-cube HDR rgb * opacityScale)
    this._colBuf = new THREE.InstancedBufferAttribute(new Float32Array(this.count * 3), 3);
    this._colBuf.setUsage(THREE.DynamicDrawUsage);
    this._mesh.instanceColor = this._colBuf;

    this._group.add(this._mesh);
  }

  // ── PLACE CUBES IN SPHERICAL SHELLS ─────────────────────────────────────────
  _init() {
    let idx = 0;
    for (let li = 0; li < LAYERS.length; li++) {
      const layer = LAYERS[li];
      const layerCount = Math.floor(this.count * layer.split);

      for (let i = 0; i < layerCount && idx < this.count; i++, idx++) {
        // Uniform spherical shell distribution
        const theta = Math.random() * Math.PI * 2;
        const phi   = Math.acos(2 * Math.random() - 1);
        const r     = layer.rMin + Math.random() * (layer.rMax - layer.rMin);

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);

        this.ox[idx] = x; this.oy[idx] = y; this.oz[idx] = z;
        this.px[idx] = x; this.py[idx] = y; this.pz[idx] = z;

        this.ph[idx]  = Math.random() * Math.PI * 2;
        this.sp[idx]  = 0.10 + Math.random() * 0.30;
        this.lay[idx] = li;
        this.sc[idx]  = layer.size * (0.55 + Math.random() * 0.90);

        // Pick random colour from layer palette
        const palIdx = layer.pal[Math.floor(Math.random() * layer.pal.length)];
        const [pr, pg, pb] = PALETTE_RAW[palIdx];
        this.cr[idx] = pr; this.cg[idx] = pg; this.cb[idx] = pb;

        // Write colour and matrix (invisible until opacity fades in)
        this._setColor(idx, 0, 0, 0);
        _dummy.position.set(x, y, z);
        _dummy.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
        _dummy.scale.setScalar(this.sc[idx]);
        _dummy.updateMatrix();
        this._mesh.setMatrixAt(idx, _dummy.matrix);
      }
    }
    // Fill any remaining slots with zero-scale dummies
    for (let i = idx; i < this.count; i++) {
      _dummy.position.set(0, 0, 0);
      _dummy.scale.setScalar(0);
      _dummy.updateMatrix();
      this._mesh.setMatrixAt(i, _dummy.matrix);
    }
    this._mesh.instanceMatrix.needsUpdate = true;
    this._colBuf.needsUpdate = true;
  }

  _setColor(i, r, g, b) {
    this._colBuf.array[i * 3]     = r;
    this._colBuf.array[i * 3 + 1] = g;
    this._colBuf.array[i * 3 + 2] = b;
  }

  _applyOpacity(scale) {
    for (let i = 0; i < this.count; i++) {
      this._setColor(i, this.cr[i] * scale, this.cg[i] * scale, this.cb[i] * scale);
    }
    this._colBuf.needsUpdate = true;
  }

  // ── PUBLIC: Set cursor world position ────────────────────────────────────────
  setMouseWorld(wx, wy) {
    this._mvx = wx - this._prevMx;
    this._mvy = wy - this._prevMy;
    this._prevMx = this.mx;
    this._prevMy = this.my;
    this.mx = wx;
    this.my = wy;
  }

  // ── PUBLIC: Set face hover target for swarming ──────────────────────────────
  setHoverTarget(wx, wy, wz) {
    this.hx = wx;
    this.hy = wy;
    this.hz = wz;
    this.hasHoverTarget = true;
  }

  clearHoverTarget() {
    this.hasHoverTarget = false;
  }

  // ── PUBLIC: applyInteractivity (called from main.js parallax) ────────────────
  applyInteractivity(velX, velY) {
    this._group.rotation.y += velX * 0.005;
    this._group.rotation.x += velY * 0.005;
  }

  // ── MAIN UPDATE ──────────────────────────────────────────────────────────────
  update(time, scrollSpeed = 0, scrollVelocity = 0, inPostDetonation = false, clampedProgress = 0.0) {
    // Slow down background particles during About and Contact phases (clampedProgress >= 0.60) for a calm atmosphere
    if (inPostDetonation && clampedProgress >= 0.50) {
      let p = 0.0;
      if (clampedProgress < 0.666) {
        p = (clampedProgress - 0.50) * 6.0; // scales 0.0 to 1.0
      } else {
        p = 1.0; // keep it fully slowed down
      }
      this._driftScale = THREE.MathUtils.lerp(1.0, 0.45, Math.min(1.0, p * 3.0));
    } else {
      this._driftScale = 1.0;
    }

    const opa = this._opacityScale;
    if (opa < 0.001) return; // Don't simulate while invisible

    if (this.isTimeSuspended) {
      // Particles freeze in place: do not calculate physics updates.
      // Render them statically in their current locations.
      for (let i = 0; i < this.count; i++) {
        const finalScale = this.sc[i] * (0.80 + Math.sin(time * this.sp[i] * 1.3 + this.ph[i]) * 0.22);
        _dummy.position.set(this.px[i], this.py[i], this.pz[i]);
        _dummy.rotation.x = this.ph[i];
        _dummy.rotation.y = this.ph[i] * 1.2;
        _dummy.rotation.z = this.ph[i] * 0.8;
        _dummy.scale.setScalar(finalScale);
        _dummy.updateMatrix();
        this._mesh.setMatrixAt(i, _dummy.matrix);

        const colorBoost = this._colorBoost !== undefined ? this._colorBoost : 1.0;
        this._setColor(i,
          Math.min(this.cr[i] * opa * colorBoost, 4.0),
          Math.min(this.cg[i] * opa * colorBoost, 4.0),
          Math.min(this.cb[i] * opa * colorBoost, 4.0)
        );
      }
      this._mesh.instanceMatrix.needsUpdate = true;
      this._colBuf.needsUpdate = true;
      return;
    }

    const dt = 0.016;
    const scrollDrift = scrollVelocity * 0.12;

    // Smooth portal hover progress animation
    this.portalHoverProgress = THREE.MathUtils.lerp(
      this.portalHoverProgress,
      this.isPortalHovered ? 1.0 : 0.0,
      0.1
    );

    // Scroll-reactive parallax: rotate group slightly when scrolling fast
    this._group.rotation.y += scrollSpeed * 0.0008;
    this._group.rotation.x += scrollVelocity * 0.0004;

    for (let i = 0; i < this.count; i++) {
      const ph = this.ph[i];
      const sp = this.sp[i];
      const layerDamp = 1.0 - this.lay[i] * 0.18; // background moves less

      // ── IDLE DRIFT (sinusoidal orbit, always alive) ──────────────────────────
      const driftScale = this._driftScale !== undefined ? this._driftScale : 1.0;
      const driftAmp = 0.28 * layerDamp * driftScale;
      const ox = this.ox[i] + Math.sin(time * sp * 0.65 + ph) * driftAmp
                            + Math.cos(time * sp * 0.38 + ph * 1.4) * driftAmp * 0.6;
      const oy = this.oy[i] + Math.cos(time * sp * 0.55 + ph * 0.9) * driftAmp
                            - scrollDrift * sp * 1.8;
      const oz = this.oz[i] + Math.sin(time * sp * 0.45 + ph * 1.7) * driftAmp * 0.7;

      // ── MOUSE PHYSICS ────────────────────────────────────────────────────────
      const dx = this.px[i] - this.mx;
      const dy = this.py[i] - this.my;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;

      let fx = 0, fy = 0, fz = 0;

      if (dist < this.ATTRACT_R) {
        if (dist < this.REPEL_R) {
          // ── REPEL ────────────────────────────────────────────────────────────
          const t = 1 - dist / this.REPEL_R;
          const f = this.REPEL_F * t * t / dist;
          fx = dx * f;
          fy = dy * f;
          fz = Math.sin(time * 4 + ph) * f * 0.4;
        } else {
          // ── ATTRACT + ORBIT ──────────────────────────────────────────────────
          const t = 1 - (dist - this.REPEL_R) / (this.ATTRACT_R - this.REPEL_R);
          const f = this.ATTRACT_F * t / dist;
          fx -= dx * f;
          fy -= dy * f;
          // Tangential swirl
          const of = this.ORBIT_F * t;
          fx += (-dy / dist) * of;
          fy += ( dx / dist) * of;
          // Mouse velocity injection (drag feeling)
          fx += this._mvx * t * 0.6;
          fy += this._mvy * t * 0.6;
        }
      }

      // ── SPRING RETURN TO DRIFTING ORIGIN ─────────────────────────────────────
      let targetX = ox;
      let targetY = oy;
      let targetZ = oz;

      if (this.hasHoverTarget) {
        const dxToTarget = this.ox[i] - this.hx;
        const dyToTarget = this.oy[i] - this.hy;
        const dzToTarget = this.oz[i] - this.hz;
        const distToTarget = Math.sqrt(dxToTarget * dxToTarget + dyToTarget * dyToTarget + dzToTarget * dzToTarget);
        if (distToTarget < 9.0) {
          // Magnetic cluster attraction to hovered target (either face or skills center)
          // Boost attraction slightly if it's the portal hover
          const attrFactor = this.isPortalHovered ? 0.35 : 0.18;
          targetX = this.hx + (dxToTarget * (0.36 - attrFactor)) + Math.sin(time * sp * 1.5 + ph) * 0.15;
          targetY = this.hy + (dyToTarget * (0.36 - attrFactor)) + Math.cos(time * sp * 1.5 + ph) * 0.15;
          targetZ = this.hz + (dzToTarget * (0.36 - attrFactor)) + Math.sin(time * sp * 1.8 + ph) * 0.15;
        }
      }

      let returnStrength = this.RETURN_F;
      if (this.currentCubeState === 'EXPLODING' || this.currentCubeState === 'VOXEL_CLOUD') {
        returnStrength *= 0.06; // allow them to float out without immediately returning
      }

      if (this.formationAttractionFactor > 0.01) {
        // Phase 5: Subconscious drift toward center during formation
        // We gently lerp the spring target toward 0,0,0
        targetX = THREE.MathUtils.lerp(targetX, 0, this.formationAttractionFactor * 0.25);
        targetY = THREE.MathUtils.lerp(targetY, 0, this.formationAttractionFactor * 0.25);
        targetZ = THREE.MathUtils.lerp(targetZ, 0, this.formationAttractionFactor * 0.25);
      }

      fx += (targetX - this.px[i]) * returnStrength;
      fy += (targetY - this.py[i]) * returnStrength;
      fz += (targetZ - this.pz[i]) * returnStrength;

      // ── LEVITATING SPIRAL FORCE ─────────────────────────────────────────────
      if (this.currentCubeState === 'LEVITATING') {
        const px = this.px[i];
        const pz = this.pz[i];
        const distY = Math.sqrt(px * px + pz * pz) || 0.001;
        const orbitSpeed = 4.8;
        const attractSpeed = 0.5;
        
        fx += (-pz / distY) * orbitSpeed - px * attractSpeed;
        fz += ( px / distY) * orbitSpeed - pz * attractSpeed;
      }

      // ── EXPLODING SHOCKWAVE FORCE ───────────────────────────────────────────
      if (this.currentCubeState === 'EXPLODING' && this.stateTimer < 0.8) {
        const px = this.px[i];
        const py = this.py[i];
        const pz = this.pz[i];
        const distCenter = Math.sqrt(px * px + py * py + pz * pz) || 0.001;
        const timeDecay = Math.max(0, 1.0 - this.stateTimer / 0.8);
        const pushForce = (48.0 * timeDecay) / (distCenter * 0.4 + 0.1);
        
        fx += (px / distCenter) * pushForce;
        fy += (py / distCenter) * pushForce;
        fz += (pz / distCenter) * pushForce;
      }

      // ── INTEGRATE ────────────────────────────────────────────────────────────
      this.vx[i] = (this.vx[i] + fx * dt) * this.DAMP;
      this.vy[i] = (this.vy[i] + fy * dt) * this.DAMP;
      this.vz[i] = (this.vz[i] + fz * dt) * this.DAMP;

      // Velocity clamp
      const velClamp = this._driftScale !== undefined ? (7.0 + (this._driftScale - 1.0) * 5.0) : 7.0;
      const vmag = Math.sqrt(this.vx[i] ** 2 + this.vy[i] ** 2 + this.vz[i] ** 2);
      if (vmag > velClamp) {
        const inv = velClamp / vmag;
        this.vx[i] *= inv; this.vy[i] *= inv; this.vz[i] *= inv;
      }

      this.px[i] += this.vx[i];
      this.py[i] += this.vy[i];
      this.pz[i] += this.vz[i];

      // ── PORTAL HOVER RIPPLE WAVE EFFECT ──────────────────────────────────────
      let distToPortal = 1.0;
      if (this.portalHoverProgress > 0.01 && this.hasHoverTarget) {
        const dxP = this.px[i] - this.hx;
        const dyP = this.py[i] - this.hy;
        const dzP = this.pz[i] - this.hz;
        distToPortal = Math.sqrt(dxP * dxP + dyP * dyP + dzP * dzP) || 0.001;

        const rippleWave = Math.sin(distToPortal * 4.5 - time * 14.0) * 0.22 * this.portalHoverProgress;
        this.px[i] += (dxP / distToPortal) * rippleWave;
        this.py[i] += (dyP / distToPortal) * rippleWave;
        this.pz[i] += (dzP / distToPortal) * rippleWave;
      }

      // ── SCALE: breathe + excitement ──────────────────────────────────────────
      const breathe = 0.80 + Math.sin(time * sp * 1.3 + ph) * 0.22;
      let excite = 1.0;
      if (dist < this.REPEL_R) {
        excite = 1.8 + (1 - dist / this.REPEL_R) * 1.2; // burst scale on repel
      } else if (dist < this.ATTRACT_R) {
        excite = 1.0 + (1 - (dist - this.REPEL_R) / (this.ATTRACT_R - this.REPEL_R)) * 0.6;
      }
      const finalScale = this.sc[i] * breathe * excite;

      // ── ROTATION: individual slow tumble ─────────────────────────────────────
      _dummy.position.set(this.px[i], this.py[i], this.pz[i]);
      _dummy.rotation.x = time * sp * 0.28 + ph;
      _dummy.rotation.y = time * sp * 0.35 + ph * 1.2;
      _dummy.rotation.z = time * sp * 0.20 + ph * 0.8;
      _dummy.scale.setScalar(finalScale);
      _dummy.updateMatrix();
      this._mesh.setMatrixAt(i, _dummy.matrix);

      // ── COLOUR: brighten near cursor ─────────────────────────────────────────
      const colorBoost = this._colorBoost !== undefined ? this._colorBoost : 1.0;
      let colScale = opa * colorBoost;
      if (dist < this.ATTRACT_R) {
        const boost = 1 - Math.min(dist / this.ATTRACT_R, 1);
        colScale = Math.min(opa * colorBoost + boost * 1.4, 3.0 * colorBoost); // HDR bloom boost
      }

      // Glow pulse ripple
      if (this.portalHoverProgress > 0.01 && this.hasHoverTarget) {
        const pulse = 1.0 + Math.sin(time * 16.0 - distToPortal * 2.5) * 0.55 * this.portalHoverProgress;
        colScale *= pulse;
      }

      let baseR = this.cr[i];
      let baseG = this.cg[i];
      let baseB = this.cb[i];

      // Achievements, Projects, About, Contact, and Finale atmospheric colors shift
      if (inPostDetonation) {
        if (clampedProgress >= 0.166 && clampedProgress < 0.333) {
          // Achievements (Soft Gold, Blue, Purple)
          const achProg = (clampedProgress - 0.166) * 6.0; // scales 0.0 to 1.0
          let blend = 0;
          if (achProg < 0.15) blend = achProg / 0.15;
          else if (achProg > 0.85) blend = (1.0 - achProg) / 0.15;
          else blend = 1.0;

          if (blend > 0.001) {
            let tr = 0.0, tg = 0.0, tb = 0.0;
            if (i % 14 === 0) { // Twinkling gold spark
              tr = 2.0 * 1.0; tg = 2.0 * 0.82; tb = 2.0 * 0.40; // HDR Soft Gold #FFD166
              const sparkPulse = 0.4 + 0.6 * Math.sin(time * 7.5 + i * 1.3);
              tr *= sparkPulse; tg *= sparkPulse; tb *= sparkPulse;
            } else if (i % 2 === 0) { // Electric blue
              tr = 0.0; tg = 1.8; tb = 2.0; // HDR Electric Blue #00E5FF
            } else { // Purple ambience
              tr = 1.09; tg = 0.72; tb = 1.93; // HDR Deep Purple #8B5CF6
            }
            baseR = THREE.MathUtils.lerp(baseR, tr, blend);
            baseG = THREE.MathUtils.lerp(baseG, tg, blend);
            baseB = THREE.MathUtils.lerp(baseB, tb, blend);
          }
        } else if (clampedProgress >= 0.333 && clampedProgress < 0.50) {
          // Projects (Blue energy trails, Purple ambience, Twinkling creation sparks)
          const projProg = (clampedProgress - 0.333) * 6.0; // scales 0.0 to 1.0
          let blend = 0;
          if (projProg < 0.15) blend = projProg / 0.15;
          else if (projProg > 0.85) blend = (1.0 - projProg) / 0.15;
          else blend = 1.0;

          if (blend > 0.001) {
            let tr = 0.0, tg = 0.0, tb = 0.0;
            if (i % 12 === 0) { // Twinkling white/blue creation spark
              tr = 2.0 * 0.8; tg = 2.0 * 0.96; tb = 2.0 * 1.0; // HDR White-Blue
              const sparkPulse = 0.35 + 0.65 * Math.sin(time * 9.2 + i * 1.7);
              tr *= sparkPulse; tg *= sparkPulse; tb *= sparkPulse;
            } else if (i % 3 === 0) { // Electric blue
              tr = 0.0; tg = 1.8; tb = 2.0; // HDR Electric Blue #00E5FF
            } else { // Purple ambience
              tr = 1.09; tg = 0.72; tb = 1.93; // HDR Deep Purple #8B5CF6
            }
            baseR = THREE.MathUtils.lerp(baseR, tr, blend);
            baseG = THREE.MathUtils.lerp(baseG, tg, blend);
            baseB = THREE.MathUtils.lerp(baseB, tb, blend);
          }
        } else if (clampedProgress >= 0.50 && clampedProgress < 0.666) {
          // About Me Creator Constellation (Calm Electric Blue, Purple, White memory sparks)
          const aboutProg = (clampedProgress - 0.50) * 6.0; // scales 0.0 to 1.0
          let blend = 0;
          if (aboutProg < 0.15) blend = aboutProg / 0.15;
          else if (aboutProg > 0.85) blend = (1.0 - aboutProg) / 0.15;
          else blend = 1.0;

          if (blend > 0.001) {
            let tr = 0.0, tg = 0.0, tb = 0.0;
            if (i % 16 === 0) { // Twinkling white/blue memory spark (calm)
              tr = 2.2 * 0.85; tg = 2.2 * 0.95; tb = 2.2 * 1.0; // HDR White-Blue
              const sparkPulse = 0.3 + 0.7 * Math.sin(time * 5.5 + i * 1.5);
              tr *= sparkPulse; tg *= sparkPulse; tb *= sparkPulse;
            } else if (i % 3 === 0) { // Electric blue
              tr = 0.0; tg = 1.8; tb = 2.0; // HDR Electric Blue #00E5FF
            } else { // Purple ambience
              tr = 1.09; tg = 0.72; tb = 1.93; // HDR Deep Purple #8B5CF6
            }
            baseR = THREE.MathUtils.lerp(baseR, tr, blend);
            baseG = THREE.MathUtils.lerp(baseG, tg, blend);
            baseB = THREE.MathUtils.lerp(baseB, tb, blend);
          }
        } else if (clampedProgress >= 0.666 && clampedProgress < 0.833) {
          // Contact Quantum Gateway (Converging Cyan, Purple, White/Cyan sparks)
          const contactProg = (clampedProgress - 0.666) * 6.0; // scales 0.0 to 1.0
          let blend = 0;
          if (contactProg < 0.15) blend = contactProg / 0.15;
          else if (contactProg > 0.85) blend = (1.0 - contactProg) / 0.15;
          else blend = 1.0;

          if (blend > 0.001) {
            let tr = 0.0, tg = 0.0, tb = 0.0;
            if (i % 14 === 0) { // Twinkling cyan/white connection spark
              tr = 2.4 * 0.45; tg = 2.4 * 0.95; tb = 2.4 * 1.0; // HDR Light Cyan
              const sparkPulse = 0.35 + 0.65 * Math.sin(time * 6.5 + i * 1.2);
              tr *= sparkPulse; tg *= sparkPulse; tb *= sparkPulse;
            } else if (i % 3 === 0) { // Electric blue/cyan
              tr = 0.0; tg = 1.8; tb = 2.0; // HDR Electric Blue #00E5FF
            } else { // Purple ambience
              tr = 1.09; tg = 0.72; tb = 1.93; // HDR Deep Purple #8B5CF6
            }
            baseR = THREE.MathUtils.lerp(baseR, tr, blend);
            baseG = THREE.MathUtils.lerp(baseG, tg, blend);
            baseB = THREE.MathUtils.lerp(baseB, tb, blend);
          }
        } else if (clampedProgress >= 0.833) {
          // Finale Heart Atmosphere (Shifting White, Cyan, Purple)
          const finaleProg = Math.min(1.0, (clampedProgress - 0.833) * 6.0); // scales 0.0 to 1.0
          let blend = 0;
          if (finaleProg < 0.15) blend = finaleProg / 0.15;
          else blend = 1.0; // remain in finale mode until end

          if (blend > 0.001) {
            let tr = 0.0, tg = 0.0, tb = 0.0;
            if (i % 10 === 0) { // Twinkling white warm spark
              tr = 2.6 * 1.0; tg = 2.6 * 1.0; tb = 2.6 * 1.0; // HDR White
              const sparkPulse = 0.4 + 0.6 * Math.sin(time * 8.0 + i * 1.4);
              tr *= sparkPulse; tg *= sparkPulse; tb *= sparkPulse;
            } else if (i % 2 === 0) { // Cyan spark
              tr = 0.0; tg = 1.9; tb = 2.1; // HDR Cyan #00E5FF
            } else { // Purple/Magenta atmosphere
              tr = 1.32; tg = 0.67; tb = 1.93; // HDR Purple/Magenta
            }
            baseR = THREE.MathUtils.lerp(baseR, tr, blend);
            baseG = THREE.MathUtils.lerp(baseG, tg, blend);
            baseB = THREE.MathUtils.lerp(baseB, tb, blend);
          }
        }
      }

      this._setColor(i,
        Math.min(baseR * colScale, 4.0),
        Math.min(baseG * colScale, 4.0),
        Math.min(baseB * colScale, 4.0)
      );
    }

    this._mesh.instanceMatrix.needsUpdate = true;
    this._colBuf.needsUpdate = true;
  }
}
