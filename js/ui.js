// DEAD PRISON — Optimized UI & Throttled Fog-of-War Minimap (v2.3)

window.DP_UI = {
  input: {
    moveX: 0,
    down: false,
    jumpJustPressed: false,
    attackJustPressed: false,
    rollJustPressed: false,
    offhandJustPressed: false,
    interactJustPressed: false,
    flaskJustPressed: false,
    skill1JustPressed: false,
    skill2JustPressed: false
  },

  _menuAnimId: null,
  _lastOffhandId: null,
  _resetStickFn: null,
  _lastMapKey: '',
  _lastHudHash: '',

  init(onStart, onResume, onRestart, onSelectMutation, onReturnToMenu) {
    this._onSelectMutation = onSelectMutation;
    this._startMenuBackdrop();

    const startRun = (hardcore) => {
      window.DP_AUDIO.unlock();
      this.resetControls();
      this.showMainMenu(false);
      onStart(hardcore);
    };

    const bindClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    bindClick('menu-play-normal', () => startRun(false));
    bindClick('menu-play-hard', () => startRun(true));
    bindClick('menu-controls-btn', () => {
      const panel = document.getElementById('menu-controls-panel');
      if (panel) panel.classList.toggle('hidden');
    });
    bindClick('menu-sound-btn', () => {
      const muted = window.DP_AUDIO.toggleMute();
      this._setText('menu-sound-btn', muted ? 'Звук: ВЫКЛ' : 'Звук: ВКЛ');
    });

    bindClick('btn-pause', () => this.togglePauseModal(true));
    bindClick('btn-resume', () => {
      this.togglePauseModal(false);
      onResume();
    });
    bindClick('btn-restart-pause', () => {
      this.togglePauseModal(false);
      this.resetControls();
      onRestart();
    });
    bindClick('btn-to-menu', () => {
      this.togglePauseModal(false);
      this.resetControls();
      this.showMainMenu(true);
      if (onReturnToMenu) onReturnToMenu();
    });
    bindClick('btn-retry', () => {
      const m = document.getElementById('modal-end');
      if (m) m.classList.add('hidden');
      this.resetControls();
      onRestart();
    });
    bindClick('btn-end-menu', () => {
      const m = document.getElementById('modal-end');
      if (m) m.classList.add('hidden');
      this.resetControls();
      this.showMainMenu(true);
      if (onReturnToMenu) onReturnToMenu();
    });
    bindClick('btn-mute', () => {
      const muted = window.DP_AUDIO.toggleMute();
      this._setText('menu-sound-btn', muted ? 'Звук: ВЫКЛ' : 'Звук: ВКЛ');
    });

    this._initVirtualStick();
    this._initTouchButtons();
  },

  resetControls() {
    this.input.moveX = 0;
    this.input.down = false;
    this._lastMapKey = '';
    this.consumeInputFlags();
    if (this._resetStickFn) this._resetStickFn();
    document.querySelectorAll('.dc-slot.pressed').forEach((el) => el.classList.remove('pressed'));
  },

  showMainMenu(show) {
    const menu = document.getElementById('screen-menu');
    const hud = document.getElementById('hud-overlay');
    if (menu) menu.classList.toggle('hidden', !show);
    if (hud) hud.classList.toggle('hidden', show);
    if (show) {
      this._startMenuBackdrop();
    } else if (this._menuAnimId) {
      cancelAnimationFrame(this._menuAnimId);
      this._menuAnimId = null;
    }
  },

  _startMenuBackdrop() {
    const canvas = document.getElementById('menu-bg-canvas');
    if (!canvas) return;
    if (this._menuAnimId) cancelAnimationFrame(this._menuAnimId);

    const ctx = canvas.getContext('2d');
    const W = 320, H = 180;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    let t = 0;
    const render = () => {
      t += 0.015;
      const sky = ctx.createLinearGradient(0, 0, W, H * 0.85);
      sky.addColorStop(0, '#783044');
      sky.addColorStop(0.35, '#d47c46');
      sky.addColorStop(0.68, '#f5c26b');
      sky.addColorStop(1, '#c95c3a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const clouds = [[170, 26, 42], [202, 42, 34], [242, 74, 38], [268, 108, 32], [136, 48, 28], [295, 138, 36]];
      ctx.fillStyle = 'rgba(255, 224, 150, 0.48)';
      clouds.forEach(([cx, cy, r], i) => {
        ctx.beginPath();
        ctx.arc(cx + Math.sin(t * 0.4 + i) * 3, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });

      const seaY = 148;
      const sea = ctx.createLinearGradient(0, seaY, 0, H);
      sea.addColorStop(0, '#f2b85c');
      sea.addColorStop(0.5, '#c75a3e');
      sea.addColorStop(1, '#4a1b2a');
      ctx.fillStyle = sea;
      ctx.fillRect(0, seaY, W, H - seaY);

      ctx.fillStyle = 'rgba(255, 238, 180, 0.45)';
      for (let i = 0; i < 16; i++) {
        const wy = seaY + 2 + i * 2;
        const ww = 28 + Math.sin(t * 2 + i) * 14;
        ctx.fillRect(160 - ww / 2 + Math.cos(t + i) * 4, wy, ww, 1);
      }

      ctx.fillStyle = '#4e273d';
      ctx.beginPath();
      ctx.moveTo(74, seaY); ctx.lineTo(106, 114); ctx.lineTo(132, 92);
      ctx.lineTo(154, 52); ctx.lineTo(192, 62); ctx.lineTo(212, 95);
      ctx.lineTo(258, 118); ctx.lineTo(266, seaY); ctx.lineTo(148, seaY);
      ctx.arc(132, seaY, 16, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#5e324a';
      ctx.fillRect(156, 22, 16, 56); ctx.fillRect(160, 14, 8, 12);
      ctx.fillRect(174, 34, 14, 48); ctx.fillRect(142, 42, 12, 44); ctx.fillRect(192, 48, 10, 38);

      ctx.fillStyle = '#452035';
      ctx.fillRect(114, 78, 18, 42);
      ctx.beginPath(); ctx.moveTo(112, 78); ctx.lineTo(123, 64); ctx.lineTo(134, 78); ctx.fill();

      ctx.fillStyle = '#ffd466';
      [[120, 86], [126, 86], [123, 96], [162, 34], [166, 44], [178, 52], [186, 78], [198, 92], [150, 72]].forEach(([wx, wy]) => {
        ctx.fillRect(wx, wy, 2, 3);
      });

      const bx = 166 + Math.sin(t * 0.7) * 4;
      const by = seaY - 1;
      ctx.fillStyle = '#240f1c';
      ctx.beginPath();
      ctx.moveTo(bx - 12, by - 2); ctx.lineTo(bx + 12, by - 2); ctx.lineTo(bx + 8, by + 2); ctx.lineTo(bx - 9, by + 2);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(bx - 1, by - 16, 2, 15);
      ctx.beginPath(); ctx.moveTo(bx + 1, by - 15); ctx.lineTo(bx + 11, by - 4); ctx.lineTo(bx + 1, by - 4); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#1d0d16';
      ctx.fillRect(0, H - 10, 170, 10);
      for (let gx = 0; gx < 170; gx += 4) {
        const gh = 4 + ((gx * 7) % 7);
        ctx.fillRect(gx, H - 10 - gh, 2, gh);
      }

      this._menuAnimId = requestAnimationFrame(render);
    };
    this._menuAnimId = requestAnimationFrame(render);
  },

  _initVirtualStick() {
    const zone = document.getElementById('stick-zone');
    const knob = document.getElementById('stick-knob');
    if (!zone || !knob) return;
    let activePointerId = null;

    const getMaxR = () => Math.max(30, Math.floor(zone.clientWidth * 0.34));

    const updateStick = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = getMaxR();
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const normX = dx / maxR;
      const normY = dy / maxR;
      this.input.moveX = Math.abs(normX) > 0.18 ? (normX > 0 ? 1 : -1) : 0;
      this.input.down = normY > 0.50;
    };

    const resetStick = () => {
      activePointerId = null;
      knob.style.transform = 'translate(0px, 0px)';
      this.input.moveX = 0;
      this.input.down = false;
    };
    this._resetStickFn = resetStick;

    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      window.DP_AUDIO.unlock();
      activePointerId = e.pointerId;
      try { zone.setPointerCapture(e.pointerId); } catch (_) {}
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointerup', (e) => { if (e.pointerId === activePointerId) resetStick(); });
    zone.addEventListener('pointercancel', (e) => { if (e.pointerId === activePointerId) resetStick(); });
  },

  _initTouchButtons() {
    const bindBtn = (id, flagName) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        window.DP_AUDIO.unlock();
        el.classList.add('pressed');
        this.input[flagName] = true;
      });
      const release = () => el.classList.remove('pressed');
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };

    bindBtn('btn-attack', 'attackJustPressed');
    bindBtn('btn-jump', 'jumpJustPressed');
    bindBtn('btn-roll', 'rollJustPressed');
    bindBtn('btn-offhand', 'offhandJustPressed');
    bindBtn('btn-interact', 'interactJustPressed');
    bindBtn('btn-flask', 'flaskJustPressed');
    bindBtn('btn-skill1', 'skill1JustPressed');
    bindBtn('btn-skill2', 'skill2JustPressed');
  },

  consumeInputFlags() {
    this.input.jumpJustPressed = false;
    this.input.attackJustPressed = false;
    this.input.rollJustPressed = false;
    this.input.offhandJustPressed = false;
    this.input.interactJustPressed = false;
    this.input.flaskJustPressed = false;
    this.input.skill1JustPressed = false;
    this.input.skill2JustPressed = false;
  },

  _setText(id, val) {
    const el = document.getElementById(id);
    if (el && el.textContent !== val) el.textContent = val;
  },

  updateHUD(state) {
    const secTotal = Math.floor(state.elapsedSec || 0);
    const hash = `${Math.ceil(state.hp)}_${Math.ceil(state.rallyHp)}_${state.flasks}_${state.gold}_${state.cells}_${state.kills}_${state.biome}_${secTotal}_${state.offhand.id}_${state.bowAmmo}_${state.mutations.length}`;
    if (hash !== this._lastHudHash) {
      this._lastHudHash = hash;
      const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
      const rallyPct = Math.max(hpPct, Math.min(100, (state.rallyHp / state.maxHp) * 100));
      const curFill = document.getElementById('hp-current-fill');
      const ralFill = document.getElementById('hp-rally-fill');
      if (curFill) curFill.style.width = `${hpPct}%`;
      if (ralFill) ralFill.style.width = `${rallyPct}%`;

      this._setText('hp-text', `${Math.ceil(state.hp)} / ${state.maxHp}`);
      this._setText('stat-biome', `${state.biome}`);
      this._setText('stat-muts', `${state.mutations.length}`);
      this._setText('stat-kills', `${state.kills}`);
      this._setText('cells-count', `${state.cells}`);
      this._setText('gold-count', `${state.gold}`);
      this._setText('flask-count', `${state.flasks}`);

      const mm = Math.floor(secTotal / 60);
      const ss = String(secTotal % 60).padStart(2, '0');
      this._setText('run-timer', `${mm}m ${ss}s`);

      this._setText('offhand-sub', state.offhand.type === 'bow' ? `${state.bowAmmo}` : '');
      if (this._lastOffhandId !== state.offhand.id) {
        this._lastOffhandId = state.offhand.id;
        const wrap = document.getElementById('offhand-icon-wrap');
        if (wrap) {
          wrap.innerHTML = state.offhand.type === 'bow'
            ? '<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M7 4c6 2 10 8 10 16" stroke="#c99552" stroke-width="2.2"/><line x1="7" y1="4" x2="17" y2="20" stroke="#e6dfd5" stroke-width="1.2"/><line x1="5" y1="18" x2="18" y2="6" stroke="#d9a441" stroke-width="2"/></svg>'
            : '<svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z" fill="#4a5a6e" stroke="#140b14" stroke-width="1.6"/><path d="M12 5v14M7 10h10" stroke="#c9a66b" stroke-width="1.8"/></svg>';
        }
      }

      const mutBar = document.getElementById('mutations-bar');
      if (mutBar && mutBar.childElementCount !== state.mutations.length) {
        mutBar.innerHTML = '';
        state.mutations.forEach((m) => {
          const b = document.createElement('span');
          b.className = 'mut-badge';
          b.textContent = `${m.icon} ${m.name}`;
          mutBar.appendChild(b);
        });
      }
    }

    const cdRoll = document.getElementById('cd-roll');
    const cdS1 = document.getElementById('cd-skill1');
    const cdS2 = document.getElementById('cd-skill2');
    if (cdRoll) cdRoll.style.transform = `scaleY(${Math.max(0, Math.min(1, state.rollCdRatio))})`;
    if (cdS1) cdS1.style.transform = `scaleY(${Math.max(0, Math.min(1, state.skill1CdRatio))})`;
    if (cdS2) cdS2.style.transform = `scaleY(${Math.max(0, Math.min(1, state.skill2CdRatio))})`;
  },

  setInteractHint(text, active) {
    const toast = document.getElementById('interact-toast');
    const interactBtn = document.getElementById('btn-interact');
    if (!toast || !interactBtn) return;

    if (active && text) {
      if (toast.textContent !== text) toast.textContent = text;
      toast.classList.remove('hidden');
      interactBtn.classList.add('highlight-interact');
    } else {
      toast.classList.add('hidden');
      interactBtn.classList.remove('highlight-interact');
    }
  },

  showBossBar(visible, name = 'СМОТРИТЕЛЬ БЕЗДНЫ') {
    const hud = document.getElementById('boss-hud');
    this._setText('boss-name', name);
    if (hud) hud.classList.toggle('hidden', !visible);
  },

  updateBossBar(hp, maxHp) {
    const fill = document.getElementById('boss-hp-fill');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
  },

  // Optimized Minimap: only redraws when player moves to a different tile (saves ~90% canvas CPU!)
  drawMinimap(level, playerX, playerY, force = false) {
    const canvas = document.getElementById('minimap-canvas');
    if (!canvas || !level || !level.explored) return;

    const T = window.DP_LEVEL_GEN.TILE;
    const ptx = Math.floor(playerX / T);
    const pty = Math.floor(playerY / T);
    const mapKey = `${level.biomeIndex}_${ptx}_${pty}`;
    if (!force && mapKey === this._lastMapKey) return;
    this._lastMapKey = mapKey;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const COLS = level.cols;
    const ROWS = level.rows;
    const pad = 4;
    const cellW = (canvas.width - pad * 2) / COLS;
    const cellH = (canvas.height - pad * 2) / ROWS;

    const explored = level.explored;
    const grid = level.grid;

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!explored[y * COLS + x]) continue;
        const dx = Math.floor(pad + x * cellW);
        const dy = Math.floor(pad + y * cellH);
        ctx.fillStyle = grid[y][x] === 0 ? '#252d6e' : '#7e8cff';
        ctx.fillRect(dx, dy, Math.ceil(cellW), Math.ceil(cellH));
      }
    }

    const drawDot = (wx, wy, color) => {
      const tx = Math.floor(wx / T);
      const ty = Math.floor(wy / T);
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS || !explored[ty * COLS + tx]) return;
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(pad + tx * cellW) - 1, Math.floor(pad + ty * cellH) - 1, 3, 3);
    };

    level.chests.forEach((c) => drawDot(c.x, c.y - 8, '#f2ca52'));
    drawDot(level.merchant.x, level.merchant.y - 8, '#c77dff');
    drawDot(level.altar.x, level.altar.y - 8, '#c77dff');
    if (level.bossAltar) drawDot(level.bossAltar.x, level.bossAltar.y - 8, '#ff4d6d');

    ctx.fillStyle = '#fff9db';
    ctx.fillRect(Math.floor(pad + ptx * cellW) - 1, Math.floor(pad + pty * cellH) - 1, 3, 3);
  },

  togglePauseModal(show) {
    const m = document.getElementById('modal-pause');
    if (m) m.classList.toggle('hidden', !show);
    if (show) this.resetControls();
    if (window.DP_SCENE) {
      window.DP_SCENE.isPaused = show;
      if (show) window.DP_SCENE.physics.pause();
      else window.DP_SCENE.physics.resume();
    }
  },

  openMutationModal(choices) {
    const modal = document.getElementById('modal-mutations');
    const grid = document.getElementById('mutation-cards');
    if (!modal || !grid) return;
    this.resetControls();
    grid.innerHTML = '';
    choices.forEach((mut) => {
      const card = document.createElement('button');
      card.className = 'mut-card';
      card.innerHTML = `<h3>${mut.icon} ${mut.name}</h3><p>${mut.desc}</p>`;
      card.addEventListener('click', () => {
        modal.classList.add('hidden');
        this._onSelectMutation(mut);
      });
      grid.appendChild(card);
    });
    modal.classList.remove('hidden');
  },

  showEndScreen(victory, stats) {
    const modal = document.getElementById('modal-end');
    if (!modal) return;
    this.resetControls();
    this._setText('end-title', victory ? 'ПОБЕДА! ЦИТАДЕЛЬ ПОКОРЕНА!' : 'УЗНИК ПАЛ');
    this._setText('end-desc', victory
      ? 'Все 3 биома и 3 босса повержены! Хранитель Времени пал перед тобой.'
      : 'Твоё тело рассыпалось, но клетки помнят путь...');
    const endStats = document.getElementById('end-stats');
    if (endStats) {
      endStats.innerHTML = `
        <div>Достигнут Биом: <b>${stats.biome} / 3</b></div>
        <div>Убито врагов: <b>${stats.kills}</b></div>
        <div>Идеальных парирований: <b>${stats.parries}</b></div>
        <div>Собрано золота / клеток: <b>${stats.gold} / ${stats.cells}</b></div>
      `;
    }
    modal.classList.remove('hidden');
  }
};
