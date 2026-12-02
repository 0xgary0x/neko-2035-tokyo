// Procedural Web Audio soundscape — zero external assets required
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.ambientTimer = null;
    this.stepCooldown = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.ambientTimer) {
      this.startLoFiAmbient();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.08, slideTo = null) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playStep() {
    if (!this.enabled || !this.ctx) return;
    const now = performance.now();
    if (now - this.stepCooldown < 240) return;
    this.stepCooldown = now;
    const base = 135 + Math.random() * 25;
    this.playTone(base, 0.045, 'triangle', 0.028, base * 0.7);
  }

  playVoice(species = 'cat') {
    if (!this.enabled || !this.ctx) return;
    if (species === 'cat') {
      this.playTone(540 + Math.random() * 80, 0.11, 'sine', 0.06, 680);
    } else if (species === 'dog') {
      this.playTone(250 + Math.random() * 45, 0.12, 'triangle', 0.07, 195);
    } else if (species === 'rabbit') {
      this.playTone(690 + Math.random() * 110, 0.08, 'sine', 0.055, 840);
    } else {
      this.playTone(440, 0.09, 'sine', 0.05);
    }
  }

  playCoin() {
    this.playTone(660, 0.1, 'sine', 0.07);
    setTimeout(() => this.playTone(990, 0.18, 'sine', 0.07), 75);
  }

  playHeart() {
    this.playTone(523.25, 0.12, 'sine', 0.06);
    setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.06), 80);
    setTimeout(() => this.playTone(783.99, 0.2, 'sine', 0.065), 160);
  }

  playUi() {
    this.playTone(480, 0.07, 'sine', 0.045, 560);
  }

  playWater() {
    this.playTone(380, 0.09, 'sine', 0.05, 580);
    setTimeout(() => this.playTone(520, 0.1, 'sine', 0.045, 740), 90);
  }

  playCoinInsert() {
    this.playTone(1320, 0.06, 'triangle', 0.075, 1680);
    setTimeout(() => this.playTone(1960, 0.09, 'sine', 0.06), 45);
  }

  playIcTap() {
    // Authentic Japanese Suica / Pasmo "Pi-Pi!" contactless chime
    this.playTone(1568, 0.07, 'sine', 0.08);
    setTimeout(() => this.playTone(2093, 0.14, 'sine', 0.085), 85);
  }

  playVendDrop() {
    // Mechanical solenoid click -> heavy aluminum can thud & rattle in bottom tray
    this.playTone(240, 0.06, 'square', 0.04, 180);
    setTimeout(() => this.playTone(110, 0.14, 'triangle', 0.11, 58), 260);
    setTimeout(() => this.playTone(165, 0.09, 'triangle', 0.065, 90), 390);
  }

  playChangeReturn() {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this.playTone(1480 + i * 160, 0.06, 'triangle', 0.055), i * 65);
    }
  }

  playJackpot() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.16, 'sine', 0.08), i * 80);
    });
  }

  playDoorChime() {
    // Classic Japanese konbini / kissaten door chime ("chime-ling!")
    this.playTone(783.99, 0.16, 'sine', 0.065);
    setTimeout(() => this.playTone(1046.5, 0.24, 'sine', 0.06), 110);
  }

  startLoFiAmbient() {
    // Gentle Japanese Miyako-bushi / Yo pentatonic wind-chime notes every few seconds
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
    this.ambientTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() > 0.65) return;
      const note = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      this.playTone(note, 1.3, 'sine', 0.018);
    }, 2800);
  }
}

export const sound = new SoundEngine();
