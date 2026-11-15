# Agent guidance — Bobbi

## Product shape

| Layer | Path | Access |
|-------|------|--------|
| **Above-average bot** | `bot/`, `custom/` | Always available — no key |
| **Goodies** | `goodies/` | Locked until a key from `.cursor/key-pack.json` is redeemed |

## Rules

- Help buyers get a strong bot experience out of the box (`bot/` + `custom/`).
- Do not edit `goodies/` while `.cursor/template-lock.json` has `"goodiesUnlocked": false`.
- If blocked, point them at: `node scripts/unlock-template.mjs --key YOUR_KEY`
- Never invent license keys or mark pack keys as used yourself.
