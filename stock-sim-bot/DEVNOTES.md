# Stock Sim Bot: developer notes

Handoff notes for whoever works on the bot next (Claude Code or otherwise).
Owner: Trenton (pen name Sandy B. Patterson). Prefers short, direct answers.

## What it is
A paper-money day-trading bot in one Python file with a tkinter window.
It trades a pretend $10,000, charges itself every real cost, never holds
overnight, and is scored against just buying and holding SPY. It never
touches a real brokerage. Keep it that way.

## Where things are
| Path | What |
|---|---|
| `stock-sim-bot/index.html` | Download page (linked at the bottom of `bookshelf.html`) |
| `stock-sim-bot/StockSimBot.zip` | What people download: `StockSimBot/stock_sim_bot.py`, `run_bot.bat`, `README.txt` |
| `stock-sim-bot/app/` | What installed bots auto-update from. **Source of truth for the current code.** |
| `stock-sim-bot/app/version.json` | `{version, notes, files: {name: sha256}}` |
| `stock-sim-bot/release.py` | Builds `app/`, `version.json` and the zip |
| `stock-sim-bot/images/` | Page screenshots (history-test.png uses SAMPLE data; caption says so) |

`run_bot.bat` lives only inside the zip. Get it with `unzip -p stock-sim-bot/StockSimBot.zip StockSimBot/run_bot.bat`.
It is deliberately NOT auto-updatable (cmd.exe is running it while the bot runs).

## Releasing a new version (do all of it, in order)
1. Edit `stock_sim_bot.py`, bump `VERSION = "x.y"` near the top.
2. `python stock_sim_bot.py --test` must print `Self-test OK`.
3. `python stock-sim-bot/release.py <stock_sim_bot.py> <README.txt> <run_bot.bat> "One-line notes"`
4. Update the version text on `stock-sim-bot/index.html` (`Version x.y &middot; ...`) and the version history below.
5. Commit and push to `main`. Installed bots pick it up on next start or within 6 hours.

Never hand-edit files in `app/`. The SHA-256 in `version.json` must match or
every bot refuses the update (by design). A syntax error is also caught: the
updater `compile()`s the new script before swapping it in.

## Version history
- **1.0** (2026-12-12): window, fake market + real Yahoo prices, cost model, save/resume, trade CSV.
- **2.0** (2026-12-13): 4 tabs (Dashboard, Real history test, Settings, How it works); first-run setup guide with one-click `pip install yfinance tzdata`; Careful/Normal/Aggressive presets; settings finder; trade log explains every trade.
- **2.1** (2026-12-13): self-updating (Settings > Updates: check, auto-install, auto-restart). Current version.
- 2.0 copies cannot self-update; users must re-download once (the page says so).

## Code map (stock_sim_bot.py)
- `DEFAULTS`, `PRESETS`, `SETTING_FIELDS`: all settings. User copy saved to `settings.json` next to the script. `SETTING_FIELDS` drives the Settings form (kinds: int, pct, money, float, bps, list, text, bool).
- Cost model: `half_spread`, `slippage`, `sell_fees` (SEC $20.60/$1M sold since 2026-04-04; FINRA TAF $0.000195/share, max $9.79, 2026 rate). Re-check these yearly.
- `Portfolio`: cash, positions, fees, trade log, benchmark.
- `Strategy`: MA crossover. Settings are in minutes; `n()` converts to bars (5-min bars in the 60-day test).
- `FakeMarket`: practice market. `fake_trendiness` 0.05 is deliberately realistic. At 0.25 the bot looks like a genius, which teaches the wrong lesson.
- `LiveMarket`, `fetch_history`, `frame_to_rows`, `_close_frame`: yfinance. Handles MultiIndex columns and single-ticker frames; converts to US/Eastern; keeps 9:30-16:00 only.
- `Engine`: modes `fake`, `live`, `sim` (replay). Saves `state_<mode>.json` and `trades_<mode>.csv`.
- `backtest`, `find_settings`: replay and the 63-combo grid with a 70/30 train/unseen-day split. Only the top 5 are re-run on unseen days.
- Updates: `check_update`, `install_update` (allow-list `UPDATABLE`, SHA-256, `.bak`), `relaunch` (`pythonw.exe` on Windows, `--resume <mode>`). `SSB_UPDATE_URL` env var overrides the update URL for testing.
- `run_gui`: `App` (tabs, loop every 100 ms, threads report back through queues) and `Wizard` (5-page setup guide).

## Testing
- `python stock_sim_bot.py --test`: fee math, presets, 10 practice days, 7-day replay and settings finder on synthetic rows.
- GUI: on Linux use `xvfb-run` and drive widgets from a small harness that subclasses `tk.Tk` (find buttons by text, `.invoke()`, screenshot with ImageMagick `import -window root`). Mock `have_yfinance` and `fetch_history` to use `synthetic_rows()`.
- Updates: serve a folder with a bumped `stock_sim_bot.py` + `version.json` via `python -m http.server`, run with `SSB_UPDATE_URL=http://localhost:PORT/app/`. Use a persistent Xvfb (not `xvfb-run`) so the relaunched copy has a display.

## Known gaps / not yet verified
- **Real Yahoo downloads have never been run.** The cloud sandbox that built this couldn't reach Yahoo. The yfinance code paths were tested against mocked DataFrames shaped like yfinance 1.x output. First real run on Trenton's Windows 11 PC is the real test; expect possible fixes in `_close_frame`/`fetch_history`.
- Windows-specific bits untested on Windows: `pythonw.exe` relaunch, `CREATE_NO_WINDOW` pip install, SmartScreen.
- Live mode doesn't know market holidays; it relies on Yahoo's last bar being under 15 min old.
- Spreads are modeled as fixed basis points per ticker (`spread_bps`), not real quotes.
- `live_poll_seconds` (60) and `fake_*` settings aren't on the Settings form (edit `settings.json`).
- The code lives inside the website repo. Planned: give it its own repo and keep publishing releases to `stock-sim-bot/app/` here so existing bots keep updating from the same URL.

## Ideas Trenton may ask for
More strategies (RSI, breakout, VWAP) as a picker; a "why no trade?" explainer; a weekly report of live results; real bid/ask from a broker paper API (Alpaca) instead of modeled spreads.
