import * as THREE from 'three';
import { COLOR_THEME } from './theme.js';
import { gsap } from 'gsap';

export class ExplosionEngine {
  constructor(cubeSwarm) {
    this.cube = cubeSwarm;
  }

  // Calculate and apply explosive velocities to the 27 fragments
  triggerFracture(voxels, center) {
    voxels.forEach(v => {
      // Compute direct vector from explosion center
      const dir = v.pos.clone().sub(center);
      if (dir.lengthSq() < 0.0001) {
        dir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      } else {
        dir.normalize();
      }

      // Upward blast bias for cinematic float-out look
      dir.y += 0.25;
      dir.normalize();

      // Fracture velocity: outward explosion force
      const forceScale = 1.0;
      const speed = (4.0 + Math.random() * 9.0) * forceScale;
      v.vel = dir.clone().multiplyScalar(speed);

      // Random tumbling angular velocities (radians/sec)
      v.rotVel = new THREE.Vector3(
        (Math.random() - 0.5) * 8.0,
        (Math.random() - 0.5) * 8.0,
        (Math.random() - 0.5) * 8.0
      );
    });

    // Invoke Fracture Audio Hook if available
    this.onFracture();
  }

  // Dynamic shader-based shockwave ring expansion
  triggerShockwave(center, parentGroup) {
    if (!parentGroup) return;

    // Ring geometry covering expansion radius
    const geo = new THREE.RingGeometry(0.01, 12.0, 64);

    // Custom shader material for: White center flash -> Blue energy shell -> Purple outer fade
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uRadius: { value: 0.0 },
        uThickness: { value: 1.2 },
        uColorCenter: { value: new THREE.Color('#FFFFFF') }, // White flash
        uColorMid: { value: new THREE.Color('#00E5FF') },    // Electric Blue
        uColorOuter: { value: new THREE.Color('#8B5CF6') },  // Purple fade
        uOpacity: { value: 1.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        void main() {
          vUv = uv;
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform float uRadius;
        uniform float uThickness;
        uniform vec3 uColorCenter;
        uniform vec3 uColorMid;
        uniform vec3 uColorOuter;
        uniform float uOpacity;

        void main() {
          float dist = length(vPosition.xy);
          float edge0 = uRadius - uThickness;
          float edge1 = uRadius;

          // Compute ring brightness shell profile
          float ring = smoothstep(edge0, uRadius, dist) * (1.0 - smoothstep(uRadius, uRadius + uThickness, dist));

          // Interpolate white-blue-purple spectrum radially
          vec3 color = mix(uColorCenter, uColorMid, smoothstep(0.0, uRadius * 0.65, dist));
          color = mix(color, uColorOuter, smoothstep(uRadius * 0.65, uRadius + uThickness, dist));

          // Fade out based on radius scale
          float alpha = ring * uOpacity * (1.0 - smoothstep(1.5, 12.0, uRadius));

          gl_FragColor = vec4(color, alpha);
        }
      `
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(center);
    parentGroup.add(mesh);

    // Shockwave GSAP Animation Sequence
    const tl = gsap.timeline({
      onComplete: () => {
        parentGroup.remove(mesh);
        geo.dispose();
        mat.dispose();
      }
    });

    // Expand shockwave radius from 0 to 11 units
    tl.to(mat.uniforms.uRadius, {
      value: 11.0,
      duration: 1.4,
      ease: 'power2.out'
    });

    // Fade opacity out
    tl.to(mat.uniforms.uOpacity, {
      value: 0.0,
      duration: 1.1,
      ease: 'power2.in'
    }, '-=1.0');

    // Trigger Shockwave Audio Hook
    this.onShockwave();
  }

  // Trigger cracking sparks from seams
  triggerReactorSparks(subcubePos, normal, colorHex) {
    const col = new THREE.Color(colorHex);
    const count = Math.random() < 0.15 ? (isMobile() ? 1 : 2) : 0;
    if (count === 0) return;

    for (let i = 0; i < count; i++) {
      const vel = normal.clone()
        .add(new THREE.Vector3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5))
        .normalize()
        .multiplyScalar(3.0 + Math.random() * 6.0);
      
      const size = 0.8 + Math.random() * 1.5;
      this.cube.debris.spawn(subcubePos, vel, col, size);
    }
  }

  // ── PHASE 3 AUDIO HOOKS ───────────────────────────────────────────────────
  onFracture() {
    console.log('[Audio Hook] onFracture() triggered');
  }

  onShockwave() {
    console.log('[Audio Hook] onShockwave() triggered');
  }
}

function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    || window.innerWidth < 768;
}
