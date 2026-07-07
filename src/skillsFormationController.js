import * as THREE from 'three';
import { FormationCompressionHelper } from './formationCompressionHelper.js';

// ── SKILLS FORMATION CONTROLLER ───────────────────────────────────────────────
// Manages the wave-based assembly of the crossed wrench and hammer engineering icon.
// Uses parametric shapes and grid scan to generate target points.
//
// WRENCH: bottom-left to top-right at +45°. Single open-end — jaw at top-right,
//         rounded handle tip at bottom-left, rectangular slot in the center.
// HAMMER: top-left to bottom-right at -45°. Claw hammer — striking face + claw
//         on the top-left head, thick grip on the bottom-right.
// Wrench is FOREGROUND; hammer is BACKGROUND with a gap buffer between them.

export class SkillsFormationController {
  constructor() {
    this.state = 'IDLE'; // IDLE | FORMING | ACTIVE | DISSOLVING
    this.formationProgress = 0.0;
    this.activationProgress = 0.0;
    this.dissolvingProgress = 0.0;
    this.wrenchPoints = null;
    this._builtAt = null;
    this.hoverGlowFactor = 0.0;
  }

  // ── CROSSED WRENCH & HAMMER GENERATOR ──────────────────────────────────────
  // Generates parametric 3D voxel positions for a crossed engineering tools symbol.
  // Target: ~5000-7000 points.
  getWrenchPoints(isMobile = false) {
    if (this.wrenchPoints) return this.wrenchPoints;
    const scale = isMobile ? 1.0 : 1.5;
    const xShift = isMobile ? 0.0 : -3.2;
    const pts = [];

    // Increased step size from 0.07 to 0.095 to reduce total points from ~10000 to ~5500
    // This ensures the entire shape is drawn by the available ~5800 voxels in the swarm
    const step = 0.095 * scale;
    const zStep = 0.095 * scale;
    const edgeTh = 0.08 * scale;

    const cos45 = Math.cos(45 * Math.PI / 180);
    const sin45 = Math.sin(45 * Math.PI / 180);
    const cosM45 = Math.cos(-45 * Math.PI / 180);
    const sinM45 = Math.sin(-45 * Math.PI / 180);

    // ── WRENCH (Handle: bottom-right to top-left. Head: top-left)
    const checkWrench = (x, y, borderSize = 0.0) => {
      // u along -45 diagonal (+u is bottom-right, -u is top-left)
      const u = x * cosM45 + y * sinM45;
      const v = -x * sinM45 + y * cosM45;

      const isBorder = borderSize > 0.0;
      const handleMinU = -2.5 * scale; // top-left (head)
      const handleMaxU = 2.5 * scale;  // bottom-right (handle end)
      const handleHalfW = (0.35 + borderSize) * scale;
      const capR = (0.55 + borderSize) * scale;

      // 1. Bottom-right handle cap with a hole
      if (u > handleMaxU - capR) {
        const du = u - (handleMaxU - capR);
        const dist = Math.sqrt(du * du + v * v);
        if (du > 0 && dist <= capR) {
          const holeR = (0.22 - (isBorder ? borderSize : 0)) * scale;
          if (!isBorder && dist <= holeR) return { inside: false, isEdge: false };
          const isEdge = !isBorder && (dist >= capR - edgeTh || dist <= holeR + edgeTh);
          return { inside: true, isEdge };
        }
      }

      // 2. Handle body
      if (u >= handleMinU && u <= handleMaxU - capR) {
        if (Math.abs(v) <= handleHalfW) {
          let isEdge = Math.abs(v) >= handleHalfW - edgeTh;
          if (!isBorder && u > -1.2 * scale && u < 1.4 * scale) {
             const slotHalfV = 0.08 * scale;
             if (Math.abs(v) <= slotHalfV) return { inside: false, isEdge: false };
             if (Math.abs(v) <= slotHalfV + edgeTh) isEdge = true;
          }
          return { inside: true, isEdge };
        }
      }

      // 3. Open jaw head at top-left (u near handleMinU)
      const headU = -2.6 * scale;
      const headR = (1.2 + borderSize) * scale;
      const jawInnerR = (0.65 - (isBorder ? borderSize * 0.5 : 0)) * scale;
      const du = u - headU;
      const dist = Math.sqrt(du * du + v * v);

      if (dist <= headR) {
        // V-shaped jaw pointing top-left (towards -u)
        const angle = Math.atan2(v, -du); 
        const wedgeHalf = 32 * Math.PI / 180;
        const inWedge = Math.abs(angle) < wedgeHalf && du < 0.2 * scale;

        if (!inWedge) {
          if (!isBorder && dist <= jawInnerR) return { inside: false, isEdge: false };
          const isEdge = !isBorder && (
            dist >= headR - edgeTh ||
            dist <= jawInnerR + edgeTh ||
            (Math.abs(angle) >= wedgeHalf - 0.08 && Math.abs(angle) <= wedgeHalf + 0.08 && du < 0.2 * scale)
          );
          return { inside: true, isEdge };
        }
      }

      return { inside: false, isEdge: false };
    };

    // ── HAMMER (Handle: bottom-left to top-right. Head: top-right)
    const checkHammer = (x, y) => {
      // +45 degree diagonal (+u is top-right, -u is bottom-left)
      const u = x * cos45 + y * sin45;
      const v = -x * sin45 + y * cos45;

      const handleMinU = -2.8 * scale; // bottom-left
      const handleMaxU = 2.2 * scale;  // top-right (near head)

      // 1. Handle
      if (u >= handleMinU && u <= handleMaxU) {
        const halfW = 0.2 * scale;
        if (Math.abs(v) <= halfW) {
          const isEdge = Math.abs(v) >= halfW - edgeTh || u <= handleMinU + edgeTh;
          // Don't return true if it's inside the grip part, let grip handle it
          if (u > -1.2 * scale) return { inside: true, isEdge };
        }
      }
      
      // 2. Handle grip at bottom-left (-2.8 to -1.2)
      if (u >= handleMinU && u <= -1.2 * scale) {
        const gripHalfW = 0.3 * scale;
        if (Math.abs(v) <= gripHalfW) {
          const isEdge = Math.abs(v) >= gripHalfW - edgeTh || u <= handleMinU + edgeTh || u >= -1.2 * scale - edgeTh;
          return { inside: true, isEdge };
        }
      }

      // 3. Head collar
      if (u >= handleMaxU && u <= 2.5 * scale) {
        const collarHalfW = 0.35 * scale;
        if (Math.abs(v) <= collarHalfW) {
           return { inside: true, isEdge: true };
        }
      }

      // 4. Hammer Head (perpendicular to handle at u ~ 2.7)
      const headU = 2.7 * scale;
      if (Math.abs(u - headU) <= 0.45 * scale) {
        // Striking face (-v side, bottom-right)
        if (v < 0 && v >= -1.5 * scale) {
          const isEdge = v <= -1.5 * scale + edgeTh || Math.abs(u - headU) >= 0.45 * scale - edgeTh;
          return { inside: true, isEdge };
        }
      }

      // 5. Claw (+v side, top-left)
      if (v > 0 && v <= 1.8 * scale) {
         const t = v / (1.8 * scale);
         // Curve towards handle (-u)
         const clawCenterU = headU - (t * t) * 1.2 * scale;
         const clawHalfW = 0.45 * (1.0 - t * 0.7) * scale;

         if (Math.abs(u - clawCenterU) <= clawHalfW) {
            // Cutout for the claw split
            if (v > 1.0 * scale && Math.abs(u - clawCenterU) <= 0.05 * scale) {
               return { inside: false, isEdge: false };
            }
            const isEdge = Math.abs(u - clawCenterU) >= clawHalfW - edgeTh || v >= 1.8 * scale - edgeTh;
            return { inside: true, isEdge };
         }
      }

      return { inside: false, isEdge: false };
    };

    // ── GRID SCAN ───────────────────────────────────────────────────────────
    const gridExtent = 55;
    for (let xi = -gridExtent; xi <= gridExtent; xi++) {
      const x = xi * step;
      for (let yi = -gridExtent; yi <= gridExtent; yi++) {
        const y = yi * step;

        // A. Foreground: wrench (rendered on top, shifted left + forward in Z)
        const wrenchInfo = checkWrench(x, y, 0.0);
        if (wrenchInfo.inside) {
          for (let zi = -2; zi <= 2; zi++) {
            // Phase 7: Increase Z separation
            const z = (zi + 3.0) * zStep;
            const pt = new THREE.Vector3(x + xShift, y, z);
            pt.isSkeleton = wrenchInfo.isEdge || zi === -2 || zi === 2;
            pts.push(pt);
          }
          continue;
        }

        // B. Gap buffer (0.36 wide) — skip to visually separate tools
        const wrenchBuffer = checkWrench(x, y, 0.36);
        if (wrenchBuffer.inside) {
          continue;
        }

        // C. Background: hammer (shifted left + backward in Z)
        const hammerInfo = checkHammer(x, y);
        if (hammerInfo.inside) {
          for (let zi = -2; zi <= 2; zi++) {
            // Phase 7: Increase Z separation
            const z = (zi - 3.0) * zStep;
            const pt = new THREE.Vector3(x + xShift, y, z);
            pt.isSkeleton = hammerInfo.isEdge || zi === -2 || zi === 2;
            pts.push(pt);
          }
        }
      }
    }

    this.wrenchPoints = pts;
    console.log(`[SkillsFormation] Generated ${pts.length} wrench+hammer voxel points`);
    return pts;
  }

  // ── COMPUTE PER-VOXEL MORPH TARGET ───────────────────────────────────────────
  getVoxelTarget(voxel, idx, time) {
    const pts = this.wrenchPoints;
    if (!pts || pts.length === 0) return voxel.pos.clone();
    
    const ptIdx = idx % pts.length;
    const targetPt = pts[ptIdx];
    
    // Mechanical Assembly Phase 2:
    // 1. Segmented waves (grouping arrival by discrete blocks instead of fluid Y coordinates)
    const segmentSize = Math.max(1, Math.floor(pts.length / 12));
    const segment = Math.floor(ptIdx / segmentSize);
    const waveDelay = (segment / 12.0) * 0.55;
    
    let localProgress = THREE.MathUtils.clamp(
      (this.formationProgress - waveDelay) / (1.0 - waveDelay),
      0.0, 1.0
    );
    
    // 2. Magnetic snapping & 3. Precision settling
    let eased = 0;
    if (localProgress > 0) {
      // Step quantization for robotic/mechanical stepped movement
      const steps = 12;
      let t = Math.floor(localProgress * steps) / steps;
      
      // Precision settle: lock in instantly at the end
      if (localProgress >= 0.92) t = 1.0; 
      
      // Magnetic snapping (Back-Out curve)
      const overshoot = 3.0;
      const f = 1.0 - t;
      eased = 1.0 - (f * f * ((overshoot + 1.0) * f - overshoot));
    }
    
    return FormationCompressionHelper.getCompressedPosition(voxel.pos, targetPt, eased, localProgress);
  }

  // ── MAIN UPDATE ──────────────────────────────────────────────────────────────
  update(voxels, scrollProgress, time, dt, hf = 0) {
    const formStart = 0.00;
    const formEnd   = 0.35;
    const showStart = 0.35;
    const showEnd   = 0.75;
    const dissStart = 0.75;
    const dissEnd   = 1.00;

    // Apply global cinematic hover factor on top of local skill hovering
    this.hoverGlowFactor = Math.max(this.hoverGlowFactor, hf);

    if (scrollProgress < formStart) {
      this.state = 'IDLE';
      this.formationProgress = 0.0;
      this.activationProgress = 0.0;
      this.dissolvingProgress = 0.0;
    } else if (scrollProgress < formEnd) {
      this.state = 'FORMING';
      this.formationProgress = THREE.MathUtils.clamp(
        (scrollProgress - formStart) / (formEnd - formStart), 0, 1
      );
      this.activationProgress = 0.0;
      this.dissolvingProgress = 0.0;
    } else if (scrollProgress < showEnd) {
      this.state = 'ACTIVE';
      this.formationProgress = 1.0;
      this.activationProgress = THREE.MathUtils.clamp(
        (scrollProgress - showStart) / (showEnd - showStart), 0, 1
      );
      this.dissolvingProgress = 0.0;
    } else {
      this.state = 'DISSOLVING';
      this.formationProgress = 1.0;
      this.activationProgress = 1.0;
      this.dissolvingProgress = THREE.MathUtils.clamp(
        (scrollProgress - dissStart) / (dissEnd - dissStart), 0, 1
      );
    }
  }

  // ── SEAM GLOW COLOR ───────────────────────────────────────────────────────────
  getSeamColor(idx, time) {
    const pts = this.wrenchPoints;
    const ptIdx = idx % pts.length;
    const targetPt = pts[ptIdx];

    const t = time * 2.0 + idx * 0.15;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    // Dual-tone: Wrench (+Z) is Cyan, Hammer (-Z) is Gold/Orange
    const isWrench = targetPt && targetPt.z > 0;
    const c1 = isWrench ? new THREE.Color('#00B4D8') : new THREE.Color('#FF9E00');
    const c2 = isWrench ? new THREE.Color('#90E0EF') : new THREE.Color('#FFD000');
    
    let col = c1.clone().lerp(c2, pulse);

    // Boost brightness of colors if a skill is hovered
    if (this.hoverGlowFactor > 0.01) {
      const hoverAccent = new THREE.Color('#FFFFFF');
      col.lerp(hoverAccent, this.hoverGlowFactor * 0.4);
      col.multiplyScalar(1.0 + this.hoverGlowFactor * 0.8);
    }

    // Phase 7: Dynamic Recognition System (edge lighting when ACTIVE)
    if (this.state === 'ACTIVE' && targetPt && targetPt.isSkeleton) {
      col.lerp(new THREE.Color('#FFFFFF'), 0.2).multiplyScalar(1.2);
    }

    // Apply compression white-hot glow
    if (this.state === 'FORMING' && this.wrenchPoints && this.wrenchPoints.length > 0) {
      const targetPt = this.wrenchPoints[idx % this.wrenchPoints.length];
      const normY = (targetPt.y + 4.0) / 8.0;
      const waveDelay = THREE.MathUtils.clamp(normY * 0.35, 0, 0.35);
      
      let progress = 0.0;
      if (targetPt.isSkeleton) {
        progress = THREE.MathUtils.clamp(this.formationProgress * 2.0 - waveDelay, 0.0, 1.0);
      } else {
        if (this.formationProgress >= 0.45) {
          progress = THREE.MathUtils.clamp((this.formationProgress - 0.45) * 2.2 - waveDelay, 0.0, 1.0);
        }
      }
      
      if (progress < 0.25) {
        const compProg = progress / 0.25;
        const flashCol = new THREE.Color('#FFFFFF');
        const flashIntensity = 1.0 + compProg * 1.5;
        col.lerp(flashCol, compProg * 0.6).multiplyScalar(flashIntensity);
      }
    }
    return col;
  }

  // ── EDGE GLOW INTENSITY ───────────────────────────────────────────────────────
  getEdgeGlow(time) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.0);
    const baseGlow = (1.0 + pulse * 1.0);
    const hoverBoost = this.hoverGlowFactor * 1.5;
    return (baseGlow + hoverBoost) * this.activationProgress;
  }

  isActive() { return this.state === 'ACTIVE' || this.state === 'FORMING'; }
  isDone()   { return this.state === 'IDLE'; }
}
