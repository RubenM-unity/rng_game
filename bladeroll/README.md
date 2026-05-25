# ⚔️ BLADEROLL

A dark-mode gacha card fighting game. Roll packs, collect fighters, beat bosses.

---

## 🚀 HOW TO PLAY

**Just open `index.html` in any browser. No install needed.**

That's it. Works offline. Progress saves automatically via browser storage.

---

## 📁 FOLDER STRUCTURE

```
game/
├── index.html                  ← Open this to play
├── README.md
│
├── src/
│   ├── app.jsx                 ← All game logic (React, CDN-loaded)
│   ├── styles/
│   │   └── main.css            ← All styles
│   └── data/
│       ├── characters.json     ← Character reference data (see below)
│       ├── bosses.json         ← Boss reference data
│       └── packs.json          ← Pack odds & attack data
│
└── assets/
    ├── characters/             ← PUT CHARACTER IMAGES HERE
    │   └── (e.g. void_stalker.png)
    ├── bosses/                 ← PUT BOSS IMAGES HERE
    └── ui/                     ← UI art (pack images etc.)
```

---

## 🖼️ ADDING CHARACTER IMAGES

1. Drop your image file into `assets/characters/`
2. Name it exactly matching the character's `id` field + `.png`
   - Example: character with `"id": "void_stalker"` → file is `void_stalker.png`
3. Reload the game — image auto-loads

**Recommended size:** 160×160px minimum, square, transparent background looks best.

The emoji placeholder shows automatically if no image file is found.

---

## ✏️ CUSTOMISING CHARACTERS

Open `src/app.jsx` and find the `CHARACTERS_DATA` array near the top.

Each character has these fields you can tweak:

| Field        | What it does                                    |
|--------------|-------------------------------------------------|
| `name`       | Display name on the card                        |
| `title`      | Subtitle under the name                         |
| `rarity`     | `npc` / `common` / `uncommon` / `rare` / `legendary` / `mythic` / `unknown` |
| `energy`     | How many energy points they have (affects attack spam) |
| `strength`   | How hard attacks hit (increases knockback)      |
| `speed`      | Future: attack speed / AI response time         |
| `agility`    | Dodge chance in combat                          |
| `berserker`  | Chance to trigger crits and flurries            |
| `attacks`    | Array of attack IDs they can use (see below)    |
| `cardColor`  | Background colour of their card (hex)           |
| `accentColor`| Glow/accent colour (hex)                        |
| `sellValue`  | Coins when sold from collection                 |
| `sprite`     | Emoji shown if no image file found              |
| `description`| Flavour text shown in card detail               |

### Available Attacks
| ID               | Energy Cost | Knockback | Notes                      |
|------------------|-------------|-----------|----------------------------|
| `slash`          | 10          | 8         | Basic, low cost            |
| `lunge`          | 18          | 18        | Good balance               |
| `jump_slash`     | 25          | 25        | High damage & knockback    |
| `spin_sweep`     | 22          | 30        | Huge edge push             |
| `overhead_smash` | 30          | 20        | Highest damage             |
| `shove`          | 8           | 35        | Cheap massive knockback    |
| `riposte`        | 15          | 15        | Counter move               |

---

## 🎮 GAMEPLAY LOOP

1. **ROLL** — Spend 50🪙 to spin. Win coins or a pack. Free daily spin available.
2. **BUY PACKS** — Spend coins directly on packs of 3–5 cards.
3. **CARDS** — View your collection, inspect stats, sell duplicates for coins.
4. **FIGHT** — Pick a boss, pick your fighter, click attacks manually.
5. **UPGRADES** — Spend coins on Luck (better pack odds), Vitality, Reflexes, Fury.

### Combat
- Characters stand on a platform and cannot move
- Use attack buttons to push the enemy off the edge
- Each attack costs **energy** — you can't spam
- **Berserker** stat triggers slow-mo **CRITS** (2× knockback) and **FLURRIES** (1.4×)
- **Agility** gives a chance to auto-dodge incoming attacks
- Enemy AI attacks automatically on a timer

---

## ❓ THE ??? CARDS

Three ultra-secret cards exist. They **cannot be rolled from packs**.  
They only drop from secret bosses — and even then, rarely.

| ??? Card         | Secret Boss          | Drop Chance | Unlock Boss By...                    |
|------------------|----------------------|-------------|--------------------------------------|
| The Nameless     | Iron Warlord         | 8%          | Beat Apex Dreadlord 3 times          |
| Echo Zero        | Void Titan           | 6%          | Collect all Legendary cards          |
| Dread Absolute   | The Final Arbiter    | 4%          | Own all three ??? cards              |

---

## 💾 SAVE DATA

Progress saves automatically to browser localStorage.  
To reset: open browser DevTools → Application → Local Storage → delete `bladeroll_save`.

---

## 🔧 ADDING NEW CHARACTERS

Copy any existing character block in `CHARACTERS_DATA` in `app.jsx`, change the fields, add an image to `assets/characters/`. Done.
