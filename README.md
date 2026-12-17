# DEAD PRISON

Hardcore 2D Side-Scroller Action-Platformer Roguelike inspired by *Dead Cells*, *Katana ZERO*, and *Blasphemous*, built with **Phaser 3.80+**.

## Features

- **Side-Scroller Platforming Physics:** `gravity.y = 1150`, crisp `310 px/s` run speed, double jump with dust puff, drop-through one-way wooden platforms (`Down + Jump`), and `0.26s` invulnerable Roll-Dash (`i-frames`) that passes through enemies.
- **Dead Cells Combat System:**
  - **3-Hit Melee Combo** with `45ms` Hitstop & knockback on the heavy 3rd strike.
  - **Rally System:** Lost HP turns bright orange for `2.5s` — strike enemies to recover it!
  - **Shield Parry:** `0.35s` parry window triggers white flash, `60ms` Hitstop, `1.6s` enemy stun, `3x` reflected projectiles, and `+10 HP` heal.
  - **Ranged Bow & Skills:** Hunting Bow (`8` reusable arrows that return on kill or after `5s`), Fire Grenade, and Bear Trap (`5s` cooldown).
  - **Healing Flask:** `2` charges restoring `55%` HP over a `0.75s` interruptible drinking animation.
- **Custom Pixel-Art Generator (`js/sprites.js`):** 16x16, 32x32, and 64x80 pixel grids with `#0a0a0e` outlines, 3-tone shading, animated hero with a dynamic physics-simulated crimson scarf, 5 unique enemies, and the **Abyss Warden** boss.
- **3-Layer Parallax Citadel:** Moonlit gothic vaults (`0.15`), stone pillars & chains (`0.4`), flickering wall torches & dust (`1.0`).
- **Mobile-First Landscape UI:** Strict non-overlapping touch zones with virtual movement stick and ergonomic action buttons.

## Controls

| Action | Keyboard / Mouse | Mobile Touch |
| :--- | :--- | :--- |
| Move Left / Right | `A` / `D` or `←` / `→` | Bottom-Left Virtual Stick |
| Jump / Double Jump | `W` / `Space` / `↑` | Jump Button |
| Drop Through Platform | `S + Space` / `↓ + Space` | Stick Down + Jump |
| Primary Attack (3-Hit Combo) | `J` / `Z` / Left Click | Attack Button |
| Roll / Dash (i-frames) | `Shift` / `K` / Right Click | Roll Button |
| Shield Parry / Bow | `L` / `X` | Shield / Bow Button |
| Skill (Grenade / Trap) | `Q` | Skill Button |
| Healing Flask | `H` | Flask / Action Button |
| Interact (Chest / Shop / Altar / Loot) | `E` | Flask / Action Button (highlights) |
| Pause / Mute | `Esc` / `M` | Top-Right Buttons |

## Run Locally

Serve the repository root with any static HTTP server:

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser (desktop or mobile landscape).
