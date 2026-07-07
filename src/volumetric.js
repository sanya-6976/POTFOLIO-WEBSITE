import * as THREE from 'three';

export class VolumetricLight {
  constructor(color = '#3b82f6', intensity = 0.6) {
    this.color = new THREE.Color(color);
    this.intensity = intensity;
    this.mesh = null;
    
    this.init();
  }

  init() {
    // A cone representing the light shaft
    const height = 24;
    const radiusBottom = 7;
    const geometry = new THREE.ConeGeometry(radiusBottom, height, 64, 16, true);
    
    // Shift geometry so the apex is at the origin (pivot point)
    geometry.translate(0, -height / 2, 0);
    // Rotate so it points along local axis correctly if needed
    
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: this.color },
        uIntensity: { value: this.intensity },
        uConeHeight: { value: height },
        uRadiusBottom: { value: radiusBottom }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        uniform float uConeHeight;
        uniform float uRadiusBottom;
        uniform float uTime;
        
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        // Simple pseudo-noise based on sine waves to simulate dust interference
        float getNoise(vec2 uv) {
          float n = sin(uv.x * 3.0 + uTime * 0.4) * cos(uv.y * 2.0 - uTime * 0.3);
          n += sin(uv.y * 5.0 + uTime * 0.7) * cos(uv.x * 4.0 - uTime * 0.5) * 0.5;
          return n * 0.5 + 0.5;
        }
        
        void main() {
          // 1. Vertical attenuation (fades out as it goes down the cone)
          // vPosition.y goes from 0 (apex) to -uConeHeight (base)
          float verticalFade = 1.0 - (-vPosition.y / uConeHeight);
          verticalFade = clamp(verticalFade, 0.0, 1.0);
          verticalFade = pow(verticalFade, 2.0); // sharp falloff near base
          
          // 2. Radial attenuation (fades near the cone edge)
          // Compute distance from central vertical axis
          float distFromAxis = length(vPosition.xz);
          // Max radius at this height
          float maxRadius = (-vPosition.y / uConeHeight) * uRadiusBottom;
          float radialFade = 1.0 - (distFromAxis / (maxRadius + 0.01));
          radialFade = clamp(radialFade, 0.0, 1.0);
          radialFade = pow(radialFade, 1.5);
          
          // 3. Rim/Fresnel lighting (fades when looking directly at edges)
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          float rim = 1.0 - abs(dot(normal, viewDir));
          rim = smoothstep(0.0, 1.0, rim);
          
          // 4. Moving dust light rays texture
          vec2 noiseUv = vec2(vPosition.x * 0.15, vPosition.y * 0.08);
          float dustRays = getNoise(noiseUv);
          dustRays = mix(0.4, 1.0, dustRays);
          
          // Combine factors
          float finalOpacity = verticalFade * radialFade * rim * dustRays * uIntensity;
          
          gl_FragColor = vec4(uColor, finalOpacity);
        }
      `
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
  }

  update(time) {
    if (this.material) {
      this.material.uniforms.uTime.value = time;
    }
  }
}
