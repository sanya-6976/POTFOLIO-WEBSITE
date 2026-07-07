import * as THREE from 'three';

export class CameraEffectsManager {
  constructor(camera, shaderPass, bloomPass) {
    this.camera = camera;
    this.shaderPass = shaderPass;
    this.bloomPass = bloomPass;
    
    this.baseFov = camera.fov;
    this.originalCamPos = new THREE.Vector3().copy(camera.position);

    this.shakeIntensity = 0.0;
    this.shakeDecay = 4.5; // speed of shake dampening

    this.fovOffset = 0.0;
    this.fovDecay = 3.8;

    this.chromaticIntensity = 0.0;
    this.chromaticDecay = 4.2;

    this.bloomIntensity = 1.0;
    this.bloomDecay = 3.5;
  }

  triggerShake(intensity) {
    this.shakeIntensity = intensity;
  }

  triggerFovPulse(pulse) {
    this.fovOffset = pulse;
  }

  triggerChromaticAberration(intensity) {
    this.chromaticIntensity = intensity;
  }

  triggerBloomSpike(intensity) {
    this.bloomIntensity = intensity;
  }

  update(dt, time) {
    // 1. Camera Shake
    if (this.shakeIntensity > 0.001) {
      // Shake offset around original position
      const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
      const shakeZ = (Math.random() - 0.5) * this.shakeIntensity;

      this.camera.position.x += shakeX;
      this.camera.position.y += shakeY;
      this.camera.position.z += shakeZ;

      // Exponential decay
      this.shakeIntensity *= Math.exp(-this.shakeDecay * dt);
    }

    // 2. FOV Pulse
    if (Math.abs(this.fovOffset) > 0.01) {
      this.camera.fov = this.baseFov + this.fovOffset;
      this.camera.updateProjectionMatrix();
      this.fovOffset *= Math.exp(-this.fovDecay * dt);
    } else {
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
    }

    // 3. Chromatic Aberration in vignette/grain shader
    if (this.shaderPass && this.shaderPass.uniforms.uChromaticAberration) {
      this.shaderPass.uniforms.uChromaticAberration.value = this.chromaticIntensity;
      this.chromaticIntensity *= Math.exp(-this.chromaticDecay * dt);
    }

    // 4. Bloom intensity spike decay
    if (this.bloomPass) {
      this.bloomPass.strength = THREE.MathUtils.lerp(
        this.bloomPass.strength, 
        0.36 + this.bloomIntensity * 2.5, 
        0.1
      );
      this.bloomIntensity *= Math.exp(-this.bloomDecay * dt);
    }
  }
}
