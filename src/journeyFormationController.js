import * as THREE from 'three';
import { FormationCompressionHelper } from './formationCompressionHelper.js';

const PATH_NODES = [
  { id: 0, icon: 'seed',   x: -14, y: 12, z: -4 },
  { id: 1, icon: 'laptop', x:  14, y: 7.2, z: -0.8 },
  { id: 2, icon: 'data',   x: -14, y: 2.4, z: 2.4 },
  { id: 3, icon: 'trophy', x:  14, y: -2.4, z: 5.6 },
  { id: 4, icon: 'brain',  x: -14, y: -7.2, z: 8.8 },
  { id: 5, icon: 'rocket', x:  14, y: -12, z: 12 }
];

const COLORS = [
  '#32CD32', // 0: Seed (Green)
  '#00E5FF', // 1: Laptop (Cyan)
  '#00E5FF', // 2: Data (Cyan)
  '#FFD700', // 3: Trophy (Gold)
  '#C84BFF', // 4: Brain (Purple)
  '#FF6B6B'  // 5: Rocket (Red/Gold)
];

export class JourneyFormationController {
  constructor() {
    this.state = 'IDLE';
    this.formationProgress = 0.0;
    this.activationProgress = 0.0;
    this.dissolvingProgress = 0.0;
    this.journeyPoints = null;
    this.activeNodeIdx = 2; 
    
    // Save last known viewport to detect resize
    this.lastWidth = window.innerWidth;
    this.lastHeight = window.innerHeight;
  }

  setActiveNode(idx) {
    this.activeNodeIdx = idx;
  }

  getJourneyPoints(isMobile = false) {
    // If window resized, we must recompute bounds, so invalidate cache
    if (this.lastWidth !== window.innerWidth || this.lastHeight !== window.innerHeight) {
       this.journeyPoints = null;
       this.lastWidth = window.innerWidth;
       this.lastHeight = window.innerHeight;
    }
  
    if (this.journeyPoints) return this.journeyPoints;
    
    const pts = [];
    const scale = 1.0; // Base generation scale. Real scaling happens via bounding box.

    const curvePoints = PATH_NODES.map(n => new THREE.Vector3(n.x * scale, n.y * scale, n.z * scale));
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    
    this._buildRoad(pts, curve, scale, 1200);
    this._buildPlatforms(pts, scale, 600);
    
    // Icons are scaled back down to allow generous negative space
    this._buildIconSeed(pts, PATH_NODES[0], scale, 300);
    this._buildIconLaptop(pts, PATH_NODES[1], scale, 300);
    this._buildIconChart(pts, PATH_NODES[2], scale, 300);
    this._buildIconTrophy(pts, PATH_NODES[3], scale, 300);
    this._buildIconBrain(pts, PATH_NODES[4], scale, 300);
    this._buildIconRocket(pts, PATH_NODES[5], scale, 300);

    this.hubCenters = [];
    PATH_NODES.forEach(n => this.hubCenters.push(new THREE.Vector3(n.x * scale, n.y * scale, n.z * scale)));

    // Apply automatic bounding box scaling and viewport framing
    this._frameAndScaleToViewport(pts, this.hubCenters, isMobile);

    this.journeyPoints = pts;
    console.log(`[JourneyFormation] Generated ${pts.length} structured voxel points and framed to viewport.`);
    return this.journeyPoints;
  }

  _frameAndScaleToViewport(pts, hubCenters, isMobile) {
    if (pts.length === 0) return;

    // 1. Calculate Bounding Box
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const formationWidth = maxX - minX;
    const formationHeight = maxY - minY;
    const centerX = (minX + maxX) / 2.0;
    const centerY = (minY + maxY) / 2.0;

    // 2. Compute Viewport World Dimensions at Camera Z=30 (FOV 45)
    // The camera stays fixed globally. We are moving the points.
    const fov = 45;
    const cameraZ = 30; // distance from formation to camera
    const visibleHeight = 2 * Math.tan((fov / 2) * Math.PI / 180) * cameraZ;
    const visibleWidth = visibleHeight * (window.innerWidth / window.innerHeight);

    // 3. Define Usable Left Region (Exclude ~40% for the card on desktop)
    const cardWidthRatio = isMobile ? 0.0 : Math.min(500 / window.innerWidth, 0.40);
    const leftUsableRatio = 1.0 - cardWidthRatio;
    const usableWidth = visibleWidth * leftUsableRatio;

    // Center of the usable region in world space
    const leftCenterX = (-visibleWidth / 2.0) + (usableWidth / 2.0);

    // 4. Calculate Scale to fit (70% usable width, 70% usable height for negative space)
    const targetWidth = usableWidth * 0.70;
    const targetHeight = visibleHeight * 0.70; // Use visible height instead of usable for vertical space

    const scaleX = targetWidth / formationWidth;
    const scaleY = targetHeight / formationHeight;
    let finalScale = Math.min(scaleX, scaleY);

    // Apply 10-15% margin safety constraint
    finalScale *= 0.85;

    // 5. Apply Transformation (Scale and Translation)
    pts.forEach(p => {
      // Move to local origin, scale up, move to target viewport position
      p.x = (p.x - centerX) * finalScale + leftCenterX;
      p.y = (p.y - centerY) * finalScale; // Centered vertically
      p.z = p.z * finalScale; 
    });

    if (hubCenters) {
      hubCenters.forEach(p => {
        p.x = (p.x - centerX) * finalScale + leftCenterX;
        p.y = (p.y - centerY) * finalScale;
        p.z = p.z * finalScale; 
      });
    }
  }

  _addPt(pts, x, y, z, color, glow, isPath = false, pathT = 0, nodeIdx = -1) {
    const pt = new THREE.Vector3(x, y, z);
    pt.baseColor = new THREE.Color(color);
    pt.glowFactor = glow;
    pt.isPath = isPath;
    pt.pathT = pathT;
    pt.nodeIdx = nodeIdx;
    pts.push(pt);
  }

  _buildRoad(pts, curve, scale, targetCount) {
    const steps = 250;
    const width = 1.6 * scale; // Width 6-8 voxel units equivalent
    const layers = 4; // Thickness: 4-5 layers
    const layerOffset = 0.25 * scale;
    const pointsPerStep = Math.max(2, Math.floor(targetCount / (steps * layers))); // Ensure at least 2 points to avoid NaN division

    for(let i=0; i<=steps; i++) {
      const t = i / steps;
      const pos = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      
      for(let l=0; l<layers; l++) {
        const yBase = pos.y - 0.2 * scale - (l * layerOffset);
        
        for(let w=0; w<pointsPerStep; w++) {
          const xOff = pointsPerStep > 1 ? (w / (pointsPerStep - 1) - 0.5) * width : 0;
          const ptPos = pos.clone().add(right.clone().multiplyScalar(xOff));
          ptPos.y = yBase;
          
          const isTop = (l === 0);
          const isCenter = Math.abs(xOff) < 0.15 * scale;
          const isDash = (i % 8) < 4;
          const isEdge = Math.abs(xOff) > width * 0.4;
          
          let color = '#4A4F58'; // Soft light graphite surface
          let glow = 0.05; // Almost no bloom
          
          if (isTop) {
            if (isCenter && isDash) {
              color = '#111111'; // Dark charcoal dashed line
              glow = 0.0;
            } else if (isEdge) {
              color = '#2A2E36'; // Darker graphite edge, defining shape without glowing
              glow = 0.0; // None
            }
          }
          
          this._addPt(pts, ptPos.x, ptPos.y, ptPos.z, color, glow, true, t, -1);
        }
      }
    }
  }

  _buildPlatforms(pts, scale, targetCount) {
    const ptsPerHub = Math.floor(targetCount / PATH_NODES.length);
    const roadWidth = 1.6 * scale;
    const radius = roadWidth * 1.5; // Platform diameter 1.5x road width
    const layers = 2; // Platform height 2 layers
    const layerOffset = 0.2 * scale;
    
    PATH_NODES.forEach((node, idx) => {
      const center = new THREE.Vector3(node.x * scale, node.y * scale, node.z * scale);
      
      let created = 0;
      const rings = 4;
      for (let l=0; l<layers; l++) {
        const yBase = center.y + (l * layerOffset);
        const isTopLayer = l === (layers - 1);
        
        for (let r=1; r<=rings; r++) {
          const ringRad = (r / rings) * radius;
          const pointsInRing = Math.floor((r / rings) * (ptsPerHub / layers) * 1.8);
          
          for (let p=0; p<pointsInRing; p++) {
            if (created >= ptsPerHub) break;
            const theta = (p / pointsInRing) * Math.PI * 2;
            
            const x = center.x + Math.cos(theta) * ringRad;
            const z = center.z + Math.sin(theta) * ringRad;
            
            const isOuter = (r === rings);
            const color = (isTopLayer && isOuter) ? COLORS[idx] : '#2B2F37'; // Dark graphite center, glowing outer
            const glow = (isTopLayer && isOuter) ? 1.5 : 0.0; // Medium glow for outer ring, none for center
            
            this._addPt(pts, x, yBase, z, color, glow, false, 0, idx);
            created++;
          }
        }
      }
    });
  }

  // Icons scaled to balance hierarchy
  _buildIconSeed(pts, node, scale, targetCount) {
    const iScale = scale * 1.6;
    const center = new THREE.Vector3(node.x * scale, node.y * scale, node.z * scale);
    for(let i=0; i<80; i++) { // Dirt Base
      const rx = (Math.random()-0.5) * 1.0 * iScale;
      const rz = (Math.random()-0.5) * 1.0 * iScale;
      const ry = Math.random() * 0.6 * iScale;
      this._addPt(pts, center.x+rx, center.y+0.4*scale+ry, center.z+rz, '#5C4033', 0.8, false, 0, node.id);
    }
    for(let i=0; i<170; i++) { // Stem and Leaves
      const h = Math.random() * 1.4 * iScale;
      let rx = (Math.random()-0.5) * 0.15 * iScale;
      let color = '#32CD32';
      let glow = 1.5;
      if (h > 0.7 * iScale) { 
         const leafSide = Math.random() > 0.5 ? 1 : -1;
         rx = leafSide * Math.random() * 1.0 * iScale;
         glow = 2.5;
         color = '#7CFF6B';
      }
      this._addPt(pts, center.x+rx, center.y + 0.4*scale + 0.6*iScale + h, center.z, color, glow, false, 0, node.id);
    }
  }

  _buildIconLaptop(pts, node, scale, targetCount) {
    const iScale = scale * 1.5;
    const center = new THREE.Vector3(node.x * scale, node.y * scale, node.z * scale);
    for(let i=0; i<120; i++) { // Keyboard base
      const rx = (Math.random()-0.5) * 1.8 * iScale;
      const rz = (Math.random()-0.5) * 1.4 * iScale;
      this._addPt(pts, center.x+rx, center.y+0.4*scale+0.1*iScale, center.z+rz, '#AAAAAA', 0.8, false, 0, node.id);
    }
    for(let i=0; i<230; i++) { // Screen
      const rx = (Math.random()-0.5) * 1.8 * iScale;
      const ry = Math.random() * 1.4 * iScale;
      const isScreen = Math.abs(rx) < 0.7*iScale && ry > 0.2*iScale && ry < 1.2*iScale;
      const color = isScreen ? '#00E5FF' : '#444444';
      const glow = isScreen ? 3.0 : 0.5;
      this._addPt(pts, center.x+rx, center.y+0.4*scale+0.1*iScale+ry, center.z-0.7*iScale, color, glow, false, 0, node.id);
    }
  }

  _buildIconChart(pts, node, scale, targetCount) {
    const iScale = scale * 1.6;
    const center = new THREE.Vector3(node.x * scale, node.y * scale, node.z * scale);
    const bars = [0.8, 1.4, 2.0];
    bars.forEach((h, bIdx) => {
      const bx = (bIdx - 1) * 0.7 * iScale;
      for(let i=0; i<83; i++) {
        const rx = bx + (Math.random()-0.5) * 0.5 * iScale;
        const rz = (Math.random()-0.5) * 0.5 * iScale;
        const ry = Math.random() * h * iScale;
        this._addPt(pts, center.x+rx, center.y+0.4*scale+ry, center.z+rz, '#00E5FF', 2.0, false, 0, node.id);
      }
    });
  }

  _buildIconTrophy(pts, node, scale, targetCount) {
    const iScale = scale * 1.5;
    const center = new THREE.Vector3(node.x * scale, node.y * scale, node.z * scale);
    for(let i=0; i<450; i++) {
      const ry = Math.random() * 2.4 * iScale;
      let radius = 0.35 * iScale; 
      if (ry < 0.3 * iScale) radius = 0.7 * iScale; // base
      else if (ry > 0.7*iScale && ry < 1.8*iScale) radius = 0.9 * iScale; // cup body
      else if (ry >= 1.8*iScale) radius = 1.0 * iScale; // cup rim
      
      const theta = Math.random() * Math.PI * 2;
      let rx = Math.cos(theta) * radius;
      let rz = Math.sin(theta) * radius;
      
      if (ry > 0.9*iScale && ry < 1.6*iScale && Math.abs(Math.cos(theta)) > 0.8) {
        rx *= 1.6; // Handles
      }
      this._addPt(pts, center.x+rx, center.y+0.4*scale+ry, center.z+rz, '#FFD700', 2.2, false, 0, node.id);
    }
  }

  _buildIconBrain(pts, node, scale, targetCount) {
    const iScale = scale * 1.5;
    const center = new THREE.Vector3(node.x * scale, node.y * scale, node.z * scale);
    for(let i=0; i<450; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const r = 1.2 * iScale + (Math.sin(theta*5)*0.15*iScale) + (Math.sin(phi*5)*0.15*iScale); // Bumps
      
      const rx = r * Math.sin(phi) * Math.cos(theta);
      const ry = r * Math.sin(phi) * Math.sin(theta) + 1.4 * iScale;
      const rz = r * Math.cos(phi);
      
      const lobeGap = Math.abs(rx) < 0.15 * iScale ? 0 : 1;
      if (lobeGap && ry > 0.3*iScale) {
        this._addPt(pts, center.x+rx*1.2, center.y+0.4*scale+ry, center.z+rz, '#C84BFF', 2.0, false, 0, node.id);
      }
    }
  }

  _buildIconRocket(pts, node, scale, targetCount) {
    const iScale = scale * 1.5;
    const center = new THREE.Vector3(node.x * scale, node.y * scale, node.z * scale);
    for(let i=0; i<450; i++) {
      const ry = Math.random() * 3.0 * iScale;
      let radius = 0.6 * iScale;
      let color = '#FFFFFF';
      let glow = 1.0;
      
      if (ry < 0.6 * iScale) { // Engine exhaust
        radius = 0.5 * iScale;
        color = '#FF6B6B';
        glow = 3.0;
      } else if (ry > 2.2 * iScale) { // Nose cone
        radius = (3.0 * iScale - ry) * 0.9;
        color = '#FFD700';
        glow = 2.0;
      }
      
      const theta = Math.random() * Math.PI * 2;
      let rx = Math.cos(theta) * radius;
      let rz = Math.sin(theta) * radius;
      
      if (ry > 0.6 * iScale && ry < 1.2 * iScale && (theta < 0.6 || Math.abs(theta - Math.PI) < 0.6)) {
        rx *= 2.2; // Fins
        color = '#00E5FF';
        glow = 1.5;
      }
      
      this._addPt(pts, center.x+rx, center.y+0.4*scale+ry, center.z+rz, color, glow, false, 0, node.id);
    }
  }

  getVoxelTarget(voxel, idx, time) {
    const pts = this.getJourneyPoints();
    if (!pts || pts.length === 0) return voxel.pos.clone();

    const targetPt = pts[idx % pts.length];
    
    let waveDelay = 0;
    if (targetPt.isPath) waveDelay = targetPt.pathT * 0.5;
    else if (targetPt.nodeIdx !== -1) waveDelay = (targetPt.nodeIdx / PATH_NODES.length) * 0.5;

    let localProgress = THREE.MathUtils.clamp(
      (this.formationProgress - waveDelay) / (1.0 - waveDelay),
      0.0, 1.0
    );

    let eased = 0;
    if (localProgress > 0) {
      eased = localProgress * localProgress * (3 - 2 * localProgress);
    }

    return FormationCompressionHelper.getCompressedPosition(voxel.pos, targetPt, eased, localProgress);
  }

  update(voxels, scrollProgress, time, dt, hf = 0) {
    const formStart  = 0.00;
    const formEnd    = 0.35;
    const showStart  = 0.35;
    const showEnd    = 0.75;
    const dissStart  = 0.75;
    const dissEnd    = 1.00;

    if (scrollProgress < formStart + 0.001) {
      this.state = 'IDLE';
      this.formationProgress = 0.0;
      this.activationProgress = 0.0;
      this.dissolvingProgress = 0.0;
    } else if (scrollProgress < formEnd) {
      this.state = 'FORMING';
      this.formationProgress = THREE.MathUtils.clamp(
        (scrollProgress - formStart) / (formEnd - formStart), 0, 1
      );
      this.activationProgress = 0.0;
      this.dissolvingProgress = 0.0;
    } else if (scrollProgress < showEnd) {
      this.state = 'ACTIVE';
      this.formationProgress = 1.0;
      this.activationProgress = THREE.MathUtils.clamp(
        (scrollProgress - showStart) / (showEnd - showStart), 0, 1
      );
      this.dissolvingProgress = 0.0;
    } else {
      this.state = 'DISSOLVING';
      this.formationProgress = 1.0;
      this.activationProgress = 1.0;
      this.dissolvingProgress = THREE.MathUtils.clamp(
        (scrollProgress - dissStart) / (dissEnd - dissStart), 0, 1
      );
    }
  }

  getVoxelColor(idx, time, voxel) {
    const pts = this.getJourneyPoints();
    if (!pts || pts.length === 0) return new THREE.Color('#FFFFFF');
  
    const targetPt = pts[idx % pts.length];
    
    // Explicit base color set by generators
    let col = targetPt.baseColor.clone();
    
    // Visual Hierarchy adjustments
    if (targetPt.isPath) {
      // Path should look like a premium elegant road, not a glowing energy ribbon.
      // It remains fully visible at all times, relying purely on its assigned material colors.
      if (targetPt.glowFactor > 0) {
         col.multiplyScalar(1.0 + targetPt.glowFactor);
      }
    } else {
      // It's a platform or icon
      const isActive = targetPt.nodeIdx === this.activeNodeIdx;
      
      if (isActive) {
        // Active should be brightest
        col.multiplyScalar(targetPt.glowFactor * 1.6 + 0.4 * Math.sin(time * 4));
      } else {
        // Inactive nodes dim down (platforms and icons)
        col.multiplyScalar(targetPt.glowFactor * 0.4);
      }
    }

    if (this.state === 'FORMING') {
      let progress = this.formationProgress;
      if (progress < 0.25) {
        const compProg = progress / 0.25;
        const flashIntensity = 1.0 + compProg * 3.0;
        col.lerp(new THREE.Color('#FFFFFF'), compProg * 0.8).multiplyScalar(flashIntensity);
      }
    }
    
    return col;
  }
}
