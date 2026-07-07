import * as THREE from 'three';

export class LivingUniverseLayer {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    const L1_COUNT = Math.floor(3000 * (window.currentDeviceProfile?.particleScale || 1.0));
    const L2_COUNT = Math.floor(1500 * (window.currentDeviceProfile?.particleScale || 1.0));
    const L3_COUNT = Math.floor(400 * (window.currentDeviceProfile?.particleScale || 1.0));
    const L4_COUNT = Math.floor(80 * (window.currentDeviceProfile?.particleScale || 1.0));
    this.particlesCount = L1_COUNT + L2_COUNT + L3_COUNT + L4_COUNT;

    this.geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particlesCount * 3);
    const colors = new Float32Array(this.particlesCount * 3);
    const sizes = new Float32Array(this.particlesCount);
    const phases = new Float32Array(this.particlesCount);
    const types = new Float32Array(this.particlesCount); // 1, 2, 3, or 4

    // Deep, mature cinematic color palette
    const colorPalette = [
      new THREE.Color('#ffffff'), // Pure white
      new THREE.Color('#b3e5fc'), // Ice blue
      new THREE.Color('#d1c4e9'), // Very soft purple
      new THREE.Color('#7a52b3')  // Deep muted purple
    ];

    let idx = 0;

    const addParticles = (count, type, zMin, zMax, sizeMin, sizeMax) => {
      for (let i = 0; i < count; i++) {
        // Wide Cartesian distribution for better cinematic depth parallax
        const x = (Math.random() - 0.5) * 350;
        const y = (Math.random() - 0.5) * 200;
        let z = zMin + Math.random() * (zMax - zMin);

        // Streaks randomly distributed in depth
        if (type === 4.0) {
           z = -150 + Math.random() * 200;
        }

        positions[idx * 3 + 0] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        let c;
        if (type === 4.0) {
           c = new THREE.Color('#6c88ff').lerp(new THREE.Color('#ffffff'), Math.random() * 0.5);
        } else if (type === 3.0) {
           c = new THREE.Color('#ffffff').lerp(new THREE.Color('#b3e5fc'), Math.random() * 0.3);
        } else {
           c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        }
        
        colors[idx * 3 + 0] = c.r;
        colors[idx * 3 + 1] = c.g;
        colors[idx * 3 + 2] = c.b;

        sizes[idx] = sizeMin + Math.random() * (sizeMax - sizeMin);
        phases[idx] = Math.random() * Math.PI * 2;
        types[idx] = type;
        
        idx++;
      }
    };

    // Layer 1: Distant space dust
    addParticles(L1_COUNT, 1.0, -350, -150, 0.5, 1.5);
    
    // Layer 2: Midground Constellations
    addParticles(L2_COUNT, 2.0, -150, -50, 1.2, 2.8);

    // Layer 3: Hero Foreground (Massive out of focus orbs)
    addParticles(L3_COUNT, 3.0, -20, 80, 4.0, 9.0);

    // Layer 4: Cinematic Streaks
    addParticles(L4_COUNT, 4.0, 0, 0, 15.0, 30.0);

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    this.geometry.setAttribute('aType', new THREE.BufferAttribute(types, 1));

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        pixelRatio: { value: window.devicePixelRatio || 1 }
      },
      vertexShader: `
        uniform float time;
        uniform float pixelRatio;
        attribute float aSize;
        attribute float aPhase;
        attribute float aType;
        
        varying vec3 vColor;
        varying float vAlpha;
        varying float vType;
        varying vec2 vUvScale;

        void main() {
          vColor = color;
          vType = aType;
          
          vec3 pos = position;
          
          // Phase 6: Subconscious slow drift by layer
          if (aType == 1.0) {
             pos.x += sin(time * 0.02 + aPhase) * 10.0;
             pos.y += cos(time * 0.015 + aPhase) * 10.0;
          } else if (aType == 2.0) {
             pos.x += sin(time * 0.04 + aPhase) * 15.0;
             pos.y += cos(time * 0.03 + aPhase) * 15.0;
          } else if (aType == 3.0) {
             // Foreground heroes drift faster for depth illusion
             pos.x += sin(time * 0.08 + aPhase) * 25.0;
             pos.y += cos(time * 0.06 + aPhase) * 25.0;
             pos.z += sin(time * 0.04 + aPhase) * 15.0;
          } else if (aType == 4.0) {
             // Energy streaks drift continuously horizontally
             float speed = 25.0;
             pos.x = mod(pos.x + time * speed + aPhase * 200.0, 450.0) - 225.0;
          }

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          
          // Cinematic Depth Attenuation
          float distAtten = 300.0 / length(mvPosition.xyz);
          
          if (aType == 4.0) {
             // Expand PointSize to allow UV stretching for wide streaks
             gl_PointSize = aSize * pixelRatio * distAtten * 6.0; 
             vUvScale = vec2(1.0, 18.0); // Compress Y drastically
          } else {
             gl_PointSize = aSize * pixelRatio * distAtten;
             vUvScale = vec2(1.0, 1.0);
          }
          
          // Twinkle logic
          float twinkle = sin(time * (0.8 + aType*0.3) + aPhase) * 0.5 + 0.5;
          
          // Strict opacity caps to ensure non-distracting background
          if (aType == 1.0) {
             vAlpha = 0.12 + twinkle * 0.24; 
          } else if (aType == 2.0) {
             vAlpha = 0.18 + twinkle * 0.36;
          } else if (aType == 3.0) {
             vAlpha = 0.06 + twinkle * 0.18; // Hero orbs are massive but ghost-like
          } else if (aType == 4.0) {
             vAlpha = 0.06 + twinkle * 0.12; 
          }
          
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vType;
        varying vec2 vUvScale;

        void main() {
          vec2 xy = (gl_PointCoord.xy - vec2(0.5)) * vUvScale + vec2(0.5);
          
          vec2 center = vec2(0.5, 0.5);
          float dist = length(xy - center);
          
          if (dist > 0.5) discard;
          
          float strength = 0.0;
          
          if (vType == 3.0) {
             // Extremely soft falloff for out-of-focus hero orbs
             strength = pow(1.0 - (dist * 2.0), 3.5);
          } else if (vType == 4.0) {
             // Streaks have harder core, soft edges
             strength = pow(1.0 - (dist * 2.0), 2.2);
          } else {
             // Standard stars
             strength = pow(1.0 - (dist * 2.0), 1.8);
          }
          
          gl_FragColor = vec4(vColor, vAlpha * strength);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.group.add(this.points);
  }

  update(time, delta) {
    this.material.uniforms.time.value = time;
    // Subconscious panning
    this.group.rotation.y = Math.sin(time * 0.015) * 0.025;
    this.group.rotation.x = Math.cos(time * 0.012) * 0.015;
  }
}
