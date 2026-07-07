import * as THREE from 'three';

export class CubePhysics {
  constructor() {
    this.drag = 0.55;       // Velocity decay factor (dampens explosion speed)
    this.rotDrag = 0.45;    // Rotation velocity decay factor
    this.noiseScale = 0.4;  // Swarm drift noise amplitude
  }

  // Initialize velocity and angular velocity for explosion
  explode(voxels, center, forceScale = 1.0) {
    voxels.forEach(v => {
      // Direct vector from explosion center
      const dir = v.pos.clone().sub(center);
      if (dir.lengthSq() < 0.0001) {
        dir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      } else {
        dir.normalize();
      }

      // Add a slight upward blast bias for cinematic effect
      dir.y += 0.22;
      dir.normalize();

      // Physics velocities: controlled outward blast
      const speed = (3.5 + Math.random() * 8.5) * forceScale;
      v.vel = dir.clone().multiplyScalar(speed);
      
      // Random angular velocity
      v.rotVel = new THREE.Vector3(
        (Math.random() - 0.5) * 10.0 * forceScale,
        (Math.random() - 0.5) * 10.0 * forceScale,
        (Math.random() - 0.5) * 10.0 * forceScale
      );
    });
  }

  // Physics updates
  update(voxels, dt, state, time) {
    voxels.forEach((v, idx) => {
      // 1. Position integration
      v.pos.addScaledVector(v.vel, dt);

      // 2. Rotation integration
      v.rot.addScaledVector(v.rotVel, dt);

      // 3. Apply friction drag (velocities slow down to float comfortably)
      v.vel.multiplyScalar(Math.exp(-this.drag * dt));
      v.rotVel.multiplyScalar(Math.exp(-this.rotDrag * dt));

      // 4. In VOXEL_CLOUD state, add gentle floating turbulence
      if (state === 'VOXEL_CLOUD') {
        const driftSpeed = 0.7;
        const driftAmp = 0.055;
        const t = time * driftSpeed + idx * 0.12;
        v.pos.x += Math.sin(t) * driftAmp * dt;
        v.pos.y += Math.cos(t * 0.82) * driftAmp * dt;
        v.pos.z += Math.sin(t * 1.14) * driftAmp * dt;
        
        // Very slow random tumbling rotation
        v.rot.x += 0.08 * Math.sin(t * 0.4) * dt;
        v.rot.y += 0.08 * Math.cos(t * 0.3) * dt;
      }
    });
  }
}
