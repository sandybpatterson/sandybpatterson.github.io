# Stock Sim Bot: developer notes (moved)

The bot's source, release script and full developer notes now live in the
private repo **`sandybpatterson/stock-sim-bot`** (read its `CLAUDE.md` and
`DEVNOTES.md`).

This folder keeps only what the website serves:

| Path | What |
|---|---|
| `index.html` | Download page (linked at the bottom of `bookshelf.html`) |
| `StockSimBot.zip` | What people download |
| `app/` + `app/version.json` | What installed bots auto-update from. The URL must never change. |
| `images/` | Page screenshots |

**Never hand-edit `app/` or the zip.** They are written by `release.py` in the
stock-sim-bot repo (`python release.py --site <this checkout> "notes"`), which
sets the SHA-256 fingerprints installed bots check.
