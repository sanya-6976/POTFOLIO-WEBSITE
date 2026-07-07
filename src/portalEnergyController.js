// ── PORTAL ENERGY CONTROLLER ─────────────────────────────────────────────────
// Drives portal pulse, glow radius, energy-ripple speed, and per-face flow
// as a single coherent function of energyLevel (0 → 1).

import * as THREE from 'three';

export class PortalEnergyController {
  constructor() {
    this.energyLevel = 0.0;

    // Smoothed values exposed to swarm.js
    this.portalIntensity   = 1.5;  // fed into cube.centerPortalGlow
    this.rippleSpeed       = 14.0; // seam ripple angular frequency
    this.glowRadius        = 15.0; // centerAmberLight.distance target
    this.pulseFrequency    = 1.65; // breathing cycle (seconds)

    // Per-face flow progress (0–1)
    this._faceFlow = {};
    ['FRONT','BACK','LEFT','RIGHT','TOP','BOTTOM'].forEach(f => { this._faceFlow[f] = 0; });

    this._lastHoveredFace = null;
    this._faceFlowTween   = null;

    // Internal time accumulator
    this._t = 0;
  }

  // ── PUBLIC API ──────────────────────────────────────────────────────────────

  /** Called every animation frame. */
  update(dt, time, energyLevel, hoveredFace) {
    this.energyLevel = energyLevel;
    this._t = time;

    const e = energyLevel;

    // Portal intensity: ramps from 1.5 → 8.0 → 18.0 at overload
    const baseIntensity = THREE.MathUtils.lerp(1.5, 8.0, Math.min(e * 1.4, 1.0));
    const overloadBoost = e > 0.8 ? THREE.MathUtils.lerp(0.0, 10.0, (e - 0.8) / 0.2) : 0.0;
    // Pulsing heartbeat — frequency increases with energy
    this.pulseFrequency = THREE.MathUtils.lerp(1.65, 0.4, e);
    const pulseAmp      = THREE.MathUtils.lerp(0.2, 0.9, e);
    const pulsePhase    = (time % this.pulseFrequency) / this.pulseFrequency;
    let pulse = 0;
    if (pulsePhase < 0.15) {
      pulse = Math.sin((pulsePhase / 0.15) * Math.PI) * pulseAmp;
    } else if (pulsePhase >= 0.20 && pulsePhase < 0.40) {
      pulse = Math.sin(((pulsePhase - 0.20) / 0.20) * Math.PI) * pulseAmp * 0.55;
    }
    this.portalIntensity = baseIntensity + overloadBoost + pulse * baseIntensity * 0.5;

    // Ripple speed: faster as energy builds
    this.rippleSpeed  = THREE.MathUtils.lerp(10.0, 32.0, e);

    // Glow radius
    this.glowRadius   = THREE.MathUtils.lerp(12.0, 22.0, e);

    // Per-face energy flow
    this._updateFaceFlow(dt, hoveredFace, e);
  }

  /** Returns the portal target intensity for cube.centerPortalGlow. */
  getPortalIntensity() {
    return this.portalIntensity;
  }

  /** Returns 0–1 how much energy has flowed from portal into this face. */
  getFaceFlowProgress(face) {
    return this._faceFlow[face] || 0;
  }

  /** Returns ripple speed for seam wave in swarm.js */
  getRippleSpeed() {
    return this.rippleSpeed;
  }

  // ── INTERNAL ────────────────────────────────────────────────────────────────

  _updateFaceFlow(dt, hoveredFace, e) {
    // Decay all faces
    for (const f in this._faceFlow) {
      if (f !== hoveredFace) {
        this._faceFlow[f] = Math.max(0, this._faceFlow[f] - dt * 2.0);
      }
    }
    // Fill hovered face at rate proportional to energy level
    if (hoveredFace) {
      const fillRate = THREE.MathUtils.lerp(0.6, 2.5, e);
      this._faceFlow[hoveredFace] = Math.min(1.0, (this._faceFlow[hoveredFace] || 0) + dt * fillRate);
    }
  }
}
