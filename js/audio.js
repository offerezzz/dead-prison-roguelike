// DEAD PRISON — SnipSound MCP Audio & SFX Engine (with automatic Web Audio fallback)
// Uses real SnipSound MCP SFX IDs (list_sound_effects) & SnipSound Music Tracks (search_music)

class DeadPrisonAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.mode = 'none'; // 'explore_1' | 'explore_2' | 'explore_3' | 'boss_1' | 'boss_2' | 'boss_3'
    this.seqTimer = null;
    this.step = 0;
    this.sfxCache = {};
    this.sfxBroken = {};

    // SnipSound MCP Sound Effect IDs (verified via list_sound_effects)
    this.SNIPSOUND_SFX = {
      slash1: 'whoosh',
      slash2: 'swoosh',
      slash3: 'whoosh-hit',
      hit: 'punch',
      crit: 'epic-impact',
      parry: 'metal-clang',
      hurt: 'body-thud',
      jump: '8bit-jump',
      roll: 'swoosh-2',
      bow: 'whoosh',
      heal: 'magic-sparkle',
      pickup: 'coin-pickup',
      explosion: 'explosion',
      boss_roar: 'monster-growl',
      victory: 'victory-fanfare',
      gameover: 'game-over-sting'
    };

    // SnipSound MCP Music Tracks for all 3 Biomes & 3 Bosses (verified via search_music)
    this.tracks = {
      explore_1: { title: 'No Way Back (Tense)', id: 'no-way-back-tense-122', url: 'https://snipsound.com/free-music/track/no-way-back-tense-122/' },
      explore_2: { title: 'Night Runner (Dark)', id: 'night-runner-dark-317', url: 'https://snipsound.com/free-music/track/night-runner-dark-317/' },
      explore_3: { title: 'The Reckoning (Dark)', id: 'the-reckoning-dark-125', url: 'https://snipsound.com/free-music/track/the-reckoning-dark-125/' },
      boss_1: { title: 'The Last Stand (Epic)', id: 'the-last-stand-epic-112', url: 'https://snipsound.com/free-music/track/the-last-stand-epic-112/' },
      boss_2: { title: 'Red Line (Dark)', id: 'red-line-dark-318', url: 'https://snipsound.com/free-music/track/red-line-dark-318/' },
      boss_3: { title: 'Rise of Heroes (Epic)', id: 'rise-of-heroes-epic-113', url: 'https://snipsound.com/free-music/track/rise-of-heroes-epic-113/' }
    };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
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
    // Support shorthand 'explore' / 'boss' or biome-specific 'explore_2' / 'boss_3'
    const resolved = this.tracks[targetMode] ? targetMode : (targetMode === 'boss' ? 'boss_1' : 'explore_1');
    if (this.mode === resolved && !forceRestart && this.seqTimer) return;
    this.mode = resolved;
    this.stopMusic();
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    this.step = 0;
    const isBoss = resolved.startsWith('boss');
    const biomeNum = parseInt(resolved.split('_')[1] || '1', 10);
    const intervalMs = isBoss ? (biomeNum === 3 ? 128 : 145) : (biomeNum === 2 ? 295 : 265);

    // Distinct musical themes per Biome & Boss
    const themes = {
      explore_1: {
        bass: [73.42, 0, 73.42, 77.78, 73.42, 0, 65.41, 69.30],
        lead: [293.66, 0, 311.13, 0, 261.63, 0, 220.0, 233.08, 293.66, 0, 0, 349.23, 311.13, 0, 293.66, 0]
      },
      explore_2: {
        bass: [61.74, 0, 65.41, 0, 61.74, 58.27, 55.0, 0],
        lead: [246.94, 0, 261.63, 293.66, 0, 246.94, 220.0, 0, 196.0, 0, 220.0, 0, 246.94, 0, 185.0, 0]
      },
      explore_3: {
        bass: [82.41, 0, 82.41, 98.0, 87.31, 0, 73.42, 77.78],
        lead: [329.63, 392.0, 349.23, 329.63, 293.66, 0, 329.63, 246.94, 329.63, 440.0, 392.0, 349.23, 329.63, 0, 293.66, 0]
      },
      boss_1: {
        bass: [73.42, 73.42, 87.31, 73.42, 77.78, 73.42, 110.0, 98.0],
        lead: [440.0, 466.16, 440.0, 349.23, 392.0, 440.0, 587.33, 523.25]
      },
      boss_2: {
        bass: [61.74, 61.74, 73.42, 65.41, 61.74, 82.41, 77.78, 65.41],
        lead: [369.99, 392.0, 369.99, 311.13, 293.66, 369.99, 493.88, 440.0]
      },
      boss_3: {
        bass: [82.41, 82.41, 98.0, 82.41, 110.0, 98.0, 123.47, 110.0],
        lead: [493.88, 523.25, 587.33, 493.88, 659.25, 587.33, 523.25, 493.88]
      }
    };

    const active = themes[resolved] || themes.explore_1;

    this.seqTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      const bassFreq = active.bass[this.step % active.bass.length];
      const leadFreq = active.lead[this.step % active.lead.length];

      if (bassFreq > 0) {
        this._tone(bassFreq, isBoss ? 'sawtooth' : 'triangle', isBoss ? 0.13 : 0.22, isBoss ? 0.085 : 0.068, now);
      }
      if (leadFreq > 0 && (isBoss || this.step % 2 === 0)) {
        this._tone(leadFreq, isBoss ? 'square' : 'sine', isBoss ? 0.11 : 0.2, isBoss ? 0.048 : 0.036, now);
      }
      if (isBoss) {
        if (this.step % 2 === 0) this._kick(now, 0.12);
        if (this.step % 4 === 2) this._noiseBurst(now, 0.06, 0.05, 1600);
      } else {
        if (this.step % 4 === 0) this._kick(now, 0.065);
        if (this.step % 8 === 6) this._noiseBurst(now, 0.04, 0.025, 900);
      }
      this.step++;
    }, intervalMs);
  }

  // Attempt to play the SnipSound MCP SFX audio file first; seamlessly fall back to Web Audio SFX
  playSFX(name) {
    if (this.muted) return;
    this.unlock();

    const snipId = this.SNIPSOUND_SFX[name];
    if (snipId && !this.sfxBroken[snipId]) {
      try {
        let baseAudio = this.sfxCache[snipId];
        if (!baseAudio) {
          baseAudio = new Audio(`https://snipsound.com/sfx/${snipId}.mp3`);
          baseAudio.volume = 0.5;
          baseAudio.addEventListener('error', () => {
            this.sfxBroken[snipId] = true;
          }, { once: true });
          this.sfxCache[snipId] = baseAudio;
        }
        if (baseAudio.readyState >= 2) {
          const clone = baseAudio.cloneNode();
          clone.volume = 0.45;
          clone.play().catch(() => {});
          return;
        }
      } catch (e) {
        this.sfxBroken[snipId] = true;
      }
    }

    this._playSynthSFX(name);
  }

  _playSynthSFX(name) {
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
      case 'victory':
        this._tone(523, 'triangle', 0.18, 0.14, now);
        this._tone(659, 'triangle', 0.18, 0.14, now + 0.15);
        this._tone(784, 'triangle', 0.22, 0.15, now + 0.3);
        this._tone(1046, 'triangle', 0.45, 0.18, now + 0.48);
        break;
      case 'gameover':
        this._tone(220, 'sawtooth', 0.25, 0.14, now);
        this._tone(196, 'sawtooth', 0.25, 0.14, now + 0.22);
        this._tone(146.8, 'sawtooth', 0.5, 0.16, now + 0.44);
        break;
    }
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
}

window.DP_AUDIO = new DeadPrisonAudio();
