# DEAD PRISON — System Architecture

## 1. Enemy & Boss AI Finite State Machine (FSM)

> Preview / Edit in Mermaid Chart: [Open Diagram](https://l.mermaid.ai/2EnBiz)

```mermaid
stateDiagram-v2
    [*] --> Patrol
    Patrol --> Alert : Player in range
    Alert --> Windup : Telegraph (!) 0.45s
    Windup --> Attack : Strike or Projectile
    Attack --> Patrol : Cooldown / Out of range
    Attack --> Alert : Player in range
    Windup --> Stunned : Shield Parry (1.6s)
    Attack --> Stunned : Shield Parry (1.6s)
    Stunned --> Alert : Stun ends
    Patrol --> Dead : HP <= 0
    Alert --> Dead : HP <= 0
    Windup --> Dead : HP <= 0
    Attack --> Dead : HP <= 0
    Stunned --> Dead : HP <= 0
    Dead --> [*]
```

## 2. Procedural Biome Generation Graph

> Preview / Edit in Mermaid Chart: [Open Diagram](https://l.mermaid.ai/hVnBQy)

```mermaid
flowchart LR
    Start[Prison Cell Spawn] --> Hall1[Dungeon Hall I]
    Hall1 --> Shaft1[Vertical Shaft]
    Shaft1 --> Treasure[Treasure Vault]
    Shaft1 --> Hall2[Dungeon Hall II]
    Hall2 --> Elite[Elite Courtyard]
    Elite --> Shop[Merchant & Mutation Altar]
    Shop --> Gate[Boss Gate]
    Gate --> Boss[Abyss Warden Arena]
    Boss --> Portal[Next Biome Portal]
```

## 3. Phaser 3.80+ Engine Verification (via DeepWiki `phaserjs/phaser`)

- **One-way wooden platforms:** `platform.body.checkCollision.down = false` (allows jumping upward through beams while landing cleanly from above; temporarily disabled for `220ms` on `Down + Jump` for drop-through).
- **Melee hitbox overlap:** `this.physics.add.overlap(hitbox, enemies, onHit, processCallback, this)` using Arcade Physics bodies for frame-accurate slash hit detection and backstab checks.
- **Particle systems (Phaser 3.60+/3.80+):** `this.add.particles(x, y, texture, config)` creates a `ParticleEmitter` directly (no deprecated `createEmitter()`).
- **Multi-touch mobile input:** `this.input.addPointer(3)` adds 3 pointers on top of Phaser's 2 default pointers (5 simultaneous touch points total).

## 4. Audio & Music Integration (via SnipSound MCP)

- **Exploration Theme:** *No Way Back (Tense)* — Atlas Veil (`https://snipsound.com/free-music/track/no-way-back-tense-122/`) with Web Audio API dark-ambient / industrial-chiptune synthesizer engine fallback.
- **Boss Battle Theme:** *The Last Stand (Epic)* — Atlas Veil (`https://snipsound.com/free-music/track/the-last-stand-epic-112/`) with aggressive high-BPM synth-metal boss synthesizer engine fallback.
- Automatic crossfade when crossing the Boss Gate into the Abyss Warden Arena, plus instant global **MUTE** toggle in the top-right HUD.

## 5. Module Breakdown

| File | Responsibility |
| :--- | :--- |
| `index.html` | Viewport, Phaser 3.80.1 CDN, non-overlapping mobile HUD & modals |
| `css/style.css` | Pixel-art rendering, strict mobile landscape zones, Rally HP bar |
| `js/data.js` | Weapons, shields/bows, skills, mutations, enemy & boss stats |
| `js/audio.js` | SnipSound track integration, Web Audio synth soundtrack & combat SFX |
| `js/sprites.js` | Procedural 16x16 / 32x32 / 64x80 pixel-art atlas generator (3-tone shading + `#0a0a0e` outline) |
| `js/levelGen.js` | Side-scroller castle biome generator (halls, vertical shafts, treasure vault, shop/altar, boss arena) |
| `js/entities.js` | Enemy FSM (5 unique archetypes), Abyss Warden Boss AI, projectiles & drops |
| `js/game.js` | Phaser 3.80+ `GameScene`: physics, Rally, 3-hit combo, parry, roll i-frames, dynamic scarf, parallax, minimap |
| `js/ui.js` | HUD sync, virtual joystick, non-overlapping touch buttons, mutation altar & loot comparison |
