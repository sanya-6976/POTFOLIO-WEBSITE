import * as THREE from 'three';

export class HeartPulseController {
  constructor() {
    this.pulseScale = 1.0;
    this.glowIntensity = 0.0;
  }

  // Double-beat pattern: Beat -> Pause -> Beat -> Pause -> Beat -> Long Pause -> Repeat
  update(time) {
    const period = 3.0; // 3 second full cycle
    const t = time % period;

    let scale = 1.0;
    let glow = 0.0;

    // Beat 1: Sharp pulse (t = 0.0 to 0.3)
    if (t < 0.3) {
      const progress = t / 0.3;
      scale = 1.0 + 0.18 * Math.sin(progress * Math.PI);
      glow = Math.sin(progress * Math.PI);
    }
    // Beat 2: Slightly stronger secondary pulse (t = 0.4 to 0.7)
    else if (t >= 0.4 && t < 0.7) {
      const progress = (t - 0.4) / 0.3;
      scale = 1.0 + 0.22 * Math.sin(progress * Math.PI);
      glow = Math.sin(progress * Math.PI) * 1.15;
    }
    // Beat 3: Softer fade beat (t = 0.8 to 1.1)
    else if (t >= 0.8 && t < 1.1) {
      const progress = (t - 0.8) / 0.3;
      scale = 1.0 + 0.14 * Math.sin(progress * Math.PI);
      glow = Math.sin(progress * Math.PI) * 0.75;
    }

    this.pulseScale = scale;
    this.glowIntensity = glow;
  }

  // Returns color highlights based on distance to the core and pulse heartbeat
  getPulseColorHighlight(voxel, idx, time) {
    if (this.glowIntensity < 0.01) return 0.0;

    const dist = voxel.pos.length();
    const width = 1.2;
    const waveFront = this.glowIntensity * 4.5;

    const diff = Math.abs(dist - waveFront);
    if (diff < width) {
      return (1.0 - diff / width) * this.glowIntensity * 0.85;
    }
    return 0.0;
  }
}
