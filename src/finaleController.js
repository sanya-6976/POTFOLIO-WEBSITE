import * as THREE from 'three';
import { gsap } from 'gsap';
import { HeartPulseController } from './heartPulseController.js';
import { SupernovaController } from './supernovaController.js';
import { FormationCompressionHelper } from './formationCompressionHelper.js';

export class FinaleController {
  constructor() {
    this.state = 'IDLE'; // IDLE | TEXT | HEART | SUPERNOVA | REASSEMBLING
    this.progress = 0.0;
    
    this.heartPulse = new HeartPulseController();
    this.supernova = new SupernovaController();
    
    this.thankYouPoints = null;
    this.heartPoints = null;
    
    this.root = null;
    this.visible = false;
    this._mounted = false;
  }

  mount() {
    if (this._mounted) return;
    this._mounted = true;
    this.root = document.getElementById('finale-root');
    if (!this.root) return;
    this.root.innerHTML = `
      <div class="finale-overlay">
        <div class="finale-card">
          <p class="finale-text">"Thanks for exploring SanyaOS.<br/>Let's build something meaningful together."</p>
          <span class="finale-signature">— Sanya Jaiswal</span>
        </div>
      </div>
    `;
    gsap.set(this.root, { opacity: 0, pointerEvents: 'none', display: 'flex' });
  }

  // ── MONOSPACE TEXT GENERATOR ───────────────────────────────────────────────
  getThankYouPoints(swarm, isMobile = false) {
    if (this.thankYouPoints) return this.thankYouPoints;
    const rawPts = swarm.getVoxelPositionsForText("THANK YOU");
    const scale = isMobile ? 0.70 : 1.0;
    
    // Scale and center the positions slightly lower (y = -0.5) to balance composition
    this.thankYouPoints = rawPts.map(p => {
      const pt = p.clone().multiplyScalar(scale);
      pt.y -= 0.5 * scale;
      return pt;
    });
    return this.thankYouPoints;
  }

  // ── PARAMETRIC HEART GENERATOR ─────────────────────────────────────────────
  getHeartPoints(isMobile = false) {
    if (this.heartPoints) return this.heartPoints;
    const pts = [];
    const scale = isMobile ? 0.75 : 1.0;
    // Phase 7: Denser heart for stronger emotional silhouette
    const numPoints = 800; 
    
    for (let i = 0; i < numPoints; i++) {
      // 3D heart parameter formulas
      const theta = (i / numPoints) * Math.PI * 2;
      
      // Phase 7: Multiple depth rings instead of pure random for stronger edge
      const zOffsetFactor = (i % 3 === 0) ? 0 : ((i % 3 === 1) ? 0.15 : -0.15);
      
      // Phase 7: More defined upper curves and cleaner indentation
      const x = 1.65 * Math.pow(Math.sin(theta), 3) * scale;
      const y = (1.30 * Math.cos(theta) - 0.50 * Math.cos(2 * theta) - 0.20 * Math.cos(3 * theta) - 0.10 * Math.cos(4 * theta)) * scale;
      
      // Extrude Z dimension organically
      const z = zOffsetFactor * (1.0 - Math.abs(y / (1.5 * scale)) * 0.45) * scale;
      
      const pt = new THREE.Vector3(x, y + 0.35 * scale, z); // Shift slightly upwards
      // Mark outer edge for recognition highlights
      pt.isEdge = (zOffsetFactor === 0);
      pts.push(pt);
    }
    this.heartPoints = pts;
    return pts;
  }

  // ── MORPH TARGET RESOLVER ──────────────────────────────────────────────────
  getVoxelTarget(voxel, idx, time, swarm, isMobile = false) {
    const thankPts = this.getThankYouPoints(swarm, isMobile);
    const heartPts = this.getHeartPoints(isMobile);

    const baseCubePos = voxel.targets[0].clone(); // Original Hero Cube position

    // 1. Stage: THANK YOU Text
    if (this.state === 'TEXT') {
      const textProg = this.progress / 0.40; // scales 0.0 to 1.0
      const targetPt = thankPts[idx % thankPts.length];

      // Wave-morph from left to right based on X coord
      const normX = (targetPt.x + 6.0) / 12.0;
      const delay = normX * 0.45;
      const localProg = THREE.MathUtils.clamp((textProg - delay) / (1.0 - delay), 0.0, 1.0);
      const eased = this._easeOutCubic(localProg);

      return FormationCompressionHelper.getCompressedPosition(voxel.pos, targetPt, eased, localProg);
    } 
    // 2. Stage: Heart Shape
    else if (this.state === 'HEART') {
      const heartProg = (this.progress - 0.40) / 0.35; // scales 0.0 to 1.0
      const startPt = thankPts[idx % thankPts.length];
      const targetPt = heartPts[idx % heartPts.length].clone();

      // Apply heartbeat breathing scale
      targetPt.multiplyScalar(this.heartPulse.pulseScale);

      // Emotional Convergence Phase 2: heart forms center outward
      const distFromCenter = targetPt.length();
      const maxDist = 2.0; 
      const delay = (distFromCenter / maxDist) * 0.50; // Outer particles assemble last
      
      const localProg = THREE.MathUtils.clamp((heartProg - delay) / (1.0 - delay), 0.0, 1.0);
      const eased = this._easeOutCubic(localProg);
      return FormationCompressionHelper.getCompressedPosition(startPt, targetPt, eased, localProg);
    } 
    // 3. Stage: Cosmic Supernova
    else if (this.state === 'SUPERNOVA') {
      const superProg = (this.progress - 0.75) / 0.15; // scales 0.0 to 1.0
      const heartPt = heartPts[idx % heartPts.length].clone();
      
      // Apply scale
      heartPt.multiplyScalar(this.heartPulse.pulseScale);

      // Add outward supernova displacement vectors
      const disp = this.supernova.getSupernovaDisplacement(voxel, idx, superProg, time);
      return heartPt.add(disp);
    } 
    // 4. Stage: Hero Cube Reassembly
    else if (this.state === 'REASSEMBLING') {
      const reassemblyProg = (this.progress - 0.90) / 0.10; // scales 0.0 to 1.0
      const heartPt = heartPts[idx % heartPts.length].clone();
      
      // Expended supernova position at the end of stage 3
      const disp = this.supernova.getSupernovaDisplacement(voxel, idx, 1.0, time);
      const startReassemblyPt = heartPt.add(disp);

      // Lerp directly back to base Rubik's cube grid
      const eased = this._easeInOutCubic(reassemblyProg);
      const lerped = baseCubePos.lerp(startReassemblyPt, 1.0 - eased);
      
      // Perfect alignment rounding at the end of the animation
      if (reassemblyProg > 0.98) {
        lerped.x = Math.round(lerped.x * 1000) / 1000;
        lerped.y = Math.round(lerped.y * 1000) / 1000;
        lerped.z = Math.round(lerped.z * 1000) / 1000;
      }
      return lerped;
    }

    return voxel.pos.clone();
  }

  // ── UPDATE LOOP ────────────────────────────────────────────────────────────
  update(voxels, scrollProgress, time, dt, swarm) {
    this.progress = scrollProgress;
    this.heartPulse.update(time);

    // State machine mapping
    if (scrollProgress < 0.40) {
      this.state = 'TEXT';
    } else if (scrollProgress < 0.75) {
      this.state = 'HEART';
    } else if (scrollProgress < 0.90) {
      this.state = 'SUPERNOVA';
    } else {
      this.state = 'REASSEMBLING';
    }

    // Toggle gratitude card display
    const shouldShowCard = this.state === 'HEART' || this.state === 'SUPERNOVA';
    if (shouldShowCard && !this.visible) {
      this.show();
    } else if (!shouldShowCard && this.visible) {
      this.hide();
    }
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    this.mount();
    if (!this.root) return;

    gsap.to(this.root, {
      opacity: 1, duration: 0.8, ease: 'power2.out',
      onStart: () => { this.root.style.pointerEvents = 'auto'; }
    });

    gsap.fromTo(this.root.querySelector('.finale-card'),
      { opacity: 0, scale: 0.9, y: 15 },
      { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'power3.out', delay: 0.2 }
    );
  }

  hide() {
    if (!this.visible || !this.root) return;
    this.visible = false;
    gsap.to(this.root, {
      opacity: 0, duration: 0.5, ease: 'power2.in',
      onComplete: () => { if (this.root) this.root.style.pointerEvents = 'none'; }
    });
  }

  // ── COLORS ─────────────────────────────────────────────────────────────────
  getVoxelColor(idx, time, voxel, swarm) {
    const t = time * 2.0 + idx * 0.08;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    if (this.state === 'TEXT') {
      // White -> Blue -> Purple -> White wave color flow
      const waveX = voxel.pos.x / 6.0; // scales pos X
      const blend = 0.5 + 0.5 * Math.sin(time * 1.5 - waveX * 2.2);

      const white = new THREE.Color('#FFFFFF');
      const blue = new THREE.Color('#00E5FF');
      const purple = new THREE.Color('#8B5CF6');

      if (blend < 0.5) {
        return white.lerp(blue, blend * 2.0).multiplyScalar(1.2 + pulse * 0.4);
      } else {
        return blue.lerp(purple, (blend - 0.5) * 2.0).multiplyScalar(1.2 + pulse * 0.4);
      }
    } 
    else if (this.state === 'HEART' || this.state === 'SUPERNOVA') {
      // Center: White, Inner: Cyan, Outer: Purple
      const dist = voxel.pos.length();
      
      const white = new THREE.Color('#FFFFFF');
      const cyan = new THREE.Color('#00E5FF');
      const purple = new THREE.Color('#8B5CF6');

      let col;
      if (dist < 0.35) {
        col = white.lerp(cyan, dist / 0.35).multiplyScalar(1.8 + pulse * 1.0);
      } else if (dist < 1.4) {
        col = cyan.lerp(purple, (dist - 0.35) / 1.05).multiplyScalar(1.1 + pulse * 0.3);
      } else {
        col = purple.multiplyScalar(0.75);
      }

      // Sync pulsing highlights
      const pulseHighlight = this.heartPulse.getPulseColorHighlight(voxel, idx, time);
      if (pulseHighlight > 0.01) {
        col.lerp(new THREE.Color('#FFFFFF'), pulseHighlight * 0.8);
        col.multiplyScalar(1.0 + pulseHighlight * 2.2);
      }

      // Phase 7: Dynamic Recognition System
      if (this.state === 'HEART' && this.heartPoints) {
        const pt = this.heartPoints[idx % this.heartPoints.length];
        if (pt && pt.isEdge) {
          col.lerp(new THREE.Color('#FFFFFF'), 0.35).multiplyScalar(1.5);
        }
      }

      return col;
    }
    else {
      // Reassembling color: slowly lerps to original theme colors
      const reProg = Math.min(1.0, (this.progress - 0.90) / 0.10);
      
      const startCol = new THREE.Color('#8B5CF6'); // purple supernova leftover
      const themeAmber = new THREE.Color('#ff7300'); // Orange theme
      const themeGraphite = new THREE.Color('#222226'); // Graphite black theme

      const targetCol = voxel.isAmber ? themeAmber : themeGraphite;
      return startCol.lerp(targetCol, reProg).multiplyScalar(1.0 + (1.0 - reProg) * 2.0);
    }
  }

  // ── EASINGS ────────────────────────────────────────────────────────────────
  _easeOutCubic(x) {
    return 1.0 - Math.pow(1.0 - x, 3.0);
  }

  _easeInOutCubic(x) {
    return x < 0.5 ? 4.0 * x * x * x : 1.0 - Math.pow(-2.0 * x + 2.0, 3.0) / 2.0;
  }
}
