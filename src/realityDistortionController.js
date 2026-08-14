// ── REALITY DISTORTION CONTROLLER ────────────────────────────────────────────
// Controls chromatic aberration, bloom boost, atmospheric distortion, and
// subtle camera breathing as a function of energyLevel (0 → 1).
//
// Integration: called every animate() frame in main.js.
// Drives: targetCameraZ offset, cameraEffects, bloomPass, HUD status label.

import * as THREE from 'three';

export class RealityDistortionController {
  constructor() {
    this.energyLevel = 0.0;
    this.bloomBoost = 0.0;

    // Internally smoothed camera pull-in offset
    this._cameraZOffset   = 0.0;
    this._fovBreathePhase = 0.0;

    // Chromatic burst timer
    this._chromaticTimer    = 0.0;
    this._chromaticInterval = 4.0; // seconds between chroma bursts

    // Atmospheric ripple wave phase
    this._ripplePhase = 0.0;

    this._lastStageLabel = '';
  }

  // ── PUBLIC API ──────────────────────────────────────────────────────────────

  /**
   * @param {number} dt           delta time
   * @param {number} time         elapsed time
   * @param {number} energyLevel  0–1
   * @param {Object} cameraEffects  CameraEffectsManager instance
   * @param {Object} bloomPass    UnrealBloomPass instance
   * @param {number} baseCameraZ  the nominal camera Z (before offset)
   * @returns {number} adjusted targetCameraZ
   */
  update(dt, time, energyLevel, cameraEffects, bloomPass, baseCameraZ) {
    this.energyLevel = energyLevel;
    const e = energyLevel;

    // ── 1. CAMERA BREATHING ───────────────────────────────────────────────────
    // Low-frequency breathing starts at Stage 2 (energyLevel ≥ 0.2)
    const breatheAmp = THREE.MathUtils.lerp(0.0, 0.35, Math.min((e - 0.15) / 0.4, 1.0));
    const breatheFreq = THREE.MathUtils.lerp(0.3, 0.8, e);
    const breatheZ    = Math.sin(time * breatheFreq) * breatheAmp;

    // ── 2. CAMERA PULL-IN (Portal Overload) ──────────────────────────────────
    // Subtle zoom toward portal during overload: -1.6 units at e=1.0
    const pullIn = THREE.MathUtils.lerp(0.0, -1.6, Math.max(0, (e - 0.8) / 0.2));
    this._cameraZOffset = THREE.MathUtils.lerp(this._cameraZOffset, pullIn + breatheZ, dt * 2.0);

    // ── 3. FOV PULSE EVENTS ───────────────────────────────────────────────────
    // At overload, periodic FOV micro-pulses guide attention to center
    if (e > 0.75 && cameraEffects) {
      this._fovBreathePhase += dt * THREE.MathUtils.lerp(0.5, 2.0, e);
      if (Math.sin(this._fovBreathePhase * Math.PI) > 0.98) {
        const fovKick = THREE.MathUtils.lerp(0.0, 2.5, (e - 0.75) / 0.25);
        cameraEffects.triggerFovPulse(fovKick);
      }
    }

    // ── 4. CHROMATIC ABERRATION BURSTS ───────────────────────────────────────
    if (e > 0.55 && cameraEffects) {
      this._chromaticTimer += dt;
      const interval = THREE.MathUtils.lerp(3.5, 0.9, (e - 0.55) / 0.45);
      if (this._chromaticTimer > interval) {
        this._chromaticTimer = 0;
        const chromaStr = THREE.MathUtils.lerp(0.001, 0.006, (e - 0.55) / 0.45);
        cameraEffects.triggerChromaticAberration(chromaStr);
      }
    }

    // ── 5. BLOOM ─────────────────────────────────────────────────────────────
    if (bloomPass) {
      // Base strength is passed in from main.js on each frame. We add a subtle spike on top.
      let spike = 0;
      if      (e >= 0.25 && e < 0.55) spike = THREE.MathUtils.lerp(0.0, 0.03, (e - 0.25) / 0.30);
      else if (e >= 0.55 && e < 0.80) spike = THREE.MathUtils.lerp(0.03, 0.06, (e - 0.55) / 0.25);
      else if (e >= 0.80)             spike = THREE.MathUtils.lerp(0.06, 0.12, (e - 0.80) / 0.20);

      // Burst spike during leakage events (reduced from 0.25 to 0.15)
      const leakSin = Math.abs(Math.sin(time * 7.0 + 1.57)) * Math.max(0, (e - 0.70) / 0.30) * 0.15;

      let targetBloom = bloomPass.strength + spike + leakSin + this.bloomBoost;
      
      // Never exceed 0.18 (cinematic & restrained)
      bloomPass.strength = Math.min(targetBloom, 0.18);
    }

    // ── 6. ATMOSPHERIC RIPPLE PHASE ──────────────────────────────────────────
    this._ripplePhase += dt * THREE.MathUtils.lerp(0.5, 3.5, e);

    return baseCameraZ + this._cameraZOffset;
  }

  /** 0–1 chromatic intensity for use in vignette shader if needed externally. */
  getChromaticIntensity() {
    return Math.max(0, (this.energyLevel - 0.55) / 0.45);
  }

  /** Current atmospheric ripple phase (for purple pulse effect in shader). */
  getRipplePhase() {
    return this._ripplePhase;
  }

  /** Returns HUD status label matching the current energy stage. */
  getStageLabel(energyLevel) {
    if      (energyLevel < 0.18) return 'SYSTEM: INTEGRATED';
    else if (energyLevel < 0.35) return 'STATUS: ENERGY SURGE DETECTED';
    else if (energyLevel < 0.52) return 'STATUS: PORTAL INTELLIGENCE ACTIVE';
    else if (energyLevel < 0.70) return 'WARNING: MICRO DESTABILIZATION';
    else if (energyLevel < 0.85) return 'CRITICAL: ENERGY LEAKAGE';
    else if (energyLevel < 0.97) return 'ALERT: PORTAL OVERLOAD';
    else                         return '⚠ REALITY DISTORTION — SUSPENDED FAILURE';
  }
}
