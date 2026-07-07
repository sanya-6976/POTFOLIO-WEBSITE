import * as THREE from 'three';
import { COLOR_THEME } from './theme.js';

export class VoxelCloudManager {
  constructor() {
    this.timeElapsed = 0.0;
    this.cloudColors = [
      new THREE.Color('#00E5FF'), // Electric Blue
      new THREE.Color('#8B5CF6'), // Deep Purple
      new THREE.Color('#FFFFFF')  // White
    ];
  }

  update(voxels, dt, time) {
    this.timeElapsed += dt;

    voxels.forEach((v, idx) => {
      // 0. Residual velocity integration (explosion momentum decay)
      if (v.vel) {
        v.pos.addScaledVector(v.vel, dt);
        v.vel.multiplyScalar(Math.exp(-0.18 * dt));
      }
      if (v.rotVel) {
        v.rot.addScaledVector(v.rotVel, dt);
        v.rotVel.multiplyScalar(Math.exp(-0.20 * dt));
      }

      // 1. fast, intelligent floating drift (organic Lissajous turbulence)
      const driftSpeed = 0.45;
      const driftAmp = 0.28;
      const t = time * driftSpeed + idx * 0.57;

      //drift

      if (!v.isInFormation) {
        v.pos.x += Math.sin(t * 0.8) * driftAmp * dt;
        v.pos.y += Math.cos(t * 0.7) * driftAmp * dt;
        v.pos.z += Math.sin(t * 1.1) * driftAmp * dt;
      }

//vortex motion
      const radius =
  Math.sqrt(
    v.pos.x * v.pos.x +
    v.pos.z * v.pos.z
  ) + 0.001;

const swirlStrength = 0.55;

const oldX = v.pos.x;

v.pos.x +=
  (-v.pos.z / radius) *
  swirlStrength *
  dt;

v.pos.z +=
  (oldX / radius) *
  swirlStrength *
  dt;

  //attraction
  const attraction = 0.18;

v.pos.x += -v.pos.x * attraction * dt;
v.pos.y += -v.pos.y * attraction * dt;
v.pos.z += -v.pos.z * attraction * dt;
      // 2. Slow random tumbling rotation 
      //rotation
      if (!v.isInFormation) {
        v.rot.x += 0.14 * Math.sin(t * 0.3) * dt;
        v.rot.y += 0.12 * Math.cos(t * 0.2) * dt;
        v.rot.z += 0.10 * Math.sin(t * 0.4) * dt;
      }

      // 3. Gentle breathing glow and pulse for individual voxels
      if (v.isAmber) {
        // Slow pulsing color animation
        const colIdx = (idx + Math.floor(this.timeElapsed * 0.15)) % this.cloudColors.length;
        const targetColor = this.cloudColors[colIdx];
        
        // Let's breathe the color
        const pulse = 1.5 + Math.sin(time * 1.5 + idx) * 1.0;
        
        // Lerp color dynamically
        v._cloudColor = v._cloudColor || new THREE.Color(COLOR_THEME.primary);
        v._cloudColor.lerp(targetColor, 0.06);
        
        v._cloudGlow = 3.0 + pulse * 3.5;
      }
    });
  }

  // Helper to get color for a voxel in the cloud state
  getVoxelColor(v, idx, time) {
    if (!v.isAmber) {
      // Graphite base
      return new THREE.Color(COLOR_THEME.graphite).multiplyScalar(0.85);
    }
    // Amber base color scaled by breathing glow
    const col = (v._cloudColor || new THREE.Color('#00E5FF')).clone();
    col.multiplyScalar((v._cloudGlow || 2.5) * 1.5);
    return col;
  }
}
