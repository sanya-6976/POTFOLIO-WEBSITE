// ── CUBE DESTABILIZATION CONTROLLER ──────────────────────────────────────────
// Computes per-voxel vibration offsets and leakage intensities as a function
// of energyLevel (0 → 1). Does NOT create geometry; returns scalar data only.
//
// Integration: swarm.js calls getVoxelOffset(i, time) and adds the xyz offset
// to _dummy.position before calling _dummy.updateMatrix().

import * as THREE from 'three';

// Fast deterministic hash — avoids Math.random() in hot path
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export class CubeDestabilizationController {
  constructor(voxelCount = 27) {
    this.energyLevel   = 0.0;
    this.voxelCount    = voxelCount;

    // Per-voxel random seeds
    this._seedX = new Float32Array(voxelCount);
    this._seedY = new Float32Array(voxelCount);
    this._seedZ = new Float32Array(voxelCount);
    this._seedR = new Float32Array(voxelCount);
    for (let i = 0; i < voxelCount; i++) {
      this._seedX[i] = hash(i * 7.13);
      this._seedY[i] = hash(i * 13.7 + 1.1);
      this._seedZ[i] = hash(i * 5.31 + 2.7);
      this._seedR[i] = hash(i * 17.9 + 3.3);
    }

    // Leakage burst timer
    this._burstTimer    = 0.0;
    this._burstInterval = 2.5; // seconds between burst events
    this._burstIntensity = 0.0;
    this._time          = 0;
  }

  // ── PUBLIC API ──────────────────────────────────────────────────────────────

  update(dt, time, energyLevel) {
    this.energyLevel = energyLevel;
    this._time       = time;

    // Burst events for energy leakage stage (energyLevel > 0.7)
    if (energyLevel > 0.7) {
      this._burstTimer += dt;
      const interval = THREE.MathUtils.lerp(2.5, 0.8, (energyLevel - 0.7) / 0.3);
      if (this._burstTimer > interval) {
        this._burstTimer = 0;
        this._burstIntensity = 1.0;
      }
      this._burstIntensity *= Math.exp(-dt * 5.0);
    } else {
      this._burstIntensity = 0;
    }
  }

  /**
   * Returns {dx, dy, dz, drx, dry, drz} positional+rotational micro-offset
   * for subcube at index i.
   */
  getVoxelOffset(i, time) {
    const e = this.energyLevel;
    if (e < 0.28) return { dx: 0, dy: 0, dz: 0, drx: 0, dry: 0, drz: 0 };

    const t = time;
    const sx = this._seedX[i % this.voxelCount];
    const sy = this._seedY[i % this.voxelCount];
    const sz = this._seedZ[i % this.voxelCount];
    const sr = this._seedR[i % this.voxelCount];

    // Vibration amplitude: subtle at 0.3, grows to 0.12 units at full overload
    const vibAmp = THREE.MathUtils.lerp(0.0, 0.12, Math.min((e - 0.28) / 0.72, 1.0));
    // Vibration frequency ramps up — fast jitter during failure
    const vibFreq = THREE.MathUtils.lerp(6.0, 28.0, e);

    const dx  = Math.sin(t * vibFreq * (0.8 + sx * 0.4) + sx * 6.28) * vibAmp;
    const dy  = Math.cos(t * vibFreq * (0.7 + sy * 0.5) + sy * 6.28) * vibAmp * 0.8;
    const dz  = Math.sin(t * vibFreq * (0.9 + sz * 0.3) + sz * 6.28) * vibAmp * 0.6;

    // Rotational wobble (radians) — tiny at low energy, noticeable at overload
    const rotAmp = THREE.MathUtils.lerp(0.0, 0.08, Math.min((e - 0.28) / 0.72, 1.0));
    const drx = Math.sin(t * vibFreq * 0.5 + sr * 6.28) * rotAmp;
    const dry = Math.cos(t * vibFreq * 0.4 + sr * 4.71) * rotAmp;
    const drz = Math.sin(t * vibFreq * 0.6 + sr * 3.14) * rotAmp * 0.7;

    // Leakage burst: momentary extra kick
    if (this._burstIntensity > 0.01) {
      const burstKick = this._burstIntensity * 0.06;
      return {
        dx:  dx  + Math.sin(sr * 6.28) * burstKick,
        dy:  dy  + Math.cos(sx * 6.28) * burstKick,
        dz:  dz  + Math.sin(sy * 6.28) * burstKick,
        drx, dry, drz
      };
    }

    return { dx, dy, dz, drx, dry, drz };
  }

  /**
   * 0–1 leakage glow intensity (fed into swarm.js seam brightness boost).
   */
  getLeakIntensity() {
    if (this.energyLevel < 0.7) return 0;
    const base = (this.energyLevel - 0.7) / 0.3;
    return Math.min(base + this._burstIntensity * 0.6, 1.0);
  }

  /**
   * 0–1 overall failure state (1.0 = suspended failure).
   */
  getFailureState() {
    return Math.min(Math.max((this.energyLevel - 0.88) / 0.12, 0), 1.0);
  }
}
