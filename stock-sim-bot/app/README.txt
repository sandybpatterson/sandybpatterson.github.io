STOCK SIM BOT 2.1
Paper money only. No real trades, no account, no risk.

WHAT IT DOES
A bot with a pretend $10,000 day-trades on its own. Every trade pays the
real costs: the bid-ask spread, slippage, the SEC fee and FINRA trading fee
on sells, and a commission (set to $0, like most brokers). It never holds
overnight. The whole time it keeps score against simply buying the index
and holding it.

SETUP (Windows)
1. Install Python from python.org. Tick "Add Python to PATH" in the installer.
2. Double-click run_bot.bat.
3. A setup guide opens the first time. It explains how the bot works,
   installs the add-ons for real prices with one button, and lets you pick
   a risk style. Reopen it any time with the Setup guide button.

THE FOUR TABS
Dashboard          Live: trades on today's real prices (8:30 AM - 3:00 PM
                   Central, weekdays). Practice: made-up stocks, any time,
                   with a speed slider. Practice proves nothing about real
                   money; it's for watching the bot work.
Real history test  Replays the last 7 days of real 1-minute prices (or 60
                   days of 5-minute prices) in seconds. "Find better
                   settings" tries 63 combinations on the earlier days, then
                   checks the top 5 on later days they never saw.
Settings           Careful / Normal / Aggressive presets, and every number
                   the bot uses, each with an explanation.
How it works       Plain-English explanation of everything.

THE STRATEGY
Buys when a stock's short average price (default 5 minutes) climbs above
its long average (default 20 minutes). Sells on a stop-loss (default -1%),
a take-profit (default +2%), when the trend flips back down, or 10 minutes
before the close. The trade log says which rule fired for every trade.

UPDATES
Settings > Updates has three switches, all on by default:
  Check for updates        looks on sandybpatterson.github.io at start and
                           every 6 hours
  Install automatically    downloads the new version, checks each file's
                           fingerprint, keeps a .bak of the old one
  Restart automatically    saves your account, reopens in the new version,
                           and picks back up if it was trading
Turn auto-install off and it shows an "Install update" bar instead.
"Check for updates now" is at the bottom of Settings.
Updates only replace stock_sim_bot.py and README.txt. Your settings,
accounts and trade logs are never touched.

FILES IT MAKES (next to the script)
settings.json                       your settings
state_fake.json / state_live.json   saved accounts, so you can close and resume
trades_fake.csv / trades_live.csv   every trade, opens in Excel

HOW TO KNOW IF IT COULD MAKE REAL MONEY
"Bot vs. holding" is the number that matters. If it's positive on the
unseen days in the Real history test AND stays positive over weeks of Live
mode, the strategy might have an edge. Usually it won't. Finding that out
with fake money is the point.

FEE RATES USED (change in Settings if they move)
SEC fee:   $20.60 per $1 million sold (since April 4, 2026)
FINRA TAF: $0.000195 per share sold, max $9.79 per trade (2026 rate)

Not financial advice.
