import * as THREE from 'three';
import { FormationCompressionHelper } from './formationCompressionHelper.js';

export class AchievementFormationController {
  constructor() {
    this.state = 'IDLE'; // IDLE | FORMING | ACTIVE | DISSOLVING
    this.formationProgress = 0.0;
    this.activationProgress = 0.0;
    this.dissolvingProgress = 0.0;
    this.pulseProgress = 0.0;
    this.trophyPoints = null;
    this.hoverPulseIntensity = 0.0;
    this.sweepPhase = 0.0;
  }

  // ── TROPHY SHAPE GENERATOR ────────────────────────────────────────────────
  // Generates parametric 3D voxel coordinates representing a prestigious trophy.
  getTrophyPoints(isMobile = false) {
    if (this.trophyPoints) return this.trophyPoints;
    const scale = isMobile ? 0.9 : 1.35;
    const pts = [];

    // 1. Brown Wooden Base (Bottom Tier) - wider, flat
    let yMin = -3.8, yMax = -2.8, rMax = 3.2;
    for (let y = yMin; y <= yMax; y += 0.2) {
      for (let r = 0.2; r <= rMax; r += 0.2) {
        const ringR = r * scale;
        const pointsInRing = Math.max(8, Math.round(ringR * 20 / scale));
        for (let i = 0; i < pointsInRing; i++) {
          const theta = (i / pointsInRing) * Math.PI * 2;
          const pt = new THREE.Vector3(Math.cos(theta) * ringR, y * scale, Math.sin(theta) * ringR);
          pt.groupName = 'BASE_BROWN';
          pts.push(pt);
        }
      }
    }

    // 2. Brown Wooden Base (Top Tier) with Gold Plaque
    yMin = -2.8; yMax = -1.8; rMax = 2.6;
    for (let y = yMin; y <= yMax; y += 0.2) {
      for (let r = 0.2; r <= rMax; r += 0.2) {
        const ringR = r * scale;
        const pointsInRing = Math.max(8, Math.round(ringR * 20 / scale));
        for (let i = 0; i < pointsInRing; i++) {
          const theta = (i / pointsInRing) * Math.PI * 2;
          const pt = new THREE.Vector3(Math.cos(theta) * ringR, y * scale, Math.sin(theta) * ringR);
          
          let isPlaque = false;
          // Plaque on the front (+z direction)
          if (r > rMax - 0.25 && y > -2.6 && y < -2.0 && theta > Math.PI/2 - 0.5 && theta < Math.PI/2 + 0.5) {
            isPlaque = true;
          }
          pt.groupName = isPlaque ? 'BASE_PLAQUE' : 'BASE_BROWN';
          pts.push(pt);
        }
      }
    }

    // 3. Stem (Gold) - flared neck column from y = -1.8 to 0.0
    const stemStart = -1.8 * scale;
    const stemEnd = 0.0 * scale;
    const stemSteps = 12;
    for (let h = 0; h < stemSteps; h++) {
      const t = h / (stemSteps - 1);
      const y = THREE.MathUtils.lerp(stemStart, stemEnd, t);
      // flare at bottom
      const r = (0.3 + Math.pow(1.0 - t, 2.0) * 0.8) * scale;
      for (let cr = 0.15; cr <= r / scale; cr += 0.15) {
        const ringR = cr * scale;
        const stemRingCount = Math.max(6, Math.round(ringR * 20 / scale));
        for (let i = 0; i < stemRingCount; i++) {
          const theta = (i / stemRingCount) * Math.PI * 2;
          const pt = new THREE.Vector3(Math.cos(theta) * ringR, y, Math.sin(theta) * ringR);
          pt.groupName = 'STEM';
          pts.push(pt);
        }
      }
    }

    // 4. Cup (Gold) - from 0.0 to 3.0
    const cupStart = 0.0 * scale;
    const cupEnd = 3.0 * scale;
    const cupSteps = 24;
    const cupRingCount = 36;
    for (let h = 0; h < cupSteps; h++) {
      const t = h / (cupSteps - 1);
      const y = THREE.MathUtils.lerp(cupStart, cupEnd, t);
      const r = (0.50 + Math.sin(t * Math.PI / 2) * 2.0) * scale;
      for (let i = 0; i < cupRingCount; i++) {
        const theta = (i / cupRingCount) * Math.PI * 2;
        const ptOuter = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
        ptOuter.groupName = 'CUP';
        pts.push(ptOuter);

        if (t > 0.10) {
          const rInner = r - 0.2 * scale;
          if (rInner > 0) {
             const ptInner = new THREE.Vector3(Math.cos(theta) * rInner, y, Math.sin(theta) * rInner);
             ptInner.groupName = 'CUP';
             pts.push(ptInner);
          }
        }
      }
    }

    // 5. Handles (Gold)
    const handleSegs = 40;
    for (let i = 0; i < handleSegs; i++) {
      const t = i / (handleSegs - 1);
      const theta = t * Math.PI;
      const hx = Math.sin(theta) * 1.8 * scale;
      const hy = THREE.MathUtils.lerp(0.5, 2.5, t) * scale;
      const tCup = (hy / scale) / 3.0;
      const cupRAtY = (0.50 + Math.sin(tCup * Math.PI / 2) * 2.0) * scale;

      for (let thickX = -0.15; thickX <= 0.15; thickX += 0.15) {
        for (let thickY = -0.15; thickY <= 0.15; thickY += 0.15) {
          const ptL = new THREE.Vector3(-cupRAtY - hx + thickX * scale, hy + thickY * scale, 0);
          ptL.groupName = 'HANDLES';
          pts.push(ptL);

          const ptR = new THREE.Vector3(cupRAtY + hx + thickX * scale, hy + thickY * scale, 0);
          ptR.groupName = 'HANDLES';
          pts.push(ptR);
        }
      }
    }

    this.trophyPoints = pts;
    return pts;
  }

  // ── MORPH TARGET RESOLVER ─────────────────────────────────────────────────
  getVoxelTarget(voxel, idx, time) {
    const pts = this.getTrophyPoints();
    if (!pts || pts.length === 0) return voxel.pos.clone();

    const ptIdx = idx % pts.length;
    const targetPt = pts[ptIdx];

    // Majestic Ascension Phase 2: strict bottom-up assembly
    let waveDelay = 0.0;
    if (targetPt.groupName === 'BASE_BROWN' || targetPt.groupName === 'BASE_PLAQUE') waveDelay = 0.0;
    else if (targetPt.groupName === 'STEM') waveDelay = 0.25;
    else if (targetPt.groupName === 'CUP') waveDelay = 0.50;
    else if (targetPt.groupName === 'HANDLES') waveDelay = 0.70;
    const localProgress = THREE.MathUtils.clamp(
      (this.formationProgress - waveDelay) / (1.0 - waveDelay),
      0.0, 1.0
    );

    // Cubic ease for smooth landing
    const eased = localProgress < 0.5
      ? 4.0 * localProgress * localProgress * localProgress
      : 1.0 - Math.pow(-2.0 * localProgress + 2.0, 3.0) / 2.0;

    return FormationCompressionHelper.getCompressedPosition(voxel.pos, targetPt, eased, localProgress);
  }

  // ── MAIN UPDATE ──────────────────────────────────────────────────────────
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

  // ── RECOGNITION PULSE INTENSITY ───────────────────────────────────────────
  getRecognitionPulseIntensity(voxel, idx, time) {
    if (this.state !== 'PULSING') return 0.0;

    // Calculate distance of voxel from core position (0, 0.8, 0)
    const center = new THREE.Vector3(0, 0.8, 0);
    const dist = voxel.pos.distanceTo(center);

    // Wave radius sweeps from 0 to 12 as pulseProgress goes from 0 to 1
    const maxRadius = 12.0;
    const waveRadius = this.pulseProgress * maxRadius;
    const width = 2.5;

    const diff = Math.abs(dist - waveRadius);
    if (diff < width) {
      const falloff = 1.0 - diff / width;
      const fade = 1.0 - this.pulseProgress;
      return falloff * fade;
    }
    return 0.0;
  }

  // ── COLORS ────────────────────────────────────────────────────────────────
  getVoxelColor(idx, time, voxel) {
    const pts = this.getTrophyPoints();
    if (!pts || pts.length === 0) return new THREE.Color('#FFFFFF');

    const ptIdx = idx % pts.length;
    const pt = pts[ptIdx];

    const t = time * 1.5 + idx * 0.1;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    const primaryGold   = new THREE.Color('#FFD700'); // Classic Gold
    const secondaryGold = new THREE.Color('#FFC107'); // Darker Gold for handles
    const accentGold    = new THREE.Color('#FFF8E7'); // Bright highlight
    const baseBrown     = new THREE.Color('#4E342E'); // Dark brown wooden base

    let col;
    if (pt.groupName === 'BASE_BROWN') {
      col = baseBrown.clone();
    } else if (pt.groupName === 'BASE_PLAQUE') {
      col = primaryGold.clone().lerp(accentGold, pulse * 0.3);
    } else if (pt.groupName === 'HANDLES') {
      col = secondaryGold.clone();
    } else if (pt.groupName === 'CUP') {
      col = primaryGold.clone().lerp(accentGold, pulse * 0.2);
    } else if (pt.groupName === 'STEM') {
      col = primaryGold.clone().multiplyScalar(0.9);
    } else {
      col = primaryGold.clone();
    }

    if (this.state === 'ACTIVE') {
       if (pt.groupName === 'HANDLES' || (pt.groupName === 'CUP' && pt.y > 2.5 * 1.35)) {
         col.lerp(new THREE.Color('#FFFFFF'), 0.15).multiplyScalar(1.2);
       }
    }

    return col;
  }

  isActive() { return this.state === 'ACTIVE' || this.state === 'FORMING'; }
  isDone()   { return this.state === 'IDLE'; }
}
