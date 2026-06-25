# Unruggabull: RugCo Alley — Game Review
*Reviewed: 2026-06-25*

---

## What It Is

A fast-paced 2D browser-based platformer/shoot-em-up with a crypto rug-pull parody theme. You play an armored bull blasting flying carpet enemies (carpshits) through escalating waves until triggering a cinematic boss fight against "The Rugfather." Built entirely in vanilla JavaScript and HTML5 Canvas — no frameworks, no build step.

---

## Architecture & Tech Stack

- **Language:** Vanilla ES6 modules
- **Rendering:** HTML5 Canvas 2D (960x540)
- **Audio:** HTML5 Audio elements
- **Build:** None — open `index.html` in browser and go

**38 source modules** organized cleanly:

```
src/
  constants/       # Tuning values (player, physics, timing, blaster, game states)
  enemies/         # Carpshit enemy logic
  levels/          # Modular level system (RugCo Alley only so far)
    rugcoAlley/    # Background, boss entity, boss AI, intro/defeat scenes, orchestrator
  projectiles/     # Player bullets + boss flaming carpet projectiles
  utils/           # Scene helpers
  game.js          # Dev tools, restart UI
  controller.js    # Game lifecycle
  state.js         # Centralized state (getters/setters)
  update.js        # Main update loop
  render.js        # Rendering pipeline
  physics.js       # Gravity + platform collision
  collision.js     # AABB detection
  player.js        # Player object + input
  input.js         # Keyboard events
  ui.js            # HUD + overlays
  sound.js         # Audio management
  assets.js        # Sprite preloading
```

---

## Gameplay Loop

1. Title screen with music
2. "Start Game" → 1s fade → Controls screen
3. Wave 1 banner → gameplay begins
4. Every 15 kills: difficulty increases, wave banner appears
5. Wave 6: screen shake + flash → cinematic boss entrance
6. Boss fight (5 phases, escalating attacks)
7. Victory → congrats screen; or death → game over + restart

---

## Core Mechanics

**Player**
- A/D move, Space jump, C crouch, F/J/Enter fire
- 20 HP; 1.5s invulnerability after hit
- Blaster energy: 30 charges, 600ms recharge per charge

**Enemies (Carpshits)**
- Fly left across screen in upper/lower tiers
- Speed scales with difficulty (1.5x at wave 6)
- Respawn delay decreases at higher difficulty

**Boss (Rugfather)**
- 5 HP phases with unique attack patterns per phase
- Phases 3+ spawn flaming carpet projectiles (take 2 hits to destroy)
- Cinematic entrance and defeat sequences via a declarative timeline/orchestrator system
- Attack cooldowns compress from 1000ms → 400ms across phases

---

## What's Working Well

**Architecture:** The modular breakdown is genuinely good for a solo vanilla JS game. State in one place, physics isolated, AI separated from rendering — this is better structured than most games this size.

**Timeline/Orchestrator System:** The cutscene scripting (tween, wait, playSound, etc.) is a real highlight. It makes the boss intro and defeat sequences readable and extensible.

**Constants Isolation:** All tuning values live in `/constants/`. Adjusting feel is straightforward.

**Boss Fight:** Multi-phase design, carpet projectiles with grow animation and 2-hit durability, voice lines, screen shake — the boss encounter has genuine production value.

**DevTools Overlay:** Ctrl+Shift+Q shows hitboxes and lets you adjust kill threshold mid-session. Smart inclusion.

**No Dependencies:** Nothing to install, nothing to break. Just works.

---

## Gaps & Rough Edges

**Content**
- Only one level implemented; level registry exists but is empty beyond RugCo Alley
- Boss phase attack variety could be expanded (phases feel similar in later waves)

**Missing Quality-of-Life**
- No pause menu
- No volume control or mute button
- No settings persistence (localStorage)
- Controls screen only appears at first load; no in-game reminder
- Difficulty only tunable via DevTools, not a main menu option

**Platform / Input**
- Keyboard-only; no gamepad support
- Mobile shows a gallery instead of the game (intentional, but limits reach)
- Multiple fire keys (F, J, Enter) — Enter in particular could conflict with browser defaults

**Accessibility**
- No colorblind mode
- No subtitles for voice lines
- No screen reader considerations

**Code-level**
- `render.js` is large; some draw logic could be extracted to per-entity draw functions
- Collision is O(n²) bullets vs enemies — fine now, would need attention if enemy counts grow significantly
- Restart logic has multiple safety resets (`resetGame()`, `restartBossBattle()`) suggesting historical fragility there

---

## Version History Summary

| Version | Highlights |
|---------|-----------|
| v0.0.1 | Initial release |
| v0.0.2 | Crouching, difficulty scaling, DevTools, ES Modules refactor |
| v0.0.3 | 960x540 resolution, Rugfather boss, timeline/level system |
| v0.0.4 | Carpet shootdown mechanic, wave banners, screen shake, defeat cinematics |
| v0.0.5 | Blaster energy system, invulnerability fixes |
| v0.1.0 | Boss restart fix, damage standardization |

---

## Bottom Line

This is a polished, complete game for a solo vanilla JS project. The boss fight in particular punches above its weight — cinematic entrance, multi-phase AI, voice acting, and carpet projectiles all landing together. The architecture is maintainable and extensible; adding a second level or boss would be straightforward.

The main thing holding it back from wider play is quality-of-life: no pause, no volume control, keyboard-only. Those are solvable without touching core systems. The single-level content limit is the bigger creative gap — the engine is clearly ready for more.
