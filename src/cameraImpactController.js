import { CameraEffectsManager } from './cameraEffects.js';

export class CameraImpactController {
  constructor(camera, shaderPass, bloomPass) {
    this.manager = new CameraEffectsManager(camera, shaderPass, bloomPass);
  }

  shake(intensity) {
    this.manager.triggerShake(intensity);
  }

  fovPulse(pulse) {
    this.manager.triggerFovPulse(pulse);
  }

  chromaticDistortion(intensity) {
    this.manager.triggerChromaticAberration(intensity);
  }

  update(dt, time) {
    this.manager.update(dt, time);
  }
}
