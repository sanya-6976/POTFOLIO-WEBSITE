import * as THREE from 'three';
import { FormationCompressionHelper } from './formationCompressionHelper.js';

export class ProjectFormationController {
  constructor() {
    this.state = 'IDLE'; // IDLE | PULSING | FORMING | ACTIVE | DISSOLVING
    this.formationProgress = 0.0;
    this.activationProgress = 0.0;
    this.dissolvingProgress = 0.0;
    this.pulseProgress = 0.0;
    this.lightbulbPoints = null;
    this.hoveredProjectIndex = 0; // Default to Anti-Gravity Portfolio
  }

  // ── LIGHTBULB SHAPE GENERATOR ──────────────────────────────────────────────
  getLightbulbPoints(isMobile = false) {
    if (this.lightbulbPoints) return this.lightbulbPoints;
    const scale = isMobile ? 0.7 : 1.0;
    const pts = [];

    // 1. Screw Base (y = -2.6 to -1.6)
    const baseStart = -2.6 * scale;
    const baseEnd = -1.6 * scale;
    const baseRadius = 0.60 * scale;
    const baseRingsCount = 4;
    const basePointsPerRing = 24;
    for (let r = 0; r < baseRingsCount; r++) {
      const t = r / (baseRingsCount - 1);
      const y = THREE.MathUtils.lerp(baseStart, baseEnd, t);
      for (let offset = -0.04 * scale; offset <= 0.04 * scale; offset += 0.04 * scale) {
        for (let i = 0; i < basePointsPerRing; i++) {
          const theta = (i / basePointsPerRing) * Math.PI * 2;
          const pt = new THREE.Vector3(Math.cos(theta) * baseRadius, y + offset, Math.sin(theta) * baseRadius);
          pt.groupName = 'BASE';
          pts.push(pt);
        }
      }
    }
    const contactPts = 12;
    for (let i = 0; i < contactPts; i++) {
      const theta = (i / contactPts) * Math.PI * 2;
      const pt = new THREE.Vector3(Math.cos(theta) * 0.30 * scale, baseStart - 0.08 * scale, Math.sin(theta) * 0.30 * scale);
      pt.groupName = 'BASE';
      pts.push(pt);
    }

    // 2. Stem & Glass Bulb (y = -1.6 to 2.2)
    const bulbStart = -1.6 * scale;
    const bulbEnd = 2.2 * scale;
    const bulbSteps = 24;
    const bulbPointsPerRing = 24;
    for (let h = 0; h < bulbSteps; h++) {
      const t = h / (bulbSteps - 1);
      const y = THREE.MathUtils.lerp(bulbStart, bulbEnd, t);
      const yNorm = y / scale;

      let r = 0;
      if (yNorm < -1.2) {
        r = 0.65 * scale;
      } else if (yNorm < -0.2) {
        // Phase 7: Clear separation between bulb and base (deeper taper)
        const tTaper = (yNorm - (-1.2)) / 1.0;
        const rSphereAtTrans = Math.sqrt(2.00 * 2.00 - 1.0); // Widen connection
        r = THREE.MathUtils.lerp(0.65, rSphereAtTrans, tTaper) * scale;
      } else {
        // Phase 7: Larger bulb silhouette
        const dy = yNorm - 0.8;
        r = Math.sqrt(Math.max(0.1, 2.00 * 2.00 - dy * dy)) * scale;
      }

      for (let i = 0; i < bulbPointsPerRing; i++) {
        const theta = (i / bulbPointsPerRing) * Math.PI * 2;
        const ptOuter = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
        ptOuter.groupName = 'BULB';
        pts.push(ptOuter);

        if (t > 0.12 && t < 0.95) {
          const rInner = r - 0.12 * scale;
          const ptInner = new THREE.Vector3(Math.cos(theta) * rInner, y, Math.sin(theta) * rInner);
          ptInner.groupName = 'BULB';
          pts.push(ptInner);
        }
      }
    }

    // 3. Filament (y = -1.2 to 0.75)
    // Phase 7: Stronger filament structure (wider wires and thicker base)
    const wireSteps = 24;
    for (let i = 0; i < wireSteps; i++) {
      const t = i / (wireSteps - 1);
      const y = THREE.MathUtils.lerp(-1.2 * scale, 0.40 * scale, t);
      // Left wire
      let pt = new THREE.Vector3(-0.35 * scale, y, 0);
      pt.groupName = 'FILAMENT';
      pts.push(pt);
      pt = new THREE.Vector3(-0.35 * scale, y, 0.05 * scale);
      pt.groupName = 'FILAMENT';
      pts.push(pt);
    }
    for (let i = 0; i < wireSteps; i++) {
      const t = i / (wireSteps - 1);
      const y = THREE.MathUtils.lerp(-1.2 * scale, 0.40 * scale, t);
      // Right wire
      let pt = new THREE.Vector3(0.35 * scale, y, 0);
      pt.groupName = 'FILAMENT';
      pts.push(pt);
      pt = new THREE.Vector3(0.35 * scale, y, 0.05 * scale);
      pt.groupName = 'FILAMENT';
      pts.push(pt);
    }
    const loopPoints = 40;
    for (let i = 0; i < loopPoints; i++) {
      const t = i / (loopPoints - 1);
      let x, y, z;
      if (t <= 0.33) {
        const nt = t / 0.33;
        x = THREE.MathUtils.lerp(-0.35, -0.18, nt);
        y = THREE.MathUtils.lerp(0.40, 0.75, nt);
        z = THREE.MathUtils.lerp(0.0, 0.12, nt);
      } else if (t <= 0.50) {
        const nt = (t - 0.33) / 0.17;
        x = THREE.MathUtils.lerp(-0.18, 0.0, nt);
        y = THREE.MathUtils.lerp(0.75, 0.55, nt);
        z = THREE.MathUtils.lerp(0.12, 0.0, nt);
      } else if (t <= 0.67) {
        const nt = (t - 0.50) / 0.17;
        x = THREE.MathUtils.lerp(0.0, 0.18, nt);
        y = THREE.MathUtils.lerp(0.55, 0.75, nt);
        z = THREE.MathUtils.lerp(0.0, -0.12, nt);
      } else {
        const nt = (t - 0.67) / 0.33;
        x = THREE.MathUtils.lerp(0.18, 0.35, nt);
        y = THREE.MathUtils.lerp(0.75, 0.40, nt);
        z = THREE.MathUtils.lerp(-0.12, 0.0, nt);
      }
      const pt = new THREE.Vector3(x * scale, y * scale, z * scale);
      pt.groupName = 'FILAMENT';
      pts.push(pt);
    }

    // 4. Project Core
    const coreCenter = new THREE.Vector3(0, 0.45 * scale, 0);
    const sphereRadius = 0.22 * scale;
    const step = 0.05 * scale;
    for (let x = -sphereRadius; x <= sphereRadius; x += step) {
      for (let y = -sphereRadius; y <= sphereRadius; y += step) {
        for (let z = -sphereRadius; z <= sphereRadius; z += step) {
          const dist = Math.sqrt(x * x + y * y + z * z);
          if (dist <= sphereRadius) {
            const pt = new THREE.Vector3(x, coreCenter.y + y, z);
            pt.groupName = 'CORE';
            pts.push(pt);
          }
        }
      }
    }

    this.lightbulbPoints = pts;
    return pts;
  }

  // ── MORPH TARGET RESOLVER ──────────────────────────────────────────────────
  getVoxelTarget(voxel, idx, time) {
    const pts = this.lightbulbPoints;
    if (!pts || pts.length === 0) return voxel.pos.clone();

    const ptIdx = idx % pts.length;
    const targetPt = pts[ptIdx];

    // Electrical Construction Phase 2: core first, filament second, shell last
    let waveDelay = 0.0;
    if (targetPt.groupName === 'CORE') waveDelay = 0.0;
    else if (targetPt.groupName === 'FILAMENT') waveDelay = 0.35;
    else if (targetPt.groupName === 'BULB' || targetPt.groupName === 'BASE') waveDelay = 0.70;
    const localProgress = THREE.MathUtils.clamp(
      (this.formationProgress - waveDelay) / (1.0 - waveDelay),
      0.0, 1.0
    );

    const eased = localProgress < 0.5
      ? 4.0 * localProgress * localProgress * localProgress
      : 1.0 - Math.pow(-2.0 * localProgress + 2.0, 3.0) / 2.0;

    return FormationCompressionHelper.getCompressedPosition(voxel.pos, targetPt, eased, localProgress);
  }

  // ── MAIN UPDATE ────────────────────────────────────────────────────────────
  update(voxels, scrollProgress, time, dt, hf = 0) {
    this.hoverGlowFactor = Math.max(this.hoverGlowFactor || 0, hf);
    const formStart  = 0.00;
    const formEnd    = 0.35;
    const showStart  = 0.35;
    const showEnd    = 0.75;
    const dissStart  = 0.75;
    const dissEnd    = 1.00;

    if (scrollProgress < formStart) {
      this.state = 'IDLE';
      this.formationProgress = 0.0;
      this.activationProgress = 0.0;
      this.dissolvingProgress = 0.0;
      this.pulseProgress = 0.0;
    } else if (scrollProgress < formEnd) {
      this.state = 'FORMING';
      this.formationProgress = THREE.MathUtils.clamp(
        (scrollProgress - formStart) / (formEnd - formStart), 0, 1
      );
      this.activationProgress = 0.0;
      this.dissolvingProgress = 0.0;
      this.pulseProgress = 1.0;
    } else if (scrollProgress < showEnd) {
      this.state = 'ACTIVE';
      this.formationProgress = 1.0;
      this.activationProgress = THREE.MathUtils.clamp(
        (scrollProgress - showStart) / (showEnd - showStart), 0, 1
      );
      this.dissolvingProgress = 0.0;
      this.pulseProgress = 1.0;
    } else {
      this.state = 'DISSOLVING';
      this.formationProgress = 1.0;
      this.activationProgress = 1.0;
      this.dissolvingProgress = THREE.MathUtils.clamp(
        (scrollProgress - dissStart) / (dissEnd - dissStart), 0, 1
      );
      this.pulseProgress = 1.0;
    }
  }

  getInnovationSignalIntensity(voxel, idx, time) {
    if (this.state !== 'PULSING') return 0.0;

    const width = 3.2;
    const sweepRange = 24.0;
    const sweepCenter = -12.0 + this.pulseProgress * sweepRange;

    const diff = Math.abs(voxel.pos.x - sweepCenter);
    if (diff < width) {
      const falloff = 1.0 - diff / width;
      const fade = 1.0 - this.pulseProgress;
      return falloff * fade;
    }
    return 0.0;
  }

  // ── COLORS ─────────────────────────────────────────────────────────────────
  getVoxelColor(idx, time, voxel) {
    const pts = this.lightbulbPoints;
    if (!pts || pts.length === 0) return new THREE.Color('#FFFFFF');

    const ptIdx = idx % pts.length;
    const pt = pts[ptIdx];

    const activeIdx = (this.hoveredProjectIndex !== undefined && this.hoveredProjectIndex !== null)
      ? this.hoveredProjectIndex
      : 0;

    // Base oscillation
    const baseOsc = 0.5 + 0.5 * Math.sin(time * 2.5 + idx * 0.08);

    // Purple chapter palette colors
    const primaryCol = new THREE.Color('#8B5CF6');   // #8B5CF6
    const secondaryCol = new THREE.Color('#B794FF'); // #B794FF
    const accentCol = new THREE.Color('#E9DDFF');    // #E9DDFF

    let col = new THREE.Color();
    let multiplier = 1.0;

    // 1. Group-specific base colors using strictly purple theme
    if (pt.groupName === 'CORE') {
      col.copy(accentCol).lerp(secondaryCol, 0.2);
      multiplier = 2.0 + baseOsc * 1.0;
      if (this.hoverGlowFactor > 0.01) {
        col.lerp(new THREE.Color('#FFFFFF'), this.hoverGlowFactor * 0.7);
        multiplier += this.hoverGlowFactor * 3.5;
      }
    } else if (pt.groupName === 'FILAMENT') {
      col.copy(secondaryCol).lerp(accentCol, 0.4);
      multiplier = 1.5 + baseOsc * 0.8;
    } else if (pt.groupName === 'BULB') {
      col.copy(primaryCol).lerp(secondaryCol, baseOsc * 0.5);
      multiplier = 0.8 + baseOsc * 0.4;
    } else {
      // BASE
      col.copy(primaryCol).multiplyScalar(0.4);
      multiplier = 0.6 + baseOsc * 0.3;
    }

    // Phase 7: Dynamic Recognition System (edge lighting when ACTIVE)
    if (this.state === 'ACTIVE') {
      if (pt.groupName === 'FILAMENT' || (pt.groupName === 'BULB' && pt.y > 1.5)) {
        col.lerp(new THREE.Color('#FFFFFF'), 0.3);
        multiplier *= 1.5;
      }
    }

    // 2. Project-Specific Reactions
    if (activeIdx === 0) {
      // Anti-Gravity: Strong breathing pulse affecting entire bulb
      const strongPulse = 1.4 + 0.9 * Math.sin(time * 6.0);
      multiplier *= strongPulse;
      if (strongPulse > 1.8) {
        col.lerp(accentCol, 0.3);
      }
    } else if (activeIdx === 1) {
      // ShellSage: Energy sweep climbing up the bulb
      const yNorm = (pt.y + 2.6) / 5.2; // approx -2.6 to 2.6 normalized
      const wave = Math.sin(yNorm * Math.PI * 3.0 - time * 8.0);
      const sweep = Math.max(0, wave);
      if (sweep > 0.1) {
        col.lerp(accentCol, sweep * 0.8);
        multiplier += sweep * 2.2;
      }
    } else if (activeIdx === 2) {
      // CampusHub: Core glow
      if (pt.groupName === 'CORE') {
        const coreGlow = 2.5 + 1.5 * Math.sin(time * 4.5);
        multiplier *= coreGlow;
        col.copy(accentCol);
      } else if (pt.groupName === 'FILAMENT') {
        multiplier *= 1.3;
      }
    } else {
      // Standard gentle behavior for other projects
      const gentlePulse = 1.0 + 0.25 * Math.sin(time * 3.0);
      multiplier *= gentlePulse;
    }

    return col.multiplyScalar(multiplier);
  }

  isActive() { return this.state === 'ACTIVE' || this.state === 'FORMING'; }
  isDone()   { return this.state === 'IDLE'; }
}
