import * as THREE from 'three';

export class AchievementEnergySystem {
  constructor(cubeSwarm) {
    this.cube = cubeSwarm;
    this.pulses = [];
    this.coreCenter = new THREE.Vector3(0, 0.8, 0); // Position matching the trophy's core
  }

  // Triggers a new golden ripple outwards from the core
  triggerPulse() {
    this.pulses.push({
      radius: 0.0,
      maxRadius: 8.5,
      speed: 12.0,
      intensity: 1.0
    });
    console.log(`[AchievementEnergySystem] Gold pulse triggered from Core!`);
  }

  update(dt) {
    // Update all active pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += p.speed * dt;
      p.intensity *= Math.exp(-2.2 * dt); // rapid decay
      
      if (p.radius >= p.maxRadius || p.intensity < 0.01) {
        this.pulses.splice(i, 1);
      }
    }
  }

  // Returns highlight scale between 0.0 and 1.0 for a voxel
  getPulseIntensity(voxel, idx) {
    if (this.pulses.length === 0) return 0.0;

    let totalIntensity = 0.0;
    const dist = voxel.pos.distanceTo(this.coreCenter);

    this.pulses.forEach(p => {
      const width = 0.9;
      const diff = Math.abs(dist - p.radius);
      if (diff < width) {
        const falloff = 1.0 - diff / width;
        totalIntensity += falloff * p.intensity;
      }
    });

    return Math.min(1.0, totalIntensity);
  }
}
