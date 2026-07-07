import * as THREE from 'three';

export class UniverseReactionController {
  constructor() {
    this.timeSuspended = false;
    this.explosionActive = false;
    this.explosionTimer = 0.0;
  }

  update(field, state, timer, dt) {
    if (!field) return;

    // Set particle state on the field
    field.currentCubeState = state;
    field.stateTimer = timer;

    // Stage-specific environmental reaction parameters
    if (state === 'TIME_SUSPENSION') {
      this.timeSuspended = true;
      this.explosionActive = false;
      
      // Pause ambient field update: set timeSuspended flag on field
      field.isTimeSuspended = true;
      
      // Gradually dim field colors during freeze to highlight the white-hot core
      if (field._colorBoost !== undefined) {
        field._colorBoost = THREE.MathUtils.lerp(field._colorBoost, 0.2, dt * 6.0);
      }
    } else if (state === 'EXPLODING') {
      this.timeSuspended = false;
      this.explosionActive = true;
      this.explosionTimer = timer;
      
      field.isTimeSuspended = false;
      
      // Extreme flare in particle brightness during shockwave flash
      if (field._colorBoost !== undefined) {
        const flash = Math.max(0.0, 1.0 - timer / 0.8) * 4.0;
        field._colorBoost = 1.0 + flash;
      }
      
      // Increase damping during blast so particles don't shoot infinitely
      field.DAMP = 0.94;
    } else if (state === 'VOXEL_CLOUD') {
      this.timeSuspended = false;
      this.explosionActive = false;
      
      field.isTimeSuspended = false;
      
      // Calm, soft drift styling for particles in voxel cloud state
      field.DAMP = 0.86;
      field.RETURN_F = 4.0;
      if (field._colorBoost !== undefined) {
        field._colorBoost = THREE.MathUtils.lerp(field._colorBoost, 1.2, dt * 2.0);
      }
    } else {
      this.timeSuspended = false;
      this.explosionActive = false;
      field.isTimeSuspended = false;
    }
  }
}
