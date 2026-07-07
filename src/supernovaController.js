import * as THREE from 'three';

export class SupernovaController {
  constructor() {
    this.supernovaIntensity = 0.0;
  }

  // Calculates the supernova outward displacement for a voxel
  getSupernovaDisplacement(voxel, idx, progress, time) {
    // progress scales 0.0 to 1.0 during the Supernova stage (clamped progress 0.80 to 0.90)
    if (progress <= 0.001) return new THREE.Vector3(0, 0, 0);

    const dir = voxel.pos.clone().normalize();
    // Add radial noise for organic feeling
    const seed = idx * 0.15 + time * 3.5;
    const noise = 0.8 + 0.4 * Math.sin(seed);
    
    // Outward displacement amplitude
    const amplitude = progress * 4.8 * noise;
    const displacement = dir.multiplyScalar(amplitude);

    // Apply secondary orbital twist around Z axis during expansion
    const twistAngle = progress * Math.PI * 0.4 * (idx % 2 === 0 ? 1 : -1);
    const cosA = Math.cos(twistAngle);
    const sinA = Math.sin(twistAngle);

    const rx = displacement.x * cosA - displacement.y * sinA;
    const ry = displacement.x * sinA + displacement.y * cosA;
    displacement.x = rx;
    displacement.y = ry;

    return displacement;
  }
}
