import * as THREE from 'three';
import { FormationCompressionHelper } from './formationCompressionHelper.js';

export class GatewayFormationController {
  constructor() {
    this.state = 'IDLE'; // IDLE | PULSING | FORMING | ACTIVE | DISSOLVING
    this.formationProgress = 0.0;
    this.activationProgress = 0.0;
    this.dissolvingProgress = 0.0;
    this.pulseProgress = 0.0;
    this.gatewayPoints = null;
  }

  // ── PARAMETRIC GATEWAY GENERATOR ───────────────────────────────────────────
  // Generates 3D coordinates representing a massive circular quantum gateway.
  getGatewayPoints(isMobile = false) {
    if (this.gatewayPoints) return this.gatewayPoints;
    const scale = isMobile ? 0.72 : 1.0;
    const pts = [];

    // 1. Outer Circular Frame (layered beveled rings for 3D depth)
    // Phase 7: Increased dimensional depth
    const ringConfigs = [
      { r: 2.00, z: 0.00 },
      { r: 1.97, z: 0.12 },
      { r: 1.97, z: -0.12 },
      { r: 1.92, z: 0.25 },
      { r: 1.92, z: -0.25 },
      { r: 1.88, z: 0.35 },
      { r: 1.88, z: -0.35 }
    ];
    ringConfigs.forEach(rc => {
      const ringSteps = 180;
      for (let i = 0; i < ringSteps; i++) {
        const theta = (i / ringSteps) * Math.PI * 2;
        const pt = new THREE.Vector3(
          Math.cos(theta) * rc.r * scale,
          Math.sin(theta) * rc.r * scale,
          rc.z * scale
        );
        pt.groupName = 'FRAME';
        pts.push(pt);
      }
    });

    // 2. Concentric Inner Energy Ring (clean dual rings)
    // Phase 7: Clearer portal center (larger radius, thicker ring)
    const innerRings = [1.35, 1.40, 1.45, 1.50];
    innerRings.forEach(ir => {
      const ringSteps = 150;
      for (let i = 0; i < ringSteps; i++) {
        const theta = (i / ringSteps) * Math.PI * 2;
        const pt = new THREE.Vector3(
          Math.cos(theta) * ir * scale,
          Math.sin(theta) * ir * scale,
          0
        );
        pt.groupName = 'INNER_RING';
        pts.push(pt);
      }
    });

    // 3. Radial Connecting Spokes (6 solid structural bars instead of random-noise lines)
    // Phase 7: Better radial structure (more spokes, thicker)
    const numSpokes = 8;
    const pointsPerSpoke = 15;
    for (let s = 0; s < numSpokes; s++) {
      const theta = (s / numSpokes) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      // Draw thick spoke with 3 parallel rows of points
      const perpX = -sinT * 0.08 * scale;
      const perpY = cosT * 0.08 * scale;

      for (let p = 0; p < pointsPerSpoke; p++) {
        const t = p / (pointsPerSpoke - 1);
        const r = THREE.MathUtils.lerp(1.25, 1.95, t) * scale;
        
        const ptC = new THREE.Vector3(cosT * r, sinT * r, 0);
        ptC.groupName = 'SPOKES';
        pts.push(ptC);

        const pt1 = new THREE.Vector3(cosT * r + perpX, sinT * r + perpY, 0);
        pt1.groupName = 'SPOKES';
        pts.push(pt1);

        const pt2 = new THREE.Vector3(cosT * r - perpX, sinT * r - perpY, 0);
        pt2.groupName = 'SPOKES';
        pts.push(pt2);
      }
    }

    // 4. Center Communication Core (concentric energy shell rings)
    const coreShells = [0.0, 0.10, 0.25];
    coreShells.forEach(r => {
      if (r === 0) {
        const pt = new THREE.Vector3(0, 0, 0);
        pt.groupName = 'CORE';
        pts.push(pt);
      } else {
        const steps = Math.ceil(r * 80);
        for (let i = 0; i < steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          for (let zOffset = -0.06 * scale; zOffset <= 0.06 * scale; zOffset += 0.06 * scale) {
            const pt = new THREE.Vector3(
              Math.cos(theta) * r * scale,
              Math.sin(theta) * r * scale,
              zOffset
            );
            pt.groupName = 'CORE';
            pts.push(pt);
          }
        }
      }
    });

    this.gatewayPoints = pts;
    return pts;
  }

  // ── MORPH TARGET RESOLVER WITH ORBITAL ASSEMBLY ───────────────────────────
  getVoxelTarget(voxel, idx, time) {
    const pts = this.gatewayPoints;
    if (!pts || pts.length === 0) return voxel.pos.clone();

    const ptIdx = idx % pts.length;
    const targetPt = pts[ptIdx];

    // Technological Construction Phase 2: center core first, spokes second, rings last
    let waveDelay = 0.0;
    if (targetPt.groupName === 'CORE') waveDelay = 0.0;
    else if (targetPt.groupName === 'SPOKES') waveDelay = 0.35;
    else if (targetPt.groupName === 'INNER_RING' || targetPt.groupName === 'FRAME') waveDelay = 0.70;
    const localProgress = THREE.MathUtils.clamp(
      (this.formationProgress - waveDelay) / (1.0 - waveDelay),
      0.0, 1.0
    );

    // Smooth cubic ease landing
    const eased = localProgress < 0.5
      ? 4.0 * localProgress * localProgress * localProgress
      : 1.0 - Math.pow(-2.0 * localProgress + 2.0, 3.0) / 2.0;

    // Orbital spin assembly: rotate fragments as they converge
    const angleOffset = (1.0 - eased) * Math.PI * 2.2 * (idx % 2 === 0 ? 1 : -1);
    const cosA = Math.cos(angleOffset);
    const sinA = Math.sin(angleOffset);

    // Spiraling coordinate
    const spiralPos = new THREE.Vector3(
      targetPt.x * cosA - targetPt.y * sinA,
      targetPt.x * sinA + targetPt.y * cosA,
      targetPt.z + (1.0 - eased) * 3.8 * (idx % 2 === 0 ? 1 : -1)
    );

    return FormationCompressionHelper.getCompressedPosition(voxel.pos, spiralPos, eased, localProgress);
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

  // ── CONNECTION SIGNAL (STAGE 1) ───────────────────────────────────────────
  // A converging sweep where particles pulse in rhythm toward the center core.
  getConnectionSignalIntensity(voxel, idx, time) {
    if (this.state !== 'PULSING') return 0.0;

    const center = new THREE.Vector3(0, 0, 0);
    const dist = voxel.pos.distanceTo(center);

    const maxRadius = 12.0;
    const waveRadius = (1.0 - this.pulseProgress) * maxRadius; // converges inward
    const width = 2.2;

    const diff = Math.abs(dist - waveRadius);
    if (diff < width) {
      const falloff = 1.0 - diff / width;
      const fade = this.pulseProgress; // fades as it converges
      return falloff * fade;
    }
    return 0.0;
  }

  // ── COLORS ─────────────────────────────────────────────────────────────────
  getVoxelColor(idx, time, voxel) {
    const pts = this.gatewayPoints;
    if (!pts || pts.length === 0) return new THREE.Color('#FFFFFF');

    const ptIdx = idx % pts.length;
    const pt = pts[ptIdx];

    const t = time * 2.2 + idx * 0.12;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    if (pt.groupName === 'CORE') {
      // Glowing deep violet-blue core
      return new THREE.Color('#8B5CF6').lerp(new THREE.Color('#00E5FF'), 0.3).multiplyScalar(2.0 + pulse * 2.2);
    } else if (pt.groupName === 'INNER_RING') {
      // Cyber blue ring
      let col = new THREE.Color('#00E5FF').multiplyScalar(1.2 + pulse * 0.6);
      if (this.hoverGlowFactor > 0.01) {
        col.lerp(new THREE.Color('#FFFFFF'), this.hoverGlowFactor * 0.8);
        col.multiplyScalar(1.0 + this.hoverGlowFactor * 4.0);
      }
      
      // Phase 7: Dynamic Recognition System
      if (this.state === 'ACTIVE') {
        col.lerp(new THREE.Color('#FFFFFF'), 0.25).multiplyScalar(1.4);
      }
      return col;
    } else if (pt.groupName === 'FRAME') {
      // Violet outer frame
      let col = new THREE.Color('#8B5CF6').lerp(new THREE.Color('#7C3AED'), 0.5).multiplyScalar(1.0 + pulse * 0.4);
      if (this.state === 'ACTIVE' && Math.abs(pt.z) > 0.3) {
        // Highlight the deepest frames
        col.lerp(new THREE.Color('#FFFFFF'), 0.3).multiplyScalar(1.5);
      }
      return col;
    } else {
      // Spokes: Dark Violet accent
      return new THREE.Color('#6D28D9').multiplyScalar(0.7 + pulse * 0.3);
    }
  }

  isActive() { return this.state === 'ACTIVE' || this.state === 'FORMING'; }
  isDone()   { return this.state === 'IDLE'; }
}
