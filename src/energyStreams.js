import * as THREE from 'three';

export class EnergyStreamsManager {
  constructor(scene) {
    this.scene = scene;
    this.maxStreams = 150;
    
    // Use LineSegments for high performance (1 draw call for all streams)
    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.maxStreams * 6); // 2 vertices per line (head, tail)
    this.colors = new Float32Array(this.maxStreams * 6);
    this.alphas = new Float32Array(this.maxStreams * 2);
    
    this.streamsData = [];
    
    for (let i = 0; i < this.maxStreams; i++) {
        this.streamsData.push({
            active: false,
            life: 0,
            startPos: new THREE.Vector3(),
            endPos: new THREE.Vector3(),
            color: new THREE.Color()
        });
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader: `
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.01) discard;
          gl_FragColor = vec4(vColor, vAlpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    this.lines = new THREE.LineSegments(this.geometry, this.material);
    this.scene.add(this.lines);
  }

  spawnStream(from, to, colorHex = '#00f0ff') {
    let stream = null;
    let idx = -1;
    for (let i = 0; i < this.maxStreams; i++) {
        if (!this.streamsData[i].active) {
            stream = this.streamsData[i];
            idx = i;
            break;
        }
    }
    
    if (stream) {
        stream.active = true;
        stream.life = 1.0; 
        stream.startPos.copy(from);
        stream.endPos.copy(to);
        stream.color.set(colorHex);
        
        const i6 = idx * 6;
        const i2 = idx * 2;
        
        this.positions[i6] = from.x; this.positions[i6+1] = from.y; this.positions[i6+2] = from.z;
        this.positions[i6+3] = to.x; this.positions[i6+4] = to.y; this.positions[i6+5] = to.z;
        
        this.colors[i6] = stream.color.r; this.colors[i6+1] = stream.color.g; this.colors[i6+2] = stream.color.b;
        this.colors[i6+3] = stream.color.r; this.colors[i6+4] = stream.color.g; this.colors[i6+5] = stream.color.b;
        
        this.alphas[i2] = 0.0;
        this.alphas[i2+1] = 0.0;
    }
  }

  // Intensity should be driven by the compression progress from swarm.js
  update(deltaTime, time, intensity) {
    // Randomly spawn streams during high intensity (compression phase)
    if (intensity > 0.05 && Math.random() < intensity * 2.0) {
        // Spawn from random outer radius converging towards the core
        const radius = 15 + Math.random() * 25;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        
        const from = new THREE.Vector3(
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.sin(phi) * Math.sin(theta) + 2.0, // Slight vertical offset to match core
            radius * Math.cos(phi)
        );
        const to = new THREE.Vector3(0, 2.0, 0); // Center of the swarm core
        
        const c = Math.random() > 0.5 ? '#00f0ff' : '#ffffff';
        this.spawnStream(from, to, c);
    }

    let needsUpdate = false;

    for (let i = 0; i < this.maxStreams; i++) {
        const stream = this.streamsData[i];
        if (stream.active) {
            stream.life -= deltaTime * (1.5 + Math.random() * 1.0); // Variable speed
            if (stream.life <= 0) {
                stream.active = false;
                this.alphas[i * 2] = 0;
                this.alphas[i * 2 + 1] = 0;
                needsUpdate = true;
            } else {
                const progress = 1.0 - stream.life;
                const trailLength = 0.25;
                const headProgress = progress;
                const tailProgress = Math.max(0, progress - trailLength);
                
                const headPos = stream.startPos.clone().lerp(stream.endPos, headProgress);
                const tailPos = stream.startPos.clone().lerp(stream.endPos, tailProgress);
                
                const i6 = i * 6;
                this.positions[i6] = headPos.x; this.positions[i6+1] = headPos.y; this.positions[i6+2] = headPos.z;
                this.positions[i6+3] = tailPos.x; this.positions[i6+4] = tailPos.y; this.positions[i6+5] = tailPos.z;
                
                let alpha = Math.sin(progress * Math.PI); // Fade in and out
                
                const i2 = i * 2;
                this.alphas[i2] = alpha * 0.8; // head
                this.alphas[i2+1] = 0.0; // tail fades to 0
                
                needsUpdate = true;
            }
        }
    }

    if (needsUpdate) {
        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.aAlpha.needsUpdate = true;
    }
  }
}
