import * as THREE from 'three';

export class CommunicationCoreSystem {
  constructor(cubeSwarm) {
    this.cube = cubeSwarm;
    this.pulses = [];
    this.coreCenter = new THREE.Vector3(0, 0, 0); // Center position of circular gateway
  }

  // Triggers a sharp, glowing cyber-pulse expanding from the center core
  triggerPulse() {
    this.pulses.push({
      radius: 0.0,
      maxRadius: 10.0,
      speed: 12.0,
      intensity: 0.95
    });
    console.log(`[CommunicationCoreSystem] Quantum communication pulse triggered!`);
  }

  update(dt) {
    // Update active pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += p.speed * dt;
      p.intensity *= Math.exp(-2.5 * dt); // rapid, smooth decay
      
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
      const width = 1.2;
      const diff = Math.abs(dist - p.radius);
      if (diff < width) {
        const falloff = 1.0 - diff / width;
        totalIntensity += falloff * p.intensity;
      }
    });

    return Math.min(1.0, totalIntensity);
  }
}
