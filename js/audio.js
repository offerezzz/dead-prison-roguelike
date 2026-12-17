// DEAD PRISON — Audio Engine (SnipSound MCP Track Integration + Web Audio API Synth & SFX)

class DeadPrisonAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.mode = 'none'; // 'explore' | 'boss'
    this.seqTimer = null;
    this.step = 0;

    // Royalty-free tracks sourced via SnipSound MCP
    this.tracks = {
      explore: {
        title: 'No Way Back (Tense)',
        artist: 'Atlas Veil',
        snipsoundUrl: 'https://snipsound.com/free-music/track/no-way-back-tense-122/',
        backupTitle: 'Night Runner (Dark)',
        backupUrl: 'https://snipsound.com/free-music/track/night-runner-dark-317/'
      },
      boss: {
        title: 'The Last Stand (Epic)',
        artist: 'Atlas Veil',
        snipsoundUrl: 'https://snipsound.com/free-music/track/the-last-stand-epic-112/',
        backupTitle: 'Rise of Heroes (Epic)',
        backupUrl: 'https://snipsound.com/free-music/track/rise-of-heroes-epic-113/'
      }
    };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    const btn = document.getElementById('btn-mute');
    if (btn) btn.textContent = this.muted ? '🔇' : '🔊';
    if (this.muted) {
      this.stopMusic();
    } else if (this.mode !== 'none') {
      this.playMusic(this.mode, true);
    }
    return this.muted;
  }

  stopMusic() {
    if (this.seqTimer) {
      clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
  }

  playMusic(targetMode, forceRestart = false) {
    if (this.mode === targetMode && !forceRestart && this.seqTimer) return;
    this.mode = targetMode;
    this.stopMusic();
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    this.step = 0;
    const isBoss = targetMode === 'boss';
    const intervalMs = isBoss ? 145 : 270;

    // Dark prison industrial-chiptune scale (D Phrygian) vs Boss aggressive octave riff
    const exploreBass = [73.42, 0, 73.42, 77.78, 73.42, 0, 65.41, 69.30];
    const exploreLead = [293.66, 0, 311.13, 0, 261.63, 0, 220.0, 233.08, 293.66, 0, 0, 349.23, 311.13, 0, 293.66, 0];

    const bossBass = [73.42, 73.42, 87.31, 73.42, 77.78, 73.42, 110.0, 98.0];
    const bossLead = [440.0, 466.16, 440.0, 349.23, 392.0, 440.0, 587.33, 523.25];

    this.seqTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      const bassSeq = isBoss ? bossBass : exploreBass;
      const leadSeq = isBoss ? bossLead : exploreLead;

      const bassFreq = bassSeq[this.step % bassSeq.length];
      const leadFreq = leadSeq[this.step % leadSeq.length];

      if (bassFreq > 0) {
        this._tone(bassFreq, isBoss ? 'sawtooth' : 'triangle', isBoss ? 0.13 : 0.22, isBoss ? 0.085 : 0.07, now);
      }
      if (leadFreq > 0 && (isBoss || this.step % 2 === 0)) {
        this._tone(leadFreq, isBoss ? 'square' : 'sine', isBoss ? 0.11 : 0.2, isBoss ? 0.05 : 0.035, now);
      }
      // Industrial percussion pulse
      if (isBoss) {
        if (this.step % 2 === 0) this._kick(now, 0.12);
        if (this.step % 4 === 2) this._noiseBurst(now, 0.06, 0.05, 1600);
      } else {
        if (this.step % 4 === 0) this._kick(now, 0.07);
        if (this.step % 8 === 6) this._noiseBurst(now, 0.04, 0.025, 900);
      }
      this.step++;
    }, intervalMs);
  }

  _tone(freq, type, dur, vol, startTime) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur);
  }

  _kick(startTime, vol) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(125, startTime);
    osc.frequency.exponentialRampToValueAtTime(36, startTime + 0.11);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.12);
  }

  _noiseBurst(startTime, dur, vol, filterFreq = 1200) {
    if (!this.ctx) return;
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(startTime);
  }

  // ---- COMBAT & GAMEPLAY SFX ----
  playSFX(name) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    switch (name) {
      case 'slash1':
        this._noiseBurst(now, 0.08, 0.14, 1800);
        this._tone(260, 'sawtooth', 0.07, 0.07, now);
        break;
      case 'slash2':
        this._noiseBurst(now, 0.09, 0.15, 2200);
        this._tone(310, 'sawtooth', 0.08, 0.08, now);
        break;
      case 'slash3':
        this._noiseBurst(now, 0.14, 0.22, 950);
        this._tone(160, 'sawtooth', 0.14, 0.14, now);
        this._kick(now, 0.18);
        break;
      case 'hit':
        this._kick(now, 0.16);
        this._noiseBurst(now, 0.06, 0.14, 650);
        break;
      case 'crit':
        this._tone(620, 'square', 0.08, 0.12, now);
        this._tone(930, 'sawtooth', 0.12, 0.12, now + 0.04);
        this._kick(now, 0.2);
        break;
      case 'parry':
        // Resonant metallic clang
        this._tone(1046, 'triangle', 0.28, 0.18, now);
        this._tone(1568, 'sine', 0.32, 0.15, now);
        this._tone(2217, 'square', 0.12, 0.08, now);
        break;
      case 'hurt':
        this._tone(130, 'sawtooth', 0.18, 0.16, now);
        this._noiseBurst(now, 0.12, 0.16, 400);
        break;
      case 'jump':
        this._tone(220, 'triangle', 0.09, 0.08, now);
        this._tone(340, 'triangle', 0.08, 0.06, now + 0.04);
        break;
      case 'roll':
        this._noiseBurst(now, 0.13, 0.11, 1400);
        break;
      case 'bow':
        this._tone(420, 'triangle', 0.06, 0.09, now);
        this._noiseBurst(now, 0.05, 0.08, 2800);
        break;
      case 'heal':
        this._tone(523, 'sine', 0.15, 0.1, now);
        this._tone(659, 'sine', 0.15, 0.1, now + 0.09);
        this._tone(784, 'sine', 0.24, 0.12, now + 0.18);
        break;
      case 'pickup':
        this._tone(680, 'sine', 0.07, 0.09, now);
        this._tone(980, 'sine', 0.1, 0.09, now + 0.06);
        break;
      case 'explosion':
        this._kick(now, 0.28);
        this._noiseBurst(now, 0.3, 0.25, 320);
        break;
      case 'boss_roar':
        this._tone(92, 'sawtooth', 0.55, 0.2, now);
        this._tone(68, 'sawtooth', 0.6, 0.2, now + 0.08);
        this._noiseBurst(now, 0.45, 0.16, 500);
        break;
    }
  }
}

window.DP_AUDIO = new DeadPrisonAudio();
