import * as THREE from 'three';

export class ProjectCoreSystem {
  constructor(cubeSwarm) {
    this.cube = cubeSwarm;
    this.pulses = [];
    this.coreCenter = new THREE.Vector3(0, 0.4, 0); // Position matching the lightbulb's core
  }

  // Triggers an energy pulse traveling from the core outward
  triggerPulse() {
    this.pulses.push({
      radius: 0.0,
      maxRadius: 9.5,
      speed: 13.5,
      intensity: 1.0
    });
    console.log(`[ProjectCoreSystem] Energy pulse triggered from Lightbulb Core!`);
  }

  update(dt) {
    // Update all active pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += p.speed * dt;
      p.intensity *= Math.exp(-2.5 * dt); // rapid decay
      
      if (p.radius >= p.maxRadius || p.intensity < 0.01) {
        this.pulses.splice(i, 1);
      }
    }
  }

  // Returns displacement/color highlight intensity for a voxel
  getPulseIntensity(voxel, idx) {
    if (this.pulses.length === 0) return 0.0;

    let totalIntensity = 0.0;
    const dist = voxel.pos.distanceTo(this.coreCenter);

    this.pulses.forEach(p => {
      const width = 1.0;
      const diff = Math.abs(dist - p.radius);
      if (diff < width) {
        const falloff = 1.0 - diff / width;
        totalIntensity += falloff * p.intensity;
      }
    });

    return Math.min(1.0, totalIntensity);
  }
}
