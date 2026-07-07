import * as THREE from 'three';

export class FormationCompressionHelper {
  /**
   * Applies a cinematic compression effect to a voxel's position during early formation.
   * Nearby voxels drift inward, cloud radius contracts by 20-30%, smoothly.
   * 
   * @param {THREE.Vector3} voxelPos - The current organic cloud position of the voxel.
   * @param {THREE.Vector3} targetPos - The final formation target position.
   * @param {number} easedProgress - The current eased morph progress (0.0 to 1.0).
   * @param {number} localProgress - The raw, un-eased local progress for this voxel (0.0 to 1.0).
   * @param {THREE.Vector3} [center] - The center of the formation (defaults to 0,0,0).
   * @returns {THREE.Vector3} The computed position mixing compression and formation morph.
   */
  static getCompressedPosition(voxelPos, targetPos, easedProgress, localProgress, center = new THREE.Vector3(0, 0, 0)) {
    // V2: Compression duration 20-25% (set to 22%)
    const COMPRESSION_END = 0.22;
    
    // If we're past the compression phase, just do the standard smooth lerp
    if (localProgress >= COMPRESSION_END || localProgress <= 0.0) {
        return targetPos.clone().lerp(voxelPos, 1.0 - easedProgress);
    }
    
    // Calculate compression phase (0.0 -> 1.0 -> 0.0 within the window)
    // We want a fast inward pull, tension hold, then explosive release into formation
    const pullInRatio = 0.45;
    let compressionIntensity = 0;
    
    if (localProgress < COMPRESSION_END * pullInRatio) {
        // Pull inward rapidly with strong exponential attraction
        compressionIntensity = localProgress / (COMPRESSION_END * pullInRatio);
        compressionIntensity = Math.pow(compressionIntensity, 2.5);
    } else {
        // Hold tension and then ramp down snappily for release
        const releaseLocal = (localProgress - (COMPRESSION_END * pullInRatio)) / (COMPRESSION_END * (1.0 - pullInRatio));
        compressionIntensity = 1.0 - Math.pow(releaseLocal, 3.5); 
    }
    
    // V2: Target contraction 35-45% (set to 40%)
    const maxContraction = 0.40;
    
    // V2: Pre-formation tension (visible energy build-up / high-frequency jitter)
    // Proportional to compression intensity
    const tensionJitter = 0.18 * compressionIntensity;
    const timeFactor = performance.now() * 0.025; // Fast vibration
    const jitterX = Math.sin(timeFactor + voxelPos.y * 12) * tensionJitter;
    const jitterY = Math.cos(timeFactor + voxelPos.z * 12) * tensionJitter;
    const jitterZ = Math.sin(timeFactor + voxelPos.x * 12) * tensionJitter;
    const jitterVec = new THREE.Vector3(jitterX, jitterY, jitterZ);

    // Stronger inward attraction with a slight energetic twist
    const spiralAngle = compressionIntensity * Math.PI * 0.35; 
    const cosS = Math.cos(spiralAngle);
    const sinS = Math.sin(spiralAngle);
    
    const dx = voxelPos.x - center.x;
    const dz = voxelPos.z - center.z;
    const twistedX = center.x + dx * cosS - dz * sinS;
    const twistedZ = center.z + dx * sinS + dz * cosS;
    const twistedPos = new THREE.Vector3(twistedX, voxelPos.y, twistedZ);
    
    // Apply contraction and jitter tension
    const contractedVoxelPos = twistedPos.clone()
        .lerp(center, compressionIntensity * maxContraction)
        .add(jitterVec);
    
    // Standard lerp between this new contracted position and the target formation position
    return targetPos.clone().lerp(contractedVoxelPos, 1.0 - easedProgress);
  }
}
