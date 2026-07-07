import * as THREE from 'three';
import { audio } from './audio.js';

export const CUBE_STATES = {
  INTEGRATED: 'INTEGRATED',
  DESTABILIZING: 'DESTABILIZING',
  CRACKING: 'CRACKING',
  LEVITATING: 'LEVITATING',
  TIME_SUSPENSION: 'TIME_SUSPENSION',
  EXPLODING: 'EXPLODING',
  VOXEL_CLOUD: 'VOXEL_CLOUD',
  REASSEMBLING: 'REASSEMBLING'
};

export class CubeStateMachine {
  constructor(cubeSwarm) {
    this.cube = cubeSwarm;
    this.state = CUBE_STATES.INTEGRATED;
    this.timer = 0;
    this.stateDurations = {
      DESTABILIZING: 3.5,
      CRACKING: 3.0,
      LEVITATING: 4.0,
      TIME_SUSPENSION: 0.5,
      EXPLODING: 0.8
    };
  }

  transitionTo(newState) {
    if (this.state === newState) return;
    const oldState = this.state;
    this.state = newState;
    this.timer = 0;
    this.cube.currentState = newState;

    this.onStateEnter(newState, oldState);
  }

  onStateEnter(state, oldState) {
    console.log(`[StateMachine] Transition: ${oldState} -> ${state}`);

    const statusHud = document.getElementById('status-hud');
    if (statusHud) {
      const labels = {
        [CUBE_STATES.INTEGRATED]: 'SYSTEM: CORE ACTIVE',
        [CUBE_STATES.DESTABILIZING]: 'WARNING: STRUCTURAL LEAK!',
        [CUBE_STATES.CRACKING]: 'CRITICAL: CORE DECAY DETECTED',
        [CUBE_STATES.LEVITATING]: 'GRAVITY VECTOR: COLLAPSED',
        [CUBE_STATES.TIME_SUSPENSION]: 'TIME SUSPENSION FIELD ACTIVE',
        [CUBE_STATES.EXPLODING]: 'CORE RUPTURE IN PROGRESS',
        [CUBE_STATES.VOXEL_CLOUD]: 'VOXEL FIELD: STABLE CLOUD',
        [CUBE_STATES.REASSEMBLING]: 'CORE RECONSTRUCTION INITIATING'
      };
      statusHud.textContent = labels[state] || `SYSTEM: ${state}`;
    }

    const preFractureStates = [
      CUBE_STATES.INTEGRATED,
      CUBE_STATES.DESTABILIZING,
      CUBE_STATES.CRACKING,
      CUBE_STATES.LEVITATING,
      CUBE_STATES.TIME_SUSPENSION
    ];

    // Clear velocities when returning to integrated/unexploded states
    if (preFractureStates.includes(state)) {
      if (this.cube && this.cube.voxels) {
        this.cube.voxels.forEach(v => {
          if (v.vel) v.vel.set(0, 0, 0);
          if (v.rotVel) v.rotVel.set(0, 0, 0);
        });
      }
    }

    if (state === CUBE_STATES.DESTABILIZING) {
      this.onStructuralFailure();
    } else if (state === CUBE_STATES.TIME_SUSPENSION) {
      this.onTimeSuspension();
      if (window.field) {
        window.field.isTimeSuspended = true;
      }
    } else if (state === CUBE_STATES.EXPLODING) {
      this.onFracture();
      this.cube.triggerExplosion();

      if (this.cube.explosionEngine) {
        const center = new THREE.Vector3(0, 0, 0);
        this.cube.explosionEngine.triggerShockwave(center, this.cube.group);
      }

      if (window.cameraImpactCtrl) {
        window.cameraImpactCtrl.shake(0.015);
        window.cameraImpactCtrl.fovPulse(8.0);
        window.cameraImpactCtrl.chromaticDistortion(0.018);
      }
    } else if (state === CUBE_STATES.VOXEL_CLOUD) {
      // Trigger explosion if transitioning directly to VOXEL_CLOUD from a pre-fracture state (e.g. fast scrolling)
      if (preFractureStates.includes(oldState)) {
        console.log(`[StateMachine] Bypassed EXPLODING state during fast transition from ${oldState}. Forcing explosion.`);
        this.cube.triggerExplosion();
        if (this.cube.explosionEngine) {
          const center = new THREE.Vector3(0, 0, 0);
          this.cube.explosionEngine.triggerShockwave(center, this.cube.group);
        }
        if (window.cameraImpactCtrl) {
          window.cameraImpactCtrl.shake(0.015);
          window.cameraImpactCtrl.fovPulse(8.0);
          window.cameraImpactCtrl.chromaticDistortion(0.018);
        }
      }

      this.onVoxelCloud();
      if (window.field) {
        window.field.isTimeSuspended = false;
        window.field.mesh.visible = true;
      }
      if (typeof window.onVoxelCloudReady === 'function') {
        window.onVoxelCloudReady();
      }
    } else if (state === CUBE_STATES.REASSEMBLING) {
      this.onReassembly();
    }
  }

  update(dt) {
    this.timer += dt;
    // Time-based transitions are disabled in scroll mode to prevent state loop interference.
    /*
    const duration = this.stateDurations[this.state];
    if (duration !== undefined && this.timer >= duration) {
      if (this.state === CUBE_STATES.DESTABILIZING) {
        this.transitionTo(CUBE_STATES.CRACKING);
      } else if (this.state === CUBE_STATES.CRACKING) {
        this.transitionTo(CUBE_STATES.LEVITATING);
      } else if (this.state === CUBE_STATES.LEVITATING) {
        this.transitionTo(CUBE_STATES.TIME_SUSPENSION);
      } else if (this.state === CUBE_STATES.TIME_SUSPENSION) {
        this.transitionTo(CUBE_STATES.EXPLODING);
      } else if (this.state === CUBE_STATES.EXPLODING) {
        this.transitionTo(CUBE_STATES.VOXEL_CLOUD);
      }
    }
    */
  }

  // ── PHASE 3 AUDIO HOOKS ───────────────────────────────────────────────────
  onStructuralFailure() {
    console.log('[Audio Hook] onStructuralFailure() triggered');
    audio.playOverloadAlarm();
  }

  onTimeSuspension() {
    console.log('[Audio Hook] onTimeSuspension() triggered');
  }

  onFracture() {
    console.log('[Audio Hook] onFracture() triggered');
    audio.playExplosionBoom();
  }

  onVoxelCloud() {
    console.log('[Audio Hook] onVoxelCloud() triggered');
  }

  onReassembly() {
    console.log('[Audio Hook] onReassembly() triggered');
    audio.playReassemblyChime();
  }
}
