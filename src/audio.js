// Enhanced Audio Manager — procedural synthesis + custom file validation + crossfading
class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.spaceHumNode = null;
    this.energyHumNode = null;
    this.isMuted = true;
    this.initialized = false;
    this.volume = 0.15;          // Default 15% — immersive but unobtrusive

    // Custom ambient audio
    this.customSource = null;
    this.customGain = null;
    this.ambientBuffer = null;
    this.ambientGain = null;
  }

  // Lazy initialize AudioContext on user interaction
  async init() {
    if (this.initialized) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();

      // Master Gain — controls all output
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Separate ambient gain so we can balance synth vs custom audio
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.65, this.ctx.currentTime);
      this.ambientGain.connect(this.masterGain);

      this.startSpaceHum();
      this.startEnergyHum();

      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  // Deep space rumble — two detuned oscillators with LFO filter sweep
  startSpaceHum() {
    if (!this.ctx) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(42, this.ctx.currentTime);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(42.5, this.ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(95, this.ctx.currentTime);
    filter.Q.setValueAtTime(4, this.ctx.currentTime);

    // Very slow LFO — cinematic breathing
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.06, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(28, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    gainNode.gain.setValueAtTime(0.22, this.ctx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ambientGain);

    osc1.start();
    osc2.start();
    lfo.start();

    this.spaceHumNode = { osc1, osc2, lfo, gain: gainNode };
  }

  // Energy hum — sawtooth with resonant filter, fades with interaction
  startEnergyHum() {
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(72, this.ctx.currentTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(110, this.ctx.currentTime);
    filter.Q.setValueAtTime(7, this.ctx.currentTime);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(5.5, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(12, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    gainNode.gain.setValueAtTime(0.0, this.ctx.currentTime);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ambientGain);

    osc.start();
    lfo.start();

    this.energyHumNode = { osc, lfo, gain: gainNode };
  }

  // Metallic click on cube rotation
  playClick() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(2.2, now);

    oscGain.gain.setValueAtTime(0.0, now);
    oscGain.gain.linearRampToValueAtTime(0.06, now + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    // Noise burst — metallic friction
    const bufferSize = this.ctx.sampleRate * 0.045;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(2800, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.012, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    osc.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(this.masterGain);

    osc.start(now);
    noise.start(now);
    osc.stop(now + 0.14);
    noise.stop(now + 0.14);
  }

  // Synthesized interaction hover beep
  playHoverBeep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now); // A5 note
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.05);
    gain.gain.setValueAtTime(0.015, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Synthesized click chime
  playClickChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.15); // E5
    
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1046.50, now); // C6 (high overtone)
    osc2.frequency.exponentialRampToValueAtTime(1318.51, now + 0.08); // E6
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);
    
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.75);
    osc2.stop(now + 0.75);
  }

  // Sparkle arpeggio on particle convergence
  playSparkle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const freqs = [880, 1100, 1320, 1540, 1760];
    freqs.forEach((freq, idx) => {
      const triggerTime = now + idx * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, triggerTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, triggerTime + 0.1);
      
      gain.gain.setValueAtTime(0, triggerTime);
      gain.gain.linearRampToValueAtTime(0.02, triggerTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, triggerTime + 0.18);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(triggerTime);
      osc.stop(triggerTime + 0.2);
    });
  }

  // Energy hum intensity — driven by cube rotation speed
  setEnergyHumIntensity(intensity) {
    if (!this.initialized || !this.ctx || !this.energyHumNode) return;
    const target = Math.min(Math.max(intensity, 0), 1) * 0.15;
    this.energyHumNode.gain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
  }

  // ── VOLUME CONTROL ──────────────────────────────────────────────────────────
  setVolume(v) {
    this.volume = Math.min(Math.max(v, 0), 1);
    if (this.masterGain && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
  }

  fadeVolumeTo(v, duration = 1.0) {
    if (!this.initialized || !this.ctx || !this.masterGain || this.isMuted) return;
    const target = Math.min(Math.max(v, 0), 1);
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, duration * 0.5);
  }

  // ── TOGGLE MUTE ─────────────────────────────────────────────────────────────
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.ctx?.state === 'suspended') this.ctx.resume();
    if (this.masterGain) {
      const target = this.isMuted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
    return this.isMuted;
  }

  // ── CUSTOM AMBIENT AUDIO ─────────────────────────────────────────────────────
  // Load, loop, and crossfade custom audio file (mp3, ogg, wav)
  async loadCustomAmbient(file) {
    // 20MB file limit validation
    if (file.size > 20 * 1024 * 1024) {
      throw new Error('FILE_TOO_LARGE');
    }
    // Format validation
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['mp3', 'wav', 'ogg'].includes(ext)) {
      throw new Error('INVALID_FORMAT');
    }

    if (!this.ctx) await this.init();
    try {
      const arrayBuffer = await file.arrayBuffer();
      this.ambientBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      this._playCustomAmbient();
    } catch (e) {
      console.warn('Failed to decode custom ambient audio:', e);
      throw e;
    }
  }

  _playCustomAmbient() {
    if (!this.ambientBuffer || !this.ctx) return;

    // Crossfade switches: fade out old custom source if it exists
    const now = this.ctx.currentTime;
    const crossfadeDuration = 2.0; // 2 seconds

    if (this.customSource && this.customGain) {
      const prevGain = this.customGain;
      const prevSource = this.customSource;
      prevGain.gain.setTargetAtTime(0, now, 0.5);
      setTimeout(() => {
        try { prevSource.stop(); } catch (_) {}
      }, crossfadeDuration * 1000);
    }

    // Fade down the background space hum synth pad
    if (this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(0.08, now, 0.6); // keep it extremely subtle
    }

    const source = this.ctx.createBufferSource();
    source.buffer = this.ambientBuffer;
    source.loop = true;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    // Linear crossfade in over 2 seconds
    gain.gain.linearRampToValueAtTime(0.5, now + crossfadeDuration);

    source.connect(gain);
    gain.connect(this.masterGain);
    source.start(now);

    this.customSource = source;
    this.customGain = gain;
  }

  stopCustomAmbient() {
    if (this.customSource) {
      const now = this.ctx.currentTime;
      if (this.customGain) {
        this.customGain.gain.setTargetAtTime(0, now, 0.8);
        setTimeout(() => {
          try { this.customSource.stop(); } catch (_) {}
        }, 2000);
      }
      if (this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(0.65, now, 1.0);
      }
    }
  }

  // Dual detuned industrial sirens for overload sequence
  playOverloadAlarm() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(330, now); 
    osc1.frequency.linearRampToValueAtTime(440, now + 0.5);
    osc1.frequency.linearRampToValueAtTime(330, now + 1.0);
    osc1.frequency.linearRampToValueAtTime(440, now + 1.5);
    osc1.frequency.linearRampToValueAtTime(330, now + 2.0);
    osc1.frequency.linearRampToValueAtTime(440, now + 2.5);
    
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(333, now); 
    osc2.frequency.linearRampToValueAtTime(443, now + 0.5);
    osc2.frequency.linearRampToValueAtTime(333, now + 1.0);
    osc2.frequency.linearRampToValueAtTime(443, now + 1.5);
    osc2.frequency.linearRampToValueAtTime(333, now + 2.0);
    osc2.frequency.linearRampToValueAtTime(443, now + 2.5);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(700, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 1.2);
    filter.frequency.exponentialRampToValueAtTime(700, now + 2.5);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.1);
    gain.gain.linearRampToValueAtTime(0.035, now + 1.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
    
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 3.0);
    osc2.stop(now + 3.0);
  }

  // Detuned sub-bass + sweep-filtered white noise explosion boom
  playExplosionBoom() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    
    // Sub-bass sweep
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(95, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.85);
    
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(0.28, now + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 2.0);
    
    // Noise blast
    const bufferSize = this.ctx.sampleRate * 2.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(32, now + 1.2);
    filter.Q.setValueAtTime(8, now);
    
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    
    noise.start(now);
    noise.stop(now + 2.4);
  }

  // Riser sweep + reverse chime cascade for reassembly
  playReassemblyChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 3.2);
    
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1500, now + 3.2);
    filter.Q.setValueAtTime(3.5, now);
    
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 2.8);
    gain.gain.linearRampToValueAtTime(0, now + 3.5);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(now);
    osc.stop(now + 3.6);
    
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const delay = 3.0 - idx * 0.4;
      if (delay < 0) return;
      const triggerTime = now + delay;
      
      const cOsc = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      
      cOsc.type = 'sine';
      cOsc.frequency.setValueAtTime(freq, triggerTime);
      
      cGain.gain.setValueAtTime(0, triggerTime);
      cGain.gain.linearRampToValueAtTime(0.025, triggerTime + 0.1);
      cGain.gain.exponentialRampToValueAtTime(0.0001, triggerTime + 0.5);
      
      cOsc.connect(cGain);
      cGain.connect(this.masterGain);
      
      cOsc.start(triggerTime);
      cOsc.stop(triggerTime + 0.6);
    });
  }
}

export const audio = new AudioManager();
