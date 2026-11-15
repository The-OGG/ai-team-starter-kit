# Bobbi

**Above-average bot included. Key pack unlocks the goodies.**

## Product

1. **Base** — Ships with a solid, above-average bot (`bot/`). Buyers can customize in `custom/`. No key needed.
2. **Key pack** — Made-up starter keys in `.cursor/key-pack.json` (replace with real sale keys later).
3. **Goodies** — Locked in `goodies/` until a key is redeemed.

```bash
# See unused keys
node scripts/unlock-template.mjs --list-keys

# Unlock goodies (trips the agent lock switch)
node scripts/unlock-template.mjs --key BOBBI-GOODIE-A7K9

# Status
node scripts/unlock-template.mjs --status
```

## Starter key pack (initial / made-up)

| Key | Label |
|-----|--------|
| `BOBBI-GOODIE-A7K9` | Starter pack key 1 |
| `BOBBI-GOODIE-M2QX` | Starter pack key 2 |
| `BOBBI-GOODIE-R4WP` | Starter pack key 3 |
| `BOBBI-GOODIE-H8TN` | Starter pack key 4 |
| `BOBBI-GOODIE-Z1LC` | Starter pack key 5 |

Each key can be redeemed once. Swap this pack for store-issued keys when you go live.

## Layout

| Path | Role |
|------|------|
| `bot/` | Above-average bot (included) |
| `custom/` | Buyer tweaks (always editable) |
| `goodies/` | Extras unlocked by a key |
| `.cursor/key-pack.json` | The key pack |
| `.cursor/template-lock.json` | Lock + goodies unlock state |
| `.cursor/hooks/protect-templates.py` | Blocks Agent edits on locked goodies |
| `scripts/unlock-template.mjs` | Redeem a key |

## Dev override

Set `"enabled": false` in `.cursor/template-lock.json` (or redeem any pack key) while building the template yourself.
