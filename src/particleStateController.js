// ── PARTICLE STATE CONTROLLER ─────────────────────────────────────────────────
// Manages the 4 particle states: CALM → ENERGIZED → ATTRACTED → OVERLOADED.
// Reads energyLevel and directly patches the AmbientCubeField's physics params.
//
// States:
//   CALM        energyLevel < 0.20  — slow ambient drift
//   ENERGIZED   energyLevel 0.20–0.50  — more activity, faster drift
//   ATTRACTED   energyLevel 0.50–0.80  — particles stream toward portal
//   OVERLOADED  energyLevel > 0.80  — chaotic vortex orbiting

import * as THREE from 'three';

const STATES = ['CALM', 'ENERGIZED', 'ATTRACTED', 'OVERLOADED'];

// Physics parameter presets per state
const PHYSICS = {
  CALM: {
    REPEL_F:    22.0,
    ATTRACT_F:   4.0,
    ORBIT_F:     3.2,
    RETURN_F:    5.5,
    DAMP:        0.86,
    velClamp:    7.0,
    driftScale:  1.0,
    colorBoost:  1.0,
  },
  ENERGIZED: {
    REPEL_F:    26.0,
    ATTRACT_F:   6.0,
    ORBIT_F:     4.0,
    RETURN_F:    5.0,
    DAMP:        0.88,
    velClamp:    9.0,
    driftScale:  1.5,
    colorBoost:  1.35,
  },
  ATTRACTED: {
    REPEL_F:    18.0,
    ATTRACT_F:  12.0,
    ORBIT_F:     6.0,
    RETURN_F:    3.0,
    DAMP:        0.90,
    velClamp:   11.0,
    driftScale:  1.8,
    colorBoost:  1.7,
  },
  OVERLOADED: {
    REPEL_F:    12.0,
    ATTRACT_F:  20.0,
    ORBIT_F:    10.0,
    RETURN_F:    1.5,
    DAMP:        0.93,
    velClamp:   14.0,
    driftScale:  2.4,
    colorBoost:  2.4,
  },
};

export class ParticleStateController {
  constructor() {
    this.currentState  = 'CALM';
    this.energyLevel   = 0.0;

    // Blend weights between states (for smooth transition)
    this._blendA = 'CALM';
    this._blendB = 'CALM';
    this._blendT = 0.0;

    this._attractionStrength = 0.0;
    this._turbulenceScale    = 1.0;
  }

  // ── PUBLIC API ──────────────────────────────────────────────────────────────

  update(dt, time, energyLevel, field, portalWorldPos) {
    this.energyLevel = energyLevel;

    // Determine target state
    let targetState;
    if      (energyLevel < 0.25) targetState = 'CALM';
    else if (energyLevel < 0.52) targetState = 'ENERGIZED';
    else if (energyLevel < 0.80) targetState = 'ATTRACTED';
    else                         targetState = 'OVERLOADED';

    if (targetState !== this.currentState) {
      this._blendA = this.currentState;
      this._blendB = targetState;
      this._blendT = 0.0;
      this.currentState = targetState;
    }

    // Smooth blend
    this._blendT = Math.min(1.0, this._blendT + dt * 1.8);

    // Interpolate physics params
    const pA = PHYSICS[this._blendA];
    const pB = PHYSICS[this._blendB];
    const t  = this._blendT;

    if (field) {
      field.REPEL_F    = THREE.MathUtils.lerp(pA.REPEL_F,    pB.REPEL_F,    t);
      field.ATTRACT_F  = THREE.MathUtils.lerp(pA.ATTRACT_F,  pB.ATTRACT_F,  t);
      field.ORBIT_F    = THREE.MathUtils.lerp(pA.ORBIT_F,    pB.ORBIT_F,    t);
      field.RETURN_F   = THREE.MathUtils.lerp(pA.RETURN_F,   pB.RETURN_F,   t);
      field.DAMP       = THREE.MathUtils.lerp(pA.DAMP,       pB.DAMP,       t);

      // Drift scale exposed to field.update()
      field._driftScale  = THREE.MathUtils.lerp(pA.driftScale,  pB.driftScale,  t);
      field._colorBoost  = THREE.MathUtils.lerp(pA.colorBoost,  pB.colorBoost,  t);

      // Portal attraction: in ATTRACTED/OVERLOADED states force particles toward portal
      if ((this.currentState === 'ATTRACTED' || this.currentState === 'OVERLOADED') && portalWorldPos) {
        field.setHoverTarget(portalWorldPos.x, portalWorldPos.y, portalWorldPos.z);
        field.isPortalHovered = true;
      } else if (this.currentState === 'CALM' || this.currentState === 'ENERGIZED') {
        // Don't forcibly override hover target — let natural mouse interaction work
        field.isPortalHovered = (this.currentState === 'ENERGIZED' && energyLevel > 0.4);
      }

      field.portalHoverProgress = THREE.MathUtils.lerp(
        field.portalHoverProgress,
        this.currentState === 'ATTRACTED' || this.currentState === 'OVERLOADED' ? 1.0 : 0.0,
        dt * 2.0
      );
    }

    this._attractionStrength = THREE.MathUtils.lerp(pA.ATTRACT_F, pB.ATTRACT_F, t) / 20.0;
    this._turbulenceScale    = THREE.MathUtils.lerp(pA.driftScale, pB.driftScale, t);
  }

  getState()             { return this.currentState; }
  getAttractionStrength(){ return this._attractionStrength; }
  getTurbulenceScale()   { return this._turbulenceScale; }
}
