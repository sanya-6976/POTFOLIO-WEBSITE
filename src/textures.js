import * as THREE from 'three';

// Procedurally generate high-tech textures using HTML Canvas
class TextureGenerator {
  // Generate a glowing energetic texture for Center Hubs
  createHubTexture(colorHex) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Clear background (completely transparent)
    ctx.clearRect(0, 0, size, size);

    const center = size / 2;

    // 1. Core radial gradient glow
    const grad = ctx.createRadialGradient(center, center, 0, center, center, center * 0.7);
    grad.addColorStop(0, colorHex);
    grad.addColorStop(0.35, hexToRgba(colorHex, 0.45));
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // 2. High-tech circular rings
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 3;
    
    // Outer thin solid ring
    ctx.beginPath();
    ctx.arc(center, center, 80, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright pulsing ring
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(center, center, 60, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Central crosshair indicator
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Horizontal lines
    ctx.moveTo(center - 15, center);
    ctx.lineTo(center - 5, center);
    ctx.moveTo(center + 5, center);
    ctx.lineTo(center + 15, center);
    // Vertical lines
    ctx.moveTo(center, center - 15);
    ctx.lineTo(center, center - 5);
    ctx.moveTo(center, center + 5);
    ctx.lineTo(center, center + 15);
    ctx.stroke();

    // Small central glowing dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(center, center, 3, 0, Math.PI * 2);
    ctx.fill();

    // Create Three.js texture
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  // Generate a technical digital frame texture for Preview Cubes
  createPreviewTexture(colorHex) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Clear background
    ctx.clearRect(0, 0, size, size);

    const center = size / 2;
    const padding = 16;
    const bounds = size - padding * 2;

    // Subtle background tint
    ctx.fillStyle = hexToRgba(colorHex, 0.05);
    ctx.fillRect(padding, padding, bounds, bounds);

    // 1. Digital corner brackets (Sci-Fi framing)
    ctx.strokeStyle = hexToRgba(colorHex, 0.7);
    ctx.lineWidth = 2;
    const bracketLen = 20;

    // Top-Left
    ctx.beginPath();
    ctx.moveTo(padding + bracketLen, padding);
    ctx.lineTo(padding, padding);
    ctx.lineTo(padding, padding + bracketLen);
    ctx.stroke();

    // Top-Right
    ctx.beginPath();
    ctx.moveTo(size - padding - bracketLen, padding);
    ctx.lineTo(size - padding, padding);
    ctx.lineTo(size - padding, padding + bracketLen);
    ctx.stroke();

    // Bottom-Left
    ctx.beginPath();
    ctx.moveTo(padding + bracketLen, size - padding);
    ctx.lineTo(padding, size - padding);
    ctx.lineTo(padding, size - padding - bracketLen);
    ctx.stroke();

    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(size - padding - bracketLen, size - padding);
    ctx.lineTo(size - padding, size - padding);
    ctx.lineTo(size - padding, size - padding - bracketLen);
    ctx.stroke();

    // 2. Dashed preview circle in the middle
    ctx.strokeStyle = hexToRgba(colorHex, 0.45);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]); // Dashed ring
    ctx.beginPath();
    ctx.arc(center, center, 45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]); // Reset dash

    // 3. Grid of indicator dots
    ctx.fillStyle = hexToRgba(colorHex, 0.4);
    const dotCoords = [
      [center - 50, center - 50],
      [center + 50, center - 50],
      [center - 50, center + 50],
      [center + 50, center + 50]
    ];
    dotCoords.forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Small central dot
    ctx.fillStyle = hexToRgba(colorHex, 0.6);
    ctx.beginPath();
    ctx.arc(center, center, 3, 0, Math.PI * 2);
    ctx.fill();

    // Create Three.js texture
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  // Generate a specialized texture for interactive Project Face previews
  createProjectTexture(colorHex, title) {
    return this.createContentTexture(colorHex, title, 'project');
  }

  // Unified content texture factory for all face types
  createContentTexture(colorHex, title, type) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const center = size / 2;
    const padding = 14;
    const bounds = size - padding * 2;

    // Rich dark screen backing with subtle color tint
    ctx.fillStyle = '#060609';
    ctx.fillRect(padding, padding, bounds, bounds);

    // Inner tint glow from face color
    const tintGrad = ctx.createRadialGradient(center, center, 0, center, center, center * 0.9);
    tintGrad.addColorStop(0, hexToRgba(colorHex, 0.15));
    tintGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tintGrad;
    ctx.fillRect(padding, padding, bounds, bounds);

    // Corner brackets — fully visible, sharp
    ctx.strokeStyle = hexToRgba(colorHex, 0.95);
    ctx.lineWidth = 2.5;
    const bl = 18;
    const p = padding;
    ctx.beginPath();
    ctx.moveTo(p + bl, p); ctx.lineTo(p, p); ctx.lineTo(p, p + bl);
    ctx.moveTo(size - p - bl, p); ctx.lineTo(size - p, p); ctx.lineTo(size - p, p + bl);
    ctx.moveTo(p + bl, size - p); ctx.lineTo(p, size - p); ctx.lineTo(p, size - p - bl);
    ctx.moveTo(size - p - bl, size - p); ctx.lineTo(size - p, size - p); ctx.lineTo(size - p, size - p - bl);
    ctx.stroke();

    // Border rectangle
    ctx.strokeStyle = hexToRgba(colorHex, 0.25);
    ctx.lineWidth = 1;
    ctx.strokeRect(padding + 4, padding + 4, bounds - 8, bounds - 8);

    // Category Header Label at Top (e.g. PROJECT, SKILLSET, CONNECT)
    const categoryNames = {
      project:     'PROJECT',
      skill:       'SKILLSET',
      achievement: 'ACHIEVEMENT',
      about:       'PROFILE',
      gallery:     'MEMORY',
      contact:     'CONNECT',
      experience:  'EXPERIENCE'
    };
    const categoryText = categoryNames[type] || type.toUpperCase();
    ctx.fillStyle = colorHex;
    ctx.font = 'bold 9.5px "Space Grotesk", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(categoryText, center, 36);

    // Type-specific center icon — large and bright
    const icons = {
      project:     '⧉',
      skill:       '</>',
      achievement: '🏆',
      about:       '👤',
      gallery:     '⬢',
      contact:     '✉',
      experience:  '🧬'
    };

    // Icon glow behind it
    const iconGlow = ctx.createRadialGradient(center, center - 10, 0, center, center - 10, 40);
    iconGlow.addColorStop(0, hexToRgba(colorHex, 0.35));
    iconGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = iconGlow;
    ctx.fillRect(center - 45, center - 50, 90, 90);

    ctx.fillStyle = hexToRgba(colorHex, 0.95);
    if (type === 'skill') {
      ctx.font = 'bold 36px "Space Grotesk", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('</>', center, center - 10);
    } else {
      const icon = icons[type] || '◈';
      ctx.font = '600 44px "Segoe UI Symbol", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, center, center - 10);
    }

    // Horizontal divider line below icon
    ctx.strokeStyle = hexToRgba(colorHex, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p + 24, center + 22); ctx.lineTo(size - p - 24, center + 22);
    ctx.stroke();

    // Title text at bottom — fully readable
    if (title) {
      const displayTitle = title.length > 13 ? title.substring(0, 11) + '…' : title;
      ctx.fillStyle = 'rgba(255,255,255,0.98)';
      ctx.font = 'bold 12.5px "Outfit", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(displayTitle.toUpperCase(), center, size - 36);

      // Accent underline — wider, more visible
      ctx.fillStyle = colorHex;
      ctx.fillRect(center - 28, size - 24, 56, 2);

      // Dot indicator below underline
      ctx.fillStyle = hexToRgba(colorHex, 0.8);
      ctx.beginPath();
      ctx.arc(center, size - 15, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  createAmberGraphiteTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const padding = 12;
    const bounds = size - padding * 2;

    // Dark graphite metallic backing
    ctx.fillStyle = '#111113';
    ctx.fillRect(padding, padding, bounds, bounds);

    // Inner gradient for metal sheen
    const grad = ctx.createLinearGradient(padding, padding, size - padding, size - padding);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.4)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
    ctx.fillStyle = grad;
    ctx.fillRect(padding, padding, bounds, bounds);

    // Amber glowing edge line
    ctx.strokeStyle = '#ff6b00'; // Glowing Amber
    ctx.lineWidth = 6;
    ctx.strokeRect(padding + 3, padding + 3, bounds - 6, bounds - 6);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  createShellSageScreen() {
    const width = 512;
    const height = 512;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Terminal dark green-black background
    ctx.fillStyle = '#020703';
    ctx.fillRect(0, 0, width, height);

    // Grid lines for high tech feel
    ctx.strokeStyle = 'rgba(0, 255, 100, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Terminal header bar
    ctx.fillStyle = '#051808';
    ctx.fillRect(0, 0, width, 40);
    ctx.strokeStyle = '#00ff66';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(width, 40);
    ctx.stroke();

    // Terminal window buttons
    ctx.fillStyle = '#ff5f56';
    ctx.beginPath(); ctx.arc(20, 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffbd2e';
    ctx.beginPath(); ctx.arc(36, 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#27c93f';
    ctx.beginPath(); ctx.arc(52, 20, 6, 0, Math.PI * 2); ctx.fill();

    // Terminal title
    ctx.fillStyle = '#00ff66';
    ctx.font = 'bold 12px "Space Grotesk", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHELL-SAGE v1.0.4 - SECURE TERMINAL', 80, 22);

    // Text content
    ctx.font = '13px "Space Grotesk", monospace';
    ctx.fillStyle = '#00ff66';
    
    const lines = [
      'user@sage:~$ shellsage --query "deploy_status"',
      '>> Querying telemetry data cluster [OK]',
      '>> Found 3 active clusters, 1 warning state.',
      '',
      'ANALYSIS REPORT - CLUSTER: K8S-PROD-01',
      '----------------------------------------',
      'CPU LOAD  [████████████░░░░] 74%',
      'MEMORY    [████████████████░] 92% (CRITICAL)',
      'DISK I/O  [████░░░░░░░░░░░░] 24%',
      '',
      'WARNING: Pod memory limits exceeded on Node 4B.',
      'ACTION REQUIRED: Scale deployment replica sets.',
      '',
      'user@sage:~$ shellsage --execute "scale rs/api-pod -n dev --replicas=5"',
      '>> Executing scale command...',
      '>> Target deployment scaled successfully.',
      '>> Resource utilization balanced.',
      'user@sage:~$ █'
    ];

    let yOffset = 70;
    lines.forEach((line) => {
      if (line.startsWith('user@')) {
        ctx.fillStyle = '#00ffd8';
      } else if (line.startsWith('>>') || line.includes('balanced') || line.includes('successfully')) {
        ctx.fillStyle = '#a8ffd5';
      } else if (line.startsWith('WARNING:') || line.includes('CRITICAL')) {
        ctx.fillStyle = '#ff6b00';
      } else {
        ctx.fillStyle = '#00ff66';
      }
      ctx.fillText(line, 25, yOffset);
      yOffset += 22;
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  createRiskEngineScreen() {
    const width = 512;
    const height = 512;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Dark red-black background
    ctx.fillStyle = '#090202';
    ctx.fillRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = 'rgba(255, 50, 50, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Header bar
    ctx.fillStyle = '#1c0505';
    ctx.fillRect(0, 0, width, 40);
    ctx.strokeStyle = '#ff3c00';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(width, 40); ctx.stroke();

    // Title
    ctx.fillStyle = '#ff3c00';
    ctx.font = 'bold 12px "Space Grotesk", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('ML RISK ENGINE - TRANSACTION TELEMETRY', 25, 22);

    // Live indicators in top right
    ctx.fillStyle = '#ff3c00';
    ctx.font = '10px "Space Grotesk", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('LIVE STREAM FEED', width - 25, 22);
    ctx.textAlign = 'left'; // Reset

    // Metrics panel on left
    ctx.fillStyle = '#ffffff';
    ctx.font = '11px "Space Grotesk", monospace';
    ctx.fillText('RISK ASSESSMENT METRICS:', 25, 75);

    const metrics = [
      { label: 'FRAUD INDEX', val: '0.942', status: 'CRITICAL', color: '#ff3c00' },
      { label: 'ANOMALY DETECTED', val: 'TRUE', status: 'ALERT', color: '#ff6b00' },
      { label: 'THREAT CLASS', val: 'BOTNET-REPLAY', status: 'ID-BLOCKED', color: '#ff3c00' },
      { label: 'SYS_LATENCY', val: '4.2ms', status: 'NORMAL', color: '#00ff66' }
    ];

    let yOffset = 105;
    metrics.forEach(m => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillText(m.label, 25, yOffset);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(m.val, 150, yOffset);
      ctx.fillStyle = m.color;
      ctx.fillText(`[ ${m.status} ]`, 220, yOffset);
      yOffset += 26;
    });

    // Draw a visual risk map / line chart on the right/bottom
    // Chart box
    const cx = 310;
    const cy = 65;
    const cw = 177;
    const ch = 150;
    ctx.strokeStyle = 'rgba(255, 60, 0, 0.2)';
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = 'rgba(255, 60, 0, 0.03)';
    ctx.fillRect(cx, cy, cw, ch);

    // Plot line chart
    ctx.strokeStyle = '#ff3c00';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy + ch - 15);
    const dataPoints = [20, 45, 30, 85, 60, 110, 95, 140, 130];
    const step = cw / (dataPoints.length - 1);
    for (let i = 0; i < dataPoints.length; i++) {
      ctx.lineTo(cx + i * step, cy + ch - dataPoints[i]);
    }
    ctx.stroke();

    // Chart text
    ctx.fillStyle = '#ff6b00';
    ctx.font = '9px "Space Grotesk", monospace';
    ctx.fillText('ANOMALY TRAJECTORY', cx + 5, cy + 15);

    // Large risk gauge at bottom
    ctx.fillStyle = 'rgba(255, 60, 0, 0.05)';
    ctx.fillRect(25, 240, width - 50, 230);
    ctx.strokeStyle = 'rgba(255, 60, 0, 0.25)';
    ctx.strokeRect(25, 240, width - 50, 230);

    ctx.fillStyle = '#ff3c00';
    ctx.font = '13px "Space Grotesk", monospace';
    ctx.fillText('NEURAL CLASSIFIER WEIGHTS', 45, 270);

    // Draw horizontal bar graph bars
    const bars = [
      { label: 'VELOCITY FILTER', fill: 0.88, color: '#ff3c00' },
      { label: 'GEOLOCATION DISCREPANCY', fill: 0.65, color: '#ff6b00' },
      { label: 'DEVICE SIGNATURE CORRELATION', fill: 0.94, color: '#ff3c00' },
      { label: 'IP REPUTATION INDEX', fill: 0.35, color: '#00ff66' }
    ];

    let barY = 300;
    bars.forEach(b => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = '10px "Space Grotesk", monospace';
      ctx.fillText(b.label, 45, barY);
      
      // Outer bar
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.strokeRect(45, barY + 6, 420, 12);
      // Inner fill
      ctx.fillStyle = b.color;
      ctx.fillRect(45, barY + 6, 420 * b.fill, 12);

      // Percentage label
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${Math.round(b.fill * 100)}%`, 430, barY);
      
      barY += 42;
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  createVisualizerScreen() {
    const width = 512;
    const height = 512;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Dark blue-cyan-black background
    ctx.fillStyle = '#020509';
    ctx.fillRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = 'rgba(0, 150, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Header bar
    ctx.fillStyle = '#05101c';
    ctx.fillRect(0, 0, width, 40);
    ctx.strokeStyle = '#00ffd8';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(width, 40); ctx.stroke();

    // Title
    ctx.fillStyle = '#00ffd8';
    ctx.font = 'bold 12px "Space Grotesk", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('NETWORK VISUALIZER - TOPOLOGY GRAPH', 25, 22);

    // Active status
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "Space Grotesk", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('WEBGL FEED [ON]', width - 25, 22);
    ctx.textAlign = 'left';

    // Top-left HUD info
    ctx.fillStyle = 'rgba(0, 255, 216, 0.7)';
    ctx.font = '10px "Space Grotesk", monospace';
    ctx.fillText('NODES ACTIVE: 1,024', 25, 65);
    ctx.fillText('FPS RATE: 60.00', 25, 80);
    ctx.fillText('LATENCY: 12ms', 25, 95);

    // Center circular coordinate system or network node graph
    const cx = 256;
    const cy = 280;

    // Draw circular orbits/dials
    ctx.strokeStyle = 'rgba(0, 255, 216, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 140, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 90, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke();

    // Radial axis lines
    ctx.strokeStyle = 'rgba(0, 255, 216, 0.05)';
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * 150, cy + Math.sin(angle) * 150);
      ctx.stroke();
    }

    // Draw nodes
    const nodes = [
      { x: cx, y: cy, r: 8, col: '#ffffff' },
      // Ring 1 nodes
      { x: cx + 50, y: cy + 30, r: 4, col: '#00ffd8' },
      { x: cx - 60, y: cy - 20, r: 4, col: '#00ffd8' },
      { x: cx + 10, y: cy - 70, r: 5, col: '#00ffd8' },
      // Ring 2 nodes
      { x: cx + 110, y: cy - 50, r: 3, col: '#00bcff' },
      { x: cx - 100, y: cy + 70, r: 3, col: '#00bcff' },
      { x: cx + 80, y: cy + 90, r: 3, col: '#00bcff' },
      { x: cx - 120, y: cy - 60, r: 4, col: '#00bcff' },
      { x: cx - 20, y: cy + 110, r: 5, col: '#00bcff' }
    ];

    // Connections between nodes
    ctx.strokeStyle = 'rgba(0, 255, 216, 0.22)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // Render nodes themselves with glow
    nodes.forEach(n => {
      ctx.shadowBlur = 10;
      ctx.shadowColor = n.col;
      ctx.fillStyle = n.col;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0; // Reset shadow

    // Bottom info block
    ctx.fillStyle = 'rgba(0, 255, 216, 0.15)';
    ctx.fillRect(25, 440, width - 50, 45);
    ctx.strokeStyle = 'rgba(0, 255, 216, 0.3)';
    ctx.strokeRect(25, 440, width - 50, 45);

    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "Space Grotesk", monospace';
    ctx.fillText('CLUSTER STATS: HEAP SHARD STABLE // SYNC RATE 99.8%', 36, 466);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  createPreviewCardTexture(colorHex, face, index) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const center = size / 2;
    const padding = 16;
    const bounds = size - padding * 2;

    // Translucent dark glass background
    ctx.fillStyle = 'rgba(5, 5, 8, 0.88)';
    ctx.fillRect(padding, padding, bounds, bounds);

    // Glowing border
    ctx.strokeStyle = hexToRgba(colorHex, 0.35);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padding, padding, bounds, bounds);

    // Dynamic Corner Brackets
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 2.5;
    const bl = 12;
    const p = padding;
    ctx.beginPath();
    ctx.moveTo(p + bl, p); ctx.lineTo(p, p); ctx.lineTo(p, p + bl);
    ctx.moveTo(size - p - bl, p); ctx.lineTo(size - p, p); ctx.lineTo(size - p, p + bl);
    ctx.moveTo(p + bl, size - p); ctx.lineTo(p, size - p); ctx.lineTo(p, size - p - bl);
    ctx.moveTo(size - p - bl, size - p); ctx.lineTo(size - p, size - p); ctx.lineTo(size - p, size - p - bl);
    ctx.stroke();

    // Specific item content mapping
    let title = "TELEMETRY";
    let subtitle = "CUBE SYS";
    let drawIcon = () => {
      // Default icon: simple crosshair
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(center, center - 12, 15, 0, Math.PI * 2);
      ctx.moveTo(center - 22, center - 12); ctx.lineTo(center + 22, center - 12);
      ctx.moveTo(center, center - 34); ctx.lineTo(center, center + 10);
      ctx.stroke();
    };

    if (face === 'FRONT') {
      // PROJECTS
      if (index === 0) {
        title = "SHELLSAGE";
        subtitle = "TERMINAL AI";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(center - 20, center - 24);
          ctx.lineTo(center - 8, center - 14);
          ctx.lineTo(center - 20, center - 4);
          ctx.stroke();

          ctx.fillStyle = colorHex;
          ctx.fillRect(center - 3, center - 6, 20, 3.5);
        };
      } else if (index === 1) {
        title = "CAMPUSHUB";
        subtitle = "PORTAL SYS";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          // Draw graduation cap
          ctx.moveTo(center, center - 28);
          ctx.lineTo(center + 24, center - 17);
          ctx.lineTo(center, center - 6);
          ctx.lineTo(center - 24, center - 17);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(colorHex, 0.25);
          ctx.fill();
          ctx.stroke();

          // Cap base
          ctx.beginPath();
          ctx.moveTo(center - 13, center - 11);
          ctx.lineTo(center - 13, center - 1);
          ctx.quadraticCurveTo(center, center + 5, center + 13, center - 1);
          ctx.lineTo(center + 13, center - 11);
          ctx.stroke();
        };
      } else if (index === 2) {
        title = "CUBE OS";
        subtitle = "3D NAVIGATOR";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 1.5;
          // Wireframe cube
          ctx.strokeRect(center - 18, center - 22, 28, 28);
          ctx.strokeRect(center - 10, center - 14, 28, 28);
          // Connect corners
          ctx.beginPath();
          ctx.moveTo(center - 18, center - 22); ctx.lineTo(center - 10, center - 14);
          ctx.moveTo(center + 10, center - 22); ctx.lineTo(center + 18, center - 14);
          ctx.moveTo(center - 18, center + 6);  ctx.lineTo(center - 10, center + 14);
          ctx.moveTo(center + 10, center + 6);  ctx.lineTo(center + 18, center + 14);
          ctx.stroke();
        };
      }
    } else if (face === 'LEFT') {
      // SKILLS
      if (index === 0) {
        title = "PYTHON";
        subtitle = "LOGIC";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(center, center - 18, 10, Math.PI, 0);
          ctx.lineTo(center + 10, center - 5);
          ctx.arc(center + 4, center - 5, 6, 0, Math.PI / 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(center, center - 6, 10, 0, Math.PI);
          ctx.lineTo(center - 10, center - 19);
          ctx.arc(center - 4, center - 19, 6, Math.PI, Math.PI * 1.5);
          ctx.stroke();
        };
      } else if (index === 1) {
        title = "REACT";
        subtitle = "FRAMEWORK";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 1.5;
          const drawEllipse = (angle) => {
            ctx.save();
            ctx.translate(center, center - 12);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.ellipse(0, 0, 28, 9, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          };
          drawEllipse(0);
          drawEllipse(Math.PI / 3);
          drawEllipse(-Math.PI / 3);
          ctx.fillStyle = colorHex;
          ctx.beginPath();
          ctx.arc(center, center - 12, 3.5, 0, Math.PI * 2);
          ctx.fill();
        };
      } else if (index === 2) {
        title = "NODE.JS";
        subtitle = "RUNTIME";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          const r = 20;
          for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const x = center + Math.cos(angle) * r;
            const y = center - 12 + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        };
      } else if (index === 3) {
        title = "GIT";
        subtitle = "VERSIONING";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(center - 10, center - 28);
          ctx.lineTo(center - 10, center + 6);
          ctx.moveTo(center - 10, center - 12);
          ctx.quadraticCurveTo(center + 10, center - 12, center + 10, center + 2);
          ctx.stroke();
          ctx.fillStyle = colorHex;
          // Nodes
          ctx.beginPath(); ctx.arc(center - 10, center - 28, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(center - 10, center + 6, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(center + 10, center + 6, 4.5, 0, Math.PI * 2); ctx.fill();
        };
      } else if (index === 4) {
        title = "SQL / DB";
        subtitle = "RELATIONAL";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          const drawCylinder = (y) => {
            ctx.beginPath();
            ctx.ellipse(center, y, 18, 5, 0, 0, Math.PI * 2);
            ctx.stroke();
          };
          drawCylinder(center - 24);
          drawCylinder(center - 12);
          drawCylinder(center);
          ctx.beginPath();
          ctx.moveTo(center - 18, center - 24); ctx.lineTo(center - 18, center);
          ctx.moveTo(center + 18, center - 24); ctx.lineTo(center + 18, center);
          ctx.stroke();
        };
      } else if (index === 5) {
        title = "ML / AI";
        subtitle = "NETWORKS";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 1.5;
          const pts = [
            { x: center - 20, y: center - 24 },
            { x: center - 20, y: center + 2 },
            { x: center + 20, y: center - 11 }
          ];
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[2].x, pts[2].y);
          ctx.moveTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y);
          ctx.stroke();

          ctx.fillStyle = colorHex;
          pts.forEach(p => {
            ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
          });
        };
      } else if (index === 6) {
        title = "DOCKER";
        subtitle = "CONTAINERS";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(center - 28, center + 4);
          ctx.quadraticCurveTo(center, center + 11, center + 28, center + 4);
          ctx.stroke();
          ctx.strokeRect(center - 10, center - 14, 8, 8);
          ctx.strokeRect(center + 2, center - 14, 8, 8);
          ctx.strokeRect(center - 4, center - 26, 8, 8);
        };
      } else if (index === 7) {
        title = "AWS / CLOUD";
        subtitle = "SERVICES";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(center - 10, center - 8, 9, Math.PI * 0.7, Math.PI * 1.6);
          ctx.arc(center + 3, center - 15, 11, Math.PI * 1.0, Math.PI * 2.0);
          ctx.arc(center + 13, center - 6, 8, Math.PI * 1.6, Math.PI * 0.3);
          ctx.quadraticCurveTo(center, center + 7, center - 10, center + 1);
          ctx.stroke();
        };
      }
    } else if (face === 'RIGHT') {
      // ACHIEVEMENTS
      if (index === 0) {
        title = "CHAMPION";
        subtitle = "HACKATHONS";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(center - 14, center - 28);
          ctx.lineTo(center + 14, center - 28);
          ctx.lineTo(center + 10, center - 8);
          ctx.quadraticCurveTo(center, center - 1, center - 10, center - 8);
          ctx.closePath();
          ctx.stroke();
          // Stem & Base
          ctx.moveTo(center, center - 1); ctx.lineTo(center, center + 8);
          ctx.moveTo(center - 10, center + 8); ctx.lineTo(center + 10, center + 8);
          ctx.stroke();
        };
      } else if (index === 1) {
        title = "9.14 CGPA";
        subtitle = "ACADEMICS";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(center, center - 12, 20, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 13.5px "Space Grotesk", monospace';
          ctx.textAlign = 'center';
          ctx.fillText("9.14", center, center - 7);
        };
      } else if (index === 2) {
        title = "CLOUD ARCH";
        subtitle = "CERTIFICATIONS";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(center, center - 30);
          ctx.lineTo(center + 18, center - 16);
          ctx.lineTo(center + 13, center + 7);
          ctx.lineTo(center, center + 18);
          ctx.lineTo(center - 13, center + 7);
          ctx.lineTo(center - 18, center - 16);
          ctx.closePath();
          ctx.stroke();
          ctx.strokeRect(center - 4.5, center - 9, 9, 9);
        };
      }
    } else if (face === 'TOP') {
      // ABOUT
      if (index === 0) {
        title = "THE CREATOR";
        subtitle = "VOXEL PROFILE";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          // Flowing hair — left & right cascades
          ctx.beginPath();
          ctx.moveTo(center - 10, center - 22);
          ctx.lineTo(center - 18, center + 4);
          ctx.moveTo(center + 10, center - 22);
          ctx.lineTo(center + 20, center + 8);
          ctx.stroke();
          // Minimal geometric head
          ctx.beginPath();
          ctx.arc(center, center - 14, 7, 0, Math.PI * 2);
          ctx.stroke();
          // Blazer shoulders + lapels
          ctx.beginPath();
          ctx.moveTo(center - 20, center + 2);
          ctx.lineTo(center - 6, center - 6);
          ctx.lineTo(center, center + 2);
          ctx.lineTo(center + 6, center - 6);
          ctx.lineTo(center + 20, center + 2);
          ctx.stroke();
          // Clasped hands
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(center, center + 10, 5, 0, Math.PI * 2);
          ctx.stroke();
        };
      } else if (index === 1) {
        title = "TIMELINE";
        subtitle = "GROWTH milestones";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(center - 20, center + 6);
          ctx.lineTo(center + 20, center + 6); // X Axis
          ctx.moveTo(center - 18, center - 24);
          ctx.lineTo(center - 18, center + 10); // Y Axis
          ctx.stroke();
          // curve
          ctx.strokeStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(center - 18, center + 2);
          ctx.bezierCurveTo(center - 8, center - 3, center + 2, center - 16, center + 16, center - 20);
          ctx.stroke();
        };
      } else if (index === 2) {
        title = "FULL STACK";
        subtitle = "CAPABILITIES";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(center, center - 12, 12, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(center + Math.cos(angle) * 12, center - 12 + Math.sin(angle) * 12);
            ctx.lineTo(center + Math.cos(angle) * 17, center - 12 + Math.sin(angle) * 17);
            ctx.stroke();
          }
        };
      }
    } else if (face === 'BACK') {
      // CONTACT
      if (index === 0) {
        title = "GITHUB";
        subtitle = "REPOSITORIES";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(center, center - 12, 16, 0, Math.PI * 2);
          ctx.stroke();
          // Ears
          ctx.beginPath();
          ctx.moveTo(center - 10, center - 24); ctx.lineTo(center - 13, center - 30); ctx.lineTo(center - 5, center - 27);
          ctx.moveTo(center + 10, center - 24); ctx.lineTo(center + 13, center - 30); ctx.lineTo(center + 5, center - 27);
          ctx.stroke();
        };
      } else if (index === 1) {
        title = "LINKEDIN";
        subtitle = "NETWORKING";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(center - 16, center - 28, 32, 32);
          ctx.fillStyle = colorHex;
          ctx.font = 'bold 20px sans-serif';
          ctx.fillText("in", center + 2.5, center - 10);
        };
      } else if (index === 2) {
        title = "RESUME";
        subtitle = "QUALIFICATIONS";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.strokeRect(center - 14, center - 28, 28, 36);
          ctx.beginPath();
          ctx.moveTo(center - 9, center - 18); ctx.lineTo(center + 9, center - 18);
          ctx.moveTo(center - 9, center - 8);  ctx.lineTo(center + 9, center - 8);
          ctx.moveTo(center - 9, center + 2);  ctx.lineTo(center + 2,  center + 2);
          ctx.stroke();
        };
      } else if (index === 3) {
        title = "EMAIL";
        subtitle = "DIRECT MESSAGE";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 2;
          ctx.strokeRect(center - 18, center - 22, 36, 25);
          ctx.beginPath();
          ctx.moveTo(center - 18, center - 22);
          ctx.lineTo(center, center - 8);
          ctx.lineTo(center + 18, center - 22);
          ctx.stroke();
        };
      }
    } else if (face === 'BOTTOM') {
      // FINALE
      if (index === 0) {
        title = "CORE OS";
        subtitle = "SINGULARITY";
        drawIcon = () => {
          ctx.strokeStyle = colorHex;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(center, center - 12, 20, 9, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(center, center - 12, 9, 20, 0, 0, Math.PI * 2);
          ctx.stroke();
        };
      }
    }

    // Run custom vector icon drawing
    ctx.shadowBlur = 12;
    ctx.shadowColor = colorHex;
    drawIcon();
    ctx.shadowBlur = 0; // Reset

    // Draw Title Text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.toUpperCase(), center, size - 48);

    // Draw Subtitle Text
    ctx.fillStyle = hexToRgba(colorHex, 0.75);
    ctx.font = '500 8.5px "Space Grotesk", monospace';
    ctx.fillText(subtitle.toUpperCase(), center, size - 33);

    // Bottom decorative line
    ctx.fillStyle = hexToRgba(colorHex, 0.4);
    ctx.fillRect(center - 24, size - 24, 48, 1.5);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  createCenterLabelTexture(title, colorHex) {
    const w = 256;
    const h = 92;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    // Dark translucent background with glow border
    ctx.fillStyle = 'rgba(5, 5, 8, 0.9)';
    ctx.fillRect(4, 4, w - 8, h - 8);

    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Glowing text
    ctx.shadowBlur = 10;
    ctx.shadowColor = colorHex;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "Space Grotesk", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title.toUpperCase(), cx, cy);

    ctx.shadowBlur = 0; // Reset
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
}

// Helper to convert hex to rgba
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const textureGenerator = new TextureGenerator();

