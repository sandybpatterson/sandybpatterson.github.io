#!/usr/bin/env python3
"""
Stock Sim Bot v2 - a paper-trading day-trading bot that runs in its own window.

NO REAL MONEY. It pretends to have $10,000, trades on its own, charges itself
every realistic cost (bid-ask spread, slippage, SEC fee, FINRA TAF, commission),
and keeps score against simply buying the index fund and holding it.

Tabs
  Dashboard       Live (real prices) or Practice (fake market) trading.
  Real history    Replays the last 7 days (1-minute) or 60 days (5-minute) of
                  REAL prices through the bot in seconds. Also finds better
                  settings and checks them on days they never saw.
  Settings        Risk presets and every number the bot uses, with help text.
  How it works    Plain-English explanation.

Run:   python stock_sim_bot.py     (or double-click run_bot.bat)
Test:  python stock_sim_bot.py --test

Files it keeps next to this script:
  settings.json                      your settings
  state_fake.json / state_live.json  saved accounts (close and resume)
  trades_fake.csv / trades_live.csv  every trade, opens in Excel
"""

import copy
import csv
import itertools
import json
import math
import os
import queue
import random
import shutil
import subprocess
import sys
import threading
import time
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
SETTINGS_PATH = os.path.join(HERE, "settings.json")
VERSION = "2.1"
UPDATE_URL = os.environ.get("SSB_UPDATE_URL",
                            "https://sandybpatterson.github.io/stock-sim-bot/app/")
UPDATE_EVERY_HOURS = 6

# --------------------------------------------------------------------------
# DEFAULT SETTINGS (the Settings tab edits a copy saved in settings.json)
# --------------------------------------------------------------------------
DEFAULTS = {
    "starting_cash": 10000.00,
    "live_watchlist": ["SPY", "QQQ", "AAPL", "MSFT", "NVDA", "AMD", "TSLA", "F"],
    "live_benchmark": "SPY",
    "live_poll_seconds": 60,

    "fake_watchlist": ["ACME", "BOLT", "CRUX", "DYNO", "EMBR", "FIZZ", "GRIT"],
    "fake_benchmark": "INDX",
    "fake_trendiness": 0.05,

    "commission_per_trade": 0.00,
    "sec_fee_per_million": 20.60,
    "taf_per_share": 0.000195,
    "taf_max": 9.79,
    "spread_bps": {"SPY": 1, "QQQ": 1, "INDX": 1, "F": 8, "default": 4},
    "slippage_bps": 2,

    "fast_ma": 5,
    "slow_ma": 20,
    "stop_loss_pct": 0.010,
    "take_profit_pct": 0.020,
    "min_hold_minutes": 3,
    "max_position_pct": 0.20,
    "max_positions": 4,
    "flat_before_close_min": 10,

    "update_check": True,          # look for a newer version on start and every 6 hours
    "update_auto_install": True,   # install it without asking
    "update_auto_restart": True,   # restart into the new version right away
}

PRESETS = {
    "Careful": {"fast_ma": 10, "slow_ma": 30, "stop_loss_pct": 0.005, "take_profit_pct": 0.010,
                "max_position_pct": 0.10, "max_positions": 3, "min_hold_minutes": 5},
    "Normal": {k: DEFAULTS[k] for k in ("fast_ma", "slow_ma", "stop_loss_pct", "take_profit_pct",
                                         "max_position_pct", "max_positions", "min_hold_minutes")},
    "Aggressive": {"fast_ma": 3, "slow_ma": 12, "stop_loss_pct": 0.020, "take_profit_pct": 0.040,
                   "max_position_pct": 0.35, "max_positions": 5, "min_hold_minutes": 2},
}

# (key, label, kind, help). kind: money, int, pct, bps, float, list, text
SETTING_FIELDS = [
    ("__h", "Strategy: when to buy", None, None),
    ("fast_ma", "Short average (minutes)", "int",
     "The bot averages each stock's price over this many recent minutes. Smaller reacts faster "
     "but gets fooled by noise more often."),
    ("slow_ma", "Long average (minutes)", "int",
     "A longer, steadier average. The bot BUYS when the short average climbs above this one, "
     "which suggests the price has started rising. Must be bigger than the short average."),
    ("__h", "Strategy: when to sell", None, None),
    ("stop_loss_pct", "Stop-loss (%)", "pct",
     "Sell if the stock falls this far below what the bot paid. Smaller = smaller losses but "
     "more trades that get shaken out."),
    ("take_profit_pct", "Take-profit (%)", "pct",
     "Sell and keep the gain once the stock rises this far above what the bot paid."),
    ("min_hold_minutes", "Minimum hold (minutes)", "int",
     "Ignore the trend-flip sell signal until the bot has held at least this long. "
     "Stop-loss and take-profit still work immediately."),
    ("flat_before_close_min", "Sell everything before close (minutes)", "int",
     "Day traders don't hold overnight. Everything is sold this many minutes before 4:00 PM Eastern."),
    ("__h", "Risk: how much to bet", None, None),
    ("max_position_pct", "Max in one stock (%)", "pct",
     "Never put more than this share of the account into a single stock."),
    ("max_positions", "Max stocks at once", "int",
     "How many different stocks the bot may hold at the same time."),
    ("starting_cash", "Starting cash ($)", "money",
     "Pretend money the account starts with. Takes effect when you press Reset."),
    ("__h", "What to watch", None, None),
    ("live_watchlist", "Stocks to trade (real prices)", "list",
     "Ticker symbols separated by commas. Busy, big-name stocks have the smallest spreads."),
    ("live_benchmark", "Compare against", "text",
     "The index fund the bot is scored against. SPY tracks the S&P 500."),
    ("__h", "Costs (leave these unless fees change)", None, None),
    ("commission_per_trade", "Commission per trade ($)", "money",
     "Most big US brokers charge $0 for stocks now."),
    ("slippage_bps", "Slippage (basis points)", "bps",
     "Extra price lost on every fill because real orders never land at the perfect price. "
     "1 basis point = 0.01%."),
    ("sec_fee_per_million", "SEC fee ($ per $1M sold)", "float",
     "Charged on every sale. $20.60 since April 4, 2026."),
    ("taf_per_share", "FINRA fee ($ per share sold)", "float",
     "FINRA's Trading Activity Fee. $0.000195 per share in 2026."),
    ("taf_max", "FINRA fee cap per trade ($)", "money", "The most the FINRA fee can be on one trade."),
    ("__h", "Updates", None, None),
    ("update_check", "Check for updates", "bool",
     "Look for a newer version on sandybpatterson.github.io when the bot starts and every 6 hours."),
    ("update_auto_install", "Install updates automatically", "bool",
     "Download and install new versions without asking. Each download is checked against a "
     "fingerprint first, and your settings, accounts and trade logs are never touched."),
    ("update_auto_restart", "Restart automatically after installing", "bool",
     "Close and reopen into the new version right away. Your account is saved first, and if the "
     "bot was trading it picks back up. It waits if a Real history test is running."),
]


def load_settings():
    cfg = copy.deepcopy(DEFAULTS)
    if os.path.exists(SETTINGS_PATH):
        try:
            with open(SETTINGS_PATH) as f:
                saved = json.load(f)
            for k, v in saved.items():
                if k in cfg:
                    cfg[k] = v
        except Exception:
            pass
    return cfg


def save_settings(cfg):
    keep = {k: cfg[k] for k in DEFAULTS}
    with open(SETTINGS_PATH, "w") as f:
        json.dump(keep, f, indent=2)


def validate(cfg):
    """Returns an error message, or None if the settings make sense."""
    if cfg["fast_ma"] < 1 or cfg["slow_ma"] < 2:
        return "Averages must be at least 1 and 2 minutes."
    if cfg["fast_ma"] >= cfg["slow_ma"]:
        return "The short average must be smaller than the long average."
    if not 0 < cfg["stop_loss_pct"] < 0.5:
        return "Stop-loss should be between 0% and 50%."
    if not 0 < cfg["take_profit_pct"] < 1:
        return "Take-profit should be between 0% and 100%."
    if not 0 < cfg["max_position_pct"] <= 1:
        return "Max in one stock must be between 0% and 100%."
    if cfg["max_positions"] < 1:
        return "Max stocks at once must be at least 1."
    if cfg["starting_cash"] < 100:
        return "Starting cash must be at least $100."
    if not cfg["live_watchlist"]:
        return "Add at least one stock to trade."
    if not 0 <= cfg["flat_before_close_min"] < 390:
        return "Sell-before-close must be between 0 and 389 minutes."
    return None


# --------------------------------------------------------------------------
# Cost model
# --------------------------------------------------------------------------
def ceil_cent(x):
    if x <= 0:
        return 0.0
    return math.ceil(round(x * 100, 6)) / 100


def half_spread(cfg, ticker):
    bps = cfg["spread_bps"].get(ticker, cfg["spread_bps"]["default"])
    return bps / 2 / 10000


def slippage(cfg):
    return cfg["slippage_bps"] / 10000


def sell_fees(cfg, shares, proceeds):
    sec = ceil_cent(proceeds * cfg["sec_fee_per_million"] / 1_000_000)
    taf = 0.0
    if shares > 0 and cfg["taf_per_share"] > 0:
        taf = min(max(ceil_cent(shares * cfg["taf_per_share"]), 0.01), cfg["taf_max"])
    return sec, taf


# --------------------------------------------------------------------------
# Paper portfolio
# --------------------------------------------------------------------------
class Portfolio:
    def __init__(self, cfg):
        self.cfg = cfg
        self.start_cash = cfg["starting_cash"]
        self.cash = self.start_cash
        self.positions = {}
        self.fees = {"commission": 0.0, "sec": 0.0, "taf": 0.0}
        self.spread_cost = 0.0
        self.realized = 0.0
        self.wins = 0
        self.losses = 0
        self.trades = []
        self.bench_shares = 0.0
        self.bench_start_price = None
        self.new_trades = []

    def buy(self, t, mid, dollars, stamp, reason):
        px = mid * (1 + half_spread(self.cfg, t) + slippage(self.cfg))
        comm = self.cfg["commission_per_trade"]
        shares = int((dollars - comm) // px)
        if shares <= 0:
            return None
        cost = shares * px + comm
        if cost > self.cash:
            return None
        self.cash -= cost
        self.fees["commission"] += comm
        self.spread_cost += shares * (px - mid)
        self.positions[t] = {"shares": shares, "cost": cost, "entry": px, "held": 0}
        return self._log(stamp, "BUY", t, shares, px, comm, None, reason)

    def sell(self, t, mid, stamp, reason):
        p = self.positions.pop(t, None)
        if not p:
            return None
        px = mid * (1 - half_spread(self.cfg, t) - slippage(self.cfg))
        gross = p["shares"] * px
        sec, taf = sell_fees(self.cfg, p["shares"], gross)
        comm = self.cfg["commission_per_trade"]
        net = gross - sec - taf - comm
        self.cash += net
        self.fees["sec"] += sec
        self.fees["taf"] += taf
        self.fees["commission"] += comm
        self.spread_cost += p["shares"] * (mid - px)
        pnl = net - p["cost"]
        self.realized += pnl
        if pnl > 0:
            self.wins += 1
        else:
            self.losses += 1
        return self._log(stamp, "SELL", t, p["shares"], px, sec + taf + comm, pnl, reason)

    def _log(self, stamp, side, t, shares, px, fees, pnl, reason):
        tr = {"time": stamp, "side": side, "ticker": t, "shares": shares,
              "price": round(px, 4), "fees": round(fees, 2),
              "pnl": None if pnl is None else round(pnl, 2), "reason": reason}
        self.trades.append(tr)
        del self.trades[:-1000]
        self.new_trades.append(tr)
        return tr

    def equity(self, prices):
        val = self.cash
        for t, p in self.positions.items():
            val += p["shares"] * prices.get(t, p["entry"])
        return val

    def start_benchmark(self, mid, ticker):
        px = mid * (1 + half_spread(self.cfg, ticker) + slippage(self.cfg))
        self.bench_shares = self.start_cash / px
        self.bench_start_price = mid

    def bench_value(self, mid):
        if not self.bench_shares or mid is None:
            return self.start_cash
        return self.bench_shares * mid

    def total_fees(self):
        return sum(self.fees.values())

    def to_dict(self):
        return {k: getattr(self, k) for k in (
            "start_cash", "cash", "positions", "fees", "spread_cost", "realized",
            "wins", "losses", "trades", "bench_shares", "bench_start_price")}

    def load_dict(self, d):
        for k, v in d.items():
            setattr(self, k, v)


# --------------------------------------------------------------------------
# Strategy: moving-average crossover with stops
# --------------------------------------------------------------------------
class Strategy:
    def __init__(self, cfg, watchlist, bar_minutes=1):
        self.cfg = cfg
        self.watchlist = watchlist
        self.bar = bar_minutes
        self.hist = {}

    def n(self, key):
        """Convert a setting in minutes to a number of price bars."""
        return max(1, int(round(self.cfg[key] / self.bar)))

    def keep(self):
        return self.n("slow_ma") + 3

    def append(self, prices):
        for t, p in prices.items():
            h = self.hist.setdefault(t, [])
            h.append(p)
            del h[:-self.keep()]

    def set_history(self, closes):
        for t, series in closes.items():
            self.hist[t] = list(series[-self.keep():])

    @staticmethod
    def ma(h, n, back=0):
        seg = h[len(h) - n - back: len(h) - back]
        return sum(seg) / n

    def decide(self, pf, prices, allow_entries, stamp):
        c = self.cfg
        fast, slow = self.n("fast_ma"), self.n("slow_ma")
        if fast >= slow:
            slow = fast + 1
        min_hold = self.n("min_hold_minutes")

        for t, pos in list(pf.positions.items()):
            if t not in prices:
                continue
            pos["held"] += 1
            mid = prices[t]
            h = self.hist.get(t, [])
            change = mid / pos["entry"] - 1
            reason = None
            if change <= -c["stop_loss_pct"]:
                reason = f"stop-loss: down {abs(change):.2%} from buy price"
            elif change >= c["take_profit_pct"]:
                reason = f"take-profit: up {change:.2%} from buy price"
            elif (len(h) >= slow and pos["held"] >= min_hold
                  and self.ma(h, fast) < self.ma(h, slow)):
                reason = (f"trend flipped: {c['fast_ma']}-min avg fell below "
                          f"{c['slow_ma']}-min avg ({change:+.2%})")
            if reason:
                pf.sell(t, mid, stamp, reason)

        if not allow_entries:
            return

        cands = []
        for t in self.watchlist:
            if t in pf.positions or t not in prices:
                continue
            h = self.hist.get(t, [])
            if len(h) < slow + 1:
                continue
            f_now, s_now = self.ma(h, fast), self.ma(h, slow)
            f_prev, s_prev = self.ma(h, fast, 1), self.ma(h, slow, 1)
            if f_prev <= s_prev and f_now > s_now:
                cands.append((f_now / s_now - 1, t))
        cands.sort(reverse=True)
        for gap, t in cands:
            if len(pf.positions) >= c["max_positions"]:
                break
            dollars = min(pf.equity(prices) * c["max_position_pct"], pf.cash)
            if dollars < 50:
                break
            pf.buy(t, prices[t], dollars, stamp,
                   f"trend up: {c['fast_ma']}-min avg crossed above "
                   f"{c['slow_ma']}-min avg (+{gap:.2%})")


# --------------------------------------------------------------------------
# Practice (fake) market
# --------------------------------------------------------------------------
class FakeMarket:
    MINUTES = 390

    def __init__(self, cfg, seed=None):
        self.cfg = cfg
        self.rng = random.Random(seed)
        self.bench = cfg["fake_benchmark"]
        self.tickers = list(cfg["fake_watchlist"])
        self.day = 1
        self.minute = 0
        self.prices = {self.bench: 500.0}
        self.vol = {self.bench: 0.011}
        self.beta = {self.bench: 1.0}
        self.drift = {}
        for t in self.tickers:
            self.prices[t] = round(self.rng.uniform(15, 400), 2)
            self.vol[t] = self.rng.uniform(0.015, 0.04)
            self.beta[t] = self.rng.uniform(0.6, 1.6)
        for t in self.prices:
            self.drift[t] = 0.0

    def stamp(self):
        tm = datetime(2000, 1, 1, 9, 30) + timedelta(minutes=self.minute)
        return f"Day {self.day} {tm.strftime('%I:%M %p').lstrip('0')}"

    def phase(self):
        if self.minute >= self.MINUTES - self.cfg["flat_before_close_min"]:
            return "closing"
        return "open"

    def tick(self):
        new_day = False
        self.minute += 1
        if self.minute >= self.MINUTES:
            self.day += 1
            self.minute = 0
            new_day = True
        rt = math.sqrt(self.MINUTES)
        market = self.rng.gauss(0, self.vol[self.bench] / rt)
        if new_day:
            market += self.rng.gauss(0, self.vol[self.bench] * 0.4)
        for t in self.prices:
            if self.rng.random() < 1 / 45:
                self.drift[t] = self.rng.gauss(0, self.vol[t] / rt * self.cfg["fake_trendiness"])
            own = 0.0 if t == self.bench else self.rng.gauss(0, self.vol[t] / rt * 0.8)
            jump = self.rng.gauss(0, 0.015) if self.rng.random() < 1 / 2500 else 0.0
            if new_day and t != self.bench:
                own += self.rng.gauss(0, self.vol[t] * 0.3)
            r = self.beta.get(t, 1.0) * market + own + self.drift[t] + jump
            self.prices[t] = max(0.5, self.prices[t] * math.exp(r))
        return dict(self.prices), self.stamp(), self.phase(), new_day

    def to_dict(self):
        return {"day": self.day, "minute": self.minute, "prices": self.prices,
                "vol": self.vol, "beta": self.beta, "drift": self.drift}

    def load_dict(self, d):
        for k, v in d.items():
            setattr(self, k, v)


# --------------------------------------------------------------------------
# Real prices (Yahoo Finance via yfinance)
# --------------------------------------------------------------------------
def have_yfinance():
    try:
        import yfinance  # noqa: F401
        from zoneinfo import ZoneInfo
        ZoneInfo("America/New_York")
        return True
    except Exception:
        return False


def install_yfinance():
    """pip install yfinance tzdata into this Python. Returns (ok, output)."""
    flags = 0x08000000 if os.name == "nt" else 0   # CREATE_NO_WINDOW on Windows
    try:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "--upgrade",
                            "yfinance", "tzdata"], capture_output=True, text=True,
                           creationflags=flags, timeout=600)
        import importlib
        importlib.invalidate_caches()
        return r.returncode == 0, (r.stdout + r.stderr)[-1500:]
    except Exception as e:
        return False, str(e)


def _to_eastern(index):
    if index.tz is None:
        index = index.tz_localize("UTC")
    return index.tz_convert("America/New_York")


def _close_frame(df, tickers):
    if df is None or df.empty:
        raise RuntimeError("Yahoo returned no data (market closed, or a ticker is wrong).")
    close = df["Close"]
    if not hasattr(close, "columns"):
        close = close.to_frame(tickers[0])
    close = close.copy()
    close.index = _to_eastern(close.index)
    return close.ffill()


class LiveMarket:
    def __init__(self, cfg):
        import yfinance
        from zoneinfo import ZoneInfo
        self.yf = yfinance
        self.et = ZoneInfo("America/New_York")
        self.cfg = cfg
        self.tickers = list(dict.fromkeys(cfg["live_watchlist"] + [cfg["live_benchmark"]]))

    def clock_phase(self):
        now = datetime.now(self.et)
        if now.weekday() >= 5:
            return "closed"
        open_t = now.replace(hour=9, minute=30, second=0, microsecond=0)
        close_t = now.replace(hour=16, minute=0, second=0, microsecond=0)
        if not (open_t <= now < close_t):
            return "closed"
        if now >= close_t - timedelta(minutes=self.cfg["flat_before_close_min"]):
            return "closing"
        return "open"

    def fetch(self):
        df = self.yf.download(self.tickers, period="1d", interval="1m",
                              progress=False, auto_adjust=False, threads=False)
        close = _close_frame(df, self.tickers)
        prices, closes = {}, {}
        for t in self.tickers:
            if t not in close:
                continue
            s = close[t].dropna()
            if s.empty:
                continue
            prices[t] = float(s.iloc[-1])
            closes[t] = [float(x) for x in s.tolist()]
        return prices, closes, close.index[-1].to_pydatetime()


def fetch_history(cfg, span):
    """Real past prices. span '7d' = 1-minute bars, '60d' = 5-minute bars.
    Returns (rows, bar_minutes); each row = (date, minutes_after_open, stamp, prices)."""
    import yfinance as yf
    tickers = list(dict.fromkeys(cfg["live_watchlist"] + [cfg["live_benchmark"]]))
    interval, bar = ("1m", 1) if span == "7d" else ("5m", 5)
    df = yf.download(tickers, period=span, interval=interval, progress=False,
                     auto_adjust=False, threads=False, prepost=False)
    close = _close_frame(df, tickers)
    return frame_to_rows(close, bar), bar


def frame_to_rows(close, bar):
    rows = []
    cols = list(close.columns)
    for ts, vals in zip(close.index, close.itertuples(index=False, name=None)):
        mins = ts.hour * 60 + ts.minute - (9 * 60 + 30)
        if not 0 <= mins < 390:
            continue
        prices = {t: float(v) for t, v in zip(cols, vals) if v == v}
        if prices:
            rows.append((ts.strftime("%Y-%m-%d"), mins, ts.strftime("%m/%d %I:%M %p"), prices))
    return rows


# --------------------------------------------------------------------------
# Updates
# --------------------------------------------------------------------------
UPDATABLE = {"stock_sim_bot.py", "README.txt"}


def vtuple(v):
    return tuple(int(x) for x in str(v).split("."))


def check_update():
    """Returns the update info dict if a newer version is published, else None."""
    import urllib.request
    with urllib.request.urlopen(UPDATE_URL + "version.json", timeout=15) as r:
        info = json.loads(r.read().decode("utf-8"))
    return info if vtuple(info["version"]) > vtuple(VERSION) else None


def install_update(info):
    """Download every file, check each against its SHA-256 fingerprint, and only then
    swap them in. Keeps a .bak of each replaced file. Raises on any problem."""
    import hashlib
    import urllib.request
    staged = {}
    for name, sha in info["files"].items():
        if name not in UPDATABLE:
            raise RuntimeError(f"Update lists an unexpected file: {name}")
        with urllib.request.urlopen(UPDATE_URL + name, timeout=60) as r:
            data = r.read()
        if hashlib.sha256(data).hexdigest() != sha:
            raise RuntimeError(f"{name} came down damaged. Nothing was changed.")
        staged[name] = data
    if "stock_sim_bot.py" in staged:
        compile(staged["stock_sim_bot.py"], "stock_sim_bot.py", "exec")
    for name, data in staged.items():
        dst = os.path.join(HERE, name)
        if os.path.exists(dst):
            shutil.copy2(dst, dst + ".bak")
        tmp = dst + ".new"
        with open(tmp, "wb") as f:
            f.write(data)
        os.replace(tmp, dst)


def relaunch(resume_mode=None):
    """Start a fresh copy of the bot (the caller then closes this one)."""
    exe = sys.executable
    if os.name == "nt":
        w = os.path.join(os.path.dirname(exe), "pythonw.exe")
        if os.path.exists(w):
            exe = w
    args = [exe, os.path.join(HERE, "stock_sim_bot.py")]
    if resume_mode:
        args += ["--resume", resume_mode]
    subprocess.Popen(args, cwd=HERE, close_fds=True)


# --------------------------------------------------------------------------
# Engine
# --------------------------------------------------------------------------
class Engine:
    """mode: 'fake' (practice), 'live' (real prices now), 'sim' (real-history replay)."""

    def __init__(self, cfg, mode, bar_minutes=1):
        self.cfg = cfg
        self.mode = mode
        self.bench = cfg["fake_benchmark"] if mode == "fake" else cfg["live_benchmark"]
        watch = cfg["fake_watchlist"] if mode == "fake" else cfg["live_watchlist"]
        self.pf = Portfolio(cfg)
        self.strategy = Strategy(cfg, list(watch), bar_minutes)
        self.fake = FakeMarket(cfg) if mode == "fake" else None
        self.last_prices = {}
        self.curve = []
        self.last_stamp = ""

    @property
    def state_path(self):
        return os.path.join(HERE, f"state_{self.mode}.json")

    @property
    def csv_path(self):
        return os.path.join(HERE, f"trades_{self.mode}.csv")

    def step(self, prices, stamp, phase, history=None):
        if not prices:
            return
        if self.pf.bench_start_price is None and self.bench in prices:
            self.pf.start_benchmark(prices[self.bench], self.bench)
        if history is not None:
            self.strategy.set_history(history)
        else:
            self.strategy.append(prices)
        self.last_prices.update(prices)
        self.last_stamp = stamp
        if phase == "closing":
            self.close_all(stamp)
        else:
            self.strategy.decide(self.pf, prices, phase == "open", stamp)
        self.curve.append((round(self.equity(), 2), round(self.bench_equity(), 2)))
        if len(self.curve) > 4000:
            self.curve = self.curve[::2]

    def close_all(self, stamp, reason="end of day: day traders don't hold overnight"):
        for t in list(self.pf.positions):
            if t in self.last_prices:
                self.pf.sell(t, self.last_prices[t], stamp, reason)

    def new_day(self):
        self.strategy.hist.clear()

    def equity(self):
        return self.pf.equity(self.last_prices)

    def bench_equity(self):
        return self.pf.bench_value(self.last_prices.get(self.bench))

    def save(self):
        if self.mode == "sim":
            return
        self.flush_csv()
        d = {"pf": self.pf.to_dict(), "curve": self.curve,
             "last_prices": self.last_prices, "last_stamp": self.last_stamp,
             "hist": self.strategy.hist}
        if self.fake:
            d["fake"] = self.fake.to_dict()
        tmp = self.state_path + ".tmp"
        with open(tmp, "w") as f:
            json.dump(d, f)
        os.replace(tmp, self.state_path)

    def load(self):
        if not os.path.exists(self.state_path):
            return False
        with open(self.state_path) as f:
            d = json.load(f)
        self.pf.load_dict(d["pf"])
        self.curve = [tuple(x) for x in d.get("curve", [])]
        self.last_prices = d.get("last_prices", {})
        self.last_stamp = d.get("last_stamp", "")
        self.strategy.hist = d.get("hist", {})
        if self.fake and "fake" in d:
            self.fake.load_dict(d["fake"])
        return True

    def flush_csv(self):
        if not self.pf.new_trades:
            return
        new = not os.path.exists(self.csv_path)
        with open(self.csv_path, "a", newline="") as f:
            w = csv.DictWriter(f, fieldnames=["time", "side", "ticker", "shares",
                                              "price", "fees", "pnl", "reason"])
            if new:
                w.writeheader()
            w.writerows(self.pf.new_trades)
        self.pf.new_trades = []

    def reset(self):
        for p in (self.state_path, self.csv_path):
            if os.path.exists(p):
                os.remove(p)
        self.__init__(self.cfg, self.mode)


# --------------------------------------------------------------------------
# Real-history replay and settings finder
# --------------------------------------------------------------------------
def backtest(cfg, rows, bar=1, stop=None):
    eng = Engine(cfg, "sim", bar_minutes=bar)
    days = []
    cur = None
    flat = cfg["flat_before_close_min"]
    for date, mins, stamp, prices in rows:
        if stop is not None and stop.is_set():
            break
        if date != cur:
            if cur is not None:
                eng.close_all(eng.last_stamp)
                days.append((cur, eng.equity(), eng.bench_equity()))
                eng.new_day()
            cur = date
        phase = "closing" if mins + bar > 390 - flat else "open"
        eng.step(prices, stamp, phase)
    if cur is not None:
        eng.close_all(eng.last_stamp)
        days.append((cur, eng.equity(), eng.bench_equity()))
    pf = eng.pf
    return {"final": eng.equity(), "bench": eng.bench_equity(), "start": pf.start_cash,
            "trades": pf.wins + pf.losses, "wins": pf.wins, "fees": pf.total_fees(),
            "spread": pf.spread_cost, "days": days, "curve": eng.curve, "log": pf.trades}


GRID = {"fast_ma": [3, 5, 10], "slow_ma": [15, 20, 30],
        "stop_loss_pct": [0.005, 0.01, 0.02], "take_profit_pct": [0.01, 0.02, 0.04]}


def find_settings(cfg, rows, bar=1, progress=None, stop=None):
    """Try every combination on the first ~70% of days (training), then re-run the
    best 5 on the last ~30% (days they never saw). Returns (results, train_days, test_days)."""
    dates = sorted({r[0] for r in rows})
    if len(dates) >= 3:
        cut = max(1, int(round(len(dates) * 0.7)))
        train_d, test_d = set(dates[:cut]), set(dates[cut:])
    else:
        train_d, test_d = set(dates), set()
    train = [r for r in rows if r[0] in train_d]
    test = [r for r in rows if r[0] in test_d]
    combos = [dict(zip(GRID, v)) for v in itertools.product(*GRID.values()) if v[0] < v[1]]
    scored = []
    for i, combo in enumerate(combos):
        if stop is not None and stop.is_set():
            break
        c = dict(cfg)
        c.update(combo)
        r = backtest(c, train, bar)
        scored.append((r["final"] - r["bench"], combo, r))
        if progress:
            progress(i + 1, len(combos))
    scored.sort(key=lambda x: x[0], reverse=True)
    out = []
    for edge, combo, r in scored[:5]:
        c = dict(cfg)
        c.update(combo)
        t = backtest(c, test, bar) if test else None
        out.append({"combo": combo, "train_edge": edge,
                    "test_edge": None if t is None else t["final"] - t["bench"],
                    "trades": r["trades"]})
    return out, sorted(train_d), sorted(test_d)


# --------------------------------------------------------------------------
# Headless self-test
# --------------------------------------------------------------------------
def synthetic_rows(days=7, seed=3):
    """Made-up prices shaped exactly like fetch_history output, for testing."""
    cfg = copy.deepcopy(DEFAULTS)
    fm = FakeMarket(dict(cfg, fake_watchlist=cfg["live_watchlist"],
                         fake_benchmark=cfg["live_benchmark"]), seed=seed)
    rows, d0 = [], datetime(2026, 12, 1)
    for d in range(days):
        date = (d0 + timedelta(days=d)).strftime("%Y-%m-%d")
        for m in range(390):
            prices, _, _, _ = fm.tick()
            ts = d0 + timedelta(days=d, hours=9, minutes=30 + m)
            rows.append((date, m, ts.strftime("%m/%d %I:%M %p"), dict(prices)))
    return rows


def self_test():
    cfg = copy.deepcopy(DEFAULTS)
    sec, taf = sell_fees(cfg, 100, 10_000)
    assert sec == 0.21 and taf == 0.02, (sec, taf)
    assert sell_fees(cfg, 10_000_000, 1)[1] == cfg["taf_max"]
    assert validate(cfg) is None
    assert validate(dict(cfg, fast_ma=30))
    for p in PRESETS.values():
        assert validate(dict(cfg, **p)) is None

    eng = Engine(cfg, "fake")
    eng.fake = FakeMarket(cfg, seed=7)
    while eng.fake.day <= 10:
        prices, stamp, phase, new_day = eng.fake.tick()
        if new_day:
            eng.new_day()
        eng.step(prices, stamp, phase)
    print(f"Practice market, 10 days: bot ${eng.equity():,.2f} vs hold ${eng.bench_equity():,.2f}")

    rows = synthetic_rows()
    r = backtest(cfg, rows)
    assert len(r["days"]) == 7
    print(f"History replay, 7 days: bot ${r['final']:,.2f} vs hold ${r['bench']:,.2f}, "
          f"{r['trades']} trades")
    res, tr, te = find_settings(cfg, rows)
    print(f"Settings finder: trained on {len(tr)} days, checked on {len(te)}")
    for x in res:
        print("  ", x["combo"], f"train {x['train_edge']:+.2f}  test {x['test_edge']:+.2f}")
    print("Self-test OK")


# --------------------------------------------------------------------------
# Window
# --------------------------------------------------------------------------
HOW_IT_WORKS = """WHAT THIS IS
A practice day-trader with pretend money. It never connects to a brokerage and can never spend real money. Its only job is to answer one question honestly: after every cost, does this strategy beat just buying the index and holding it?

WHERE THE PRICES COME FROM
Live mode downloads real stock prices from Yahoo Finance once a minute while the US market is open (8:30 AM to 3:00 PM Central, Monday to Friday). Yahoo's free prices can run a minute or so behind, which is fine for practice. The bot then "trades" against those real numbers on paper: it records what it would have bought and sold, at what price, and what it would have paid in costs.

HOW IT DECIDES WHAT TO BUY
For every stock on its watchlist it keeps two running averages of the price: a short one (default: the last 5 minutes) and a long one (default: the last 20 minutes). When the short average climbs above the long one, the price has started rising faster than its recent normal. That is the buy signal. If several stocks signal at once, it picks the strongest. It never puts more than 20% of the account into one stock or holds more than 4 at a time (you can change all of these in Settings).

HOW IT DECIDES WHEN TO SELL
Whichever comes first:
  - Stop-loss: the stock falls 1% below what it paid.
  - Take-profit: the stock rises 2% above what it paid.
  - Trend flip: the short average drops back below the long one.
  - End of day: everything is sold 10 minutes before the close. Day traders don't hold overnight.
Every line in the trade log says which rule fired and the numbers behind it.

WHAT IT COSTS (EVEN WITH $0 COMMISSION)
  - Spread: you buy at the higher "ask" price and sell at the lower "bid" price. That gap is paid on every round trip.
  - Slippage: real orders never land at the perfect price.
  - SEC fee and FINRA fee: small regulatory charges on every sale.
These add up fast when you trade dozens of times a day, which is why most day traders lose.

THE THREE WAYS TO RUN IT
  1. Real history test (tab): replays the last 7 days of real 1-minute prices (or 60 days of 5-minute prices) through the bot in seconds. This is the quickest honest test.
  2. Live (Dashboard): runs on today's real prices as they happen. Slowest, but the most honest test of all, because the bot can't peek at the future.
  3. Practice (Dashboard): made-up stocks. Proves nothing about real money. It's there so you can watch the bot work at night and on weekends, and see how settings change its behavior.

FINDING BETTER SETTINGS (AND THE TRAP)
The Real history test tab can try 63 combinations of settings and rank them. The trap: try enough combinations and one will look great on past data by pure luck. That's called overfitting. So the finder trains on the earlier ~70% of the days, then tests the winners on the last ~30%, days they never saw. Trust the "Unseen days" column, not the "Training days" column. Settings that win on training days and lose on unseen days were just lucky.

HOW TO KNOW IF IT COULD MAKE REAL MONEY
Look at "Bot vs. holding". If it's positive on unseen history AND stays positive over several weeks of Live mode, the strategy might have an edge. If not, you've found out for free. Either way, past results never guarantee future ones. This is not financial advice.
"""


def run_gui(resume=None):
    import tkinter as tk
    from tkinter import ttk, messagebox

    BG, PANEL, FG, DIM = "#14161b", "#1d2027", "#e8e8e8", "#8b90a0"
    GREEN, RED, BLUE, GRAY, GOLD = "#3ecf8e", "#ef5f5f", "#5aa9ff", "#9aa0ac", "#c9a84c"
    FONT = "Segoe UI"

    def money(x):
        return f"-${abs(x):,.2f}" if x < 0 else f"${x:,.2f}"

    def signed(x):
        return ("+" if x >= 0 else "-") + f"${abs(x):,.2f}"

    def draw_curve(c, curve, start, bench_name):
        c.delete("all")
        w, h = c.winfo_width(), c.winfo_height()
        if w < 50 or h < 50:
            return
        pad_l, pad_r, pad_t, pad_b = 70, 14, 26, 22
        c.create_text(pad_l, 12, anchor="w", fill=GREEN, text="Bot", font=(FONT, 9, "bold"))
        c.create_text(pad_l + 40, 12, anchor="w", fill=GRAY, text=f"Just hold {bench_name}",
                      font=(FONT, 9, "bold"))
        if len(curve) < 2:
            c.create_text(w / 2, h / 2, fill=DIM, text="No data yet")
            return
        vals = [v for pt in curve for v in pt] + [start]
        lo, hi = min(vals), max(vals)
        if hi - lo < 1:
            hi, lo = hi + 1, lo - 1
        span = hi - lo

        def xy(i, v):
            return (pad_l + (w - pad_l - pad_r) * i / (len(curve) - 1),
                    pad_t + (h - pad_t - pad_b) * (1 - (v - lo) / span))

        for k in range(5):
            v = lo + span * k / 4
            _, y = xy(0, v)
            c.create_line(pad_l, y, w - pad_r, y, fill="#2a2e38")
            c.create_text(pad_l - 6, y, anchor="e", fill=DIM, text=f"${v:,.0f}", font=(FONT, 8))
        _, y0 = xy(0, start)
        c.create_line(pad_l, y0, w - pad_r, y0, fill="#555b68", dash=(4, 3))
        step = max(1, len(curve) // 1200)
        idx = list(range(0, len(curve), step))
        if idx[-1] != len(curve) - 1:
            idx.append(len(curve) - 1)
        for col, color in ((1, GRAY), (0, GREEN)):
            pts = []
            for i in idx:
                pts.extend(xy(i, curve[i][col]))
            c.create_line(*pts, fill=color, width=2 if col == 0 else 1.5)

    class App:
        def __init__(self, root, resume=None):
            self.root = root
            root.title(f"Stock Sim Bot {VERSION}  -  paper money only")
            root.geometry("1220x800")
            root.minsize(1000, 680)
            root.configure(bg=BG)
            self.cfg = load_settings()
            self.first_run = not os.path.exists(SETTINGS_PATH)
            self.mode = tk.StringVar(value="live" if have_yfinance() else "fake")
            self.speed = tk.IntVar(value=20)
            self.running = False
            self.acc = 0.0
            self.last_ui = 0.0
            self.last_save = time.time()
            self.live = None
            self.q = queue.Queue()
            self.fetching = False
            self.last_fetch = 0.0
            self.status_msg = ""
            self.hist_cache = {}
            self.bt_stop = threading.Event()
            self.bt_busy = False
            self.bt_q = queue.Queue()
            self.up_q = queue.Queue()
            self.up_busy = False
            self.pending_restart = False
            self._style()
            self._build()
            self.engine = None
            self.switch_mode(initial=True)
            root.protocol("WM_DELETE_WINDOW", self.on_close)
            root.after(100, self.loop)
            if resume in ("live", "fake"):
                self.mode.set(resume)
                self.switch_mode()
                self.toggle()
                self.status_msg = f"Updated to version {VERSION} and picked back up. " + self.status_msg
            elif self.first_run:
                root.after(400, self.open_wizard)
            root.after(3000, self.auto_check)

        # ================= layout =================
        def _style(self):
            s = ttk.Style()
            s.theme_use("clam")
            s.configure(".", background=BG, foreground=FG, fieldbackground=PANEL, font=(FONT, 10))
            s.configure("TFrame", background=BG)
            s.configure("Panel.TFrame", background=PANEL)
            s.configure("TLabel", background=BG, foreground=FG)
            s.configure("Dim.TLabel", background=BG, foreground=DIM)
            s.configure("H.TLabel", background=BG, foreground=GOLD, font=(FONT, 11, "bold"))
            s.configure("TRadiobutton", background=BG, foreground=FG)
            s.map("TRadiobutton", background=[("active", BG)])
            s.configure("TButton", background=PANEL, foreground=FG, padding=6)
            s.map("TButton", background=[("active", "#2a2e38"), ("disabled", BG)],
                  foreground=[("disabled", "#555")])
            s.configure("Gold.TButton", background=GOLD, foreground="#14120c", padding=6)
            s.map("Gold.TButton", background=[("active", "#dcb954"), ("disabled", "#5a4d2a")])
            s.configure("Treeview", background=PANEL, fieldbackground=PANEL,
                        foreground=FG, rowheight=22, borderwidth=0)
            s.configure("Treeview.Heading", background="#262a33", foreground=DIM)
            s.configure("TNotebook", background=BG, borderwidth=0)
            s.configure("TNotebook.Tab", background=PANEL, foreground=DIM, padding=(16, 6))
            s.map("TNotebook.Tab", background=[("selected", "#2a2e38")],
                  foreground=[("selected", GOLD)])
            s.configure("TEntry", fieldbackground=PANEL, foreground=FG, insertcolor=FG)
            s.configure("Horizontal.TProgressbar", background=GOLD, troughcolor=PANEL)

        def _build(self):
            self.banner = tk.Frame(self.root, bg="#2a2410")
            self.banner_lbl = tk.Label(self.banner, bg="#2a2410", fg=GOLD, font=(FONT, 10, "bold"),
                                       anchor="w", justify="left", padx=12, pady=6)
            self.banner_lbl.pack(side="left", fill="x", expand=True)
            self.banner_btn = ttk.Button(self.banner, style="Gold.TButton")
            self.banner_btn.pack(side="right", padx=8, pady=4)
            self.nb = ttk.Notebook(self.root)
            self.nb.pack(fill="both", expand=True, padx=6, pady=6)
            self.tab_dash = ttk.Frame(self.nb)
            self.tab_hist = ttk.Frame(self.nb)
            self.tab_set = ttk.Frame(self.nb)
            self.tab_how = ttk.Frame(self.nb)
            self.nb.add(self.tab_dash, text="Dashboard")
            self.nb.add(self.tab_hist, text="Real history test")
            self.nb.add(self.tab_set, text="Settings")
            self.nb.add(self.tab_how, text="How it works")
            self._build_dash(self.tab_dash)
            self._build_hist(self.tab_hist)
            self._build_settings(self.tab_set)
            self._build_how(self.tab_how)

        def _tree(self, parent, cols, heads, widths, height, left=()):
            t = ttk.Treeview(parent, columns=cols, show="headings", height=height)
            for c, hd, w in zip(cols, heads, widths):
                t.heading(c, text=hd)
                t.column(c, width=w, anchor="w" if c in left else "e")
            t.tag_configure("win", foreground=GREEN)
            t.tag_configure("loss", foreground=RED)
            t.tag_configure("buy", foreground=BLUE)
            return t

        # ---------- dashboard ----------
        def _build_dash(self, tab):
            top = ttk.Frame(tab, padding=(8, 8))
            top.pack(fill="x")
            ttk.Label(top, text="Prices:").pack(side="left")
            ttk.Radiobutton(top, text="Live (real prices)", value="live", variable=self.mode,
                            command=self.switch_mode).pack(side="left", padx=4)
            ttk.Radiobutton(top, text="Practice (fake market)", value="fake", variable=self.mode,
                            command=self.switch_mode).pack(side="left", padx=4)
            self.btn = ttk.Button(top, text="Start", command=self.toggle, width=8,
                                  style="Gold.TButton")
            self.btn.pack(side="left", padx=(16, 4))
            ttk.Button(top, text="Reset", command=self.reset).pack(side="left", padx=4)
            ttk.Button(top, text="Setup guide", command=self.open_wizard).pack(side="left", padx=4)
            self.speed_lbl = ttk.Label(top, text="")
            self.speed_lbl.pack(side="left", padx=(16, 4))
            self.scale = ttk.Scale(top, from_=1, to=200, orient="horizontal", length=160,
                                   command=lambda v: self.speed.set(int(float(v))))
            self.scale.set(self.speed.get())
            self.scale.pack(side="left")

            self.status = ttk.Label(tab, text="", style="Dim.TLabel", padding=(10, 0))
            self.status.pack(fill="x")

            stats = ttk.Frame(tab, padding=(8, 4))
            stats.pack(fill="x")
            self.stat = {}
            names = [("equity", "Bot account"), ("pnl", "Bot profit/loss"),
                     ("bench", "Just hold index"), ("vs", "Bot vs. holding"),
                     ("fees", "Regulatory fees"), ("spread", "Spread + slippage"),
                     ("trades", "Trades"), ("win", "Win rate")]
            for i, (k, label) in enumerate(names):
                box = ttk.Frame(stats, style="Panel.TFrame", padding=(10, 6))
                box.grid(row=0, column=i, sticky="nsew", padx=3)
                stats.columnconfigure(i, weight=1)
                tk.Label(box, text=label, bg=PANEL, fg=GOLD if k == "vs" else DIM,
                         font=(FONT, 9, "bold" if k == "vs" else "normal")).pack(anchor="w")
                v = tk.Label(box, text="-", bg=PANEL, fg=FG, font=(FONT, 13, "bold"))
                v.pack(anchor="w")
                self.stat[k] = v
            ttk.Label(tab, style="Dim.TLabel", padding=(12, 2),
                      text="\"Bot vs. holding\" is the score that matters: how far ahead or behind "
                           "the bot is compared with buying the index and doing nothing.").pack(fill="x")

            mid = ttk.Frame(tab, padding=(8, 6))
            mid.pack(fill="both", expand=True)
            mid.columnconfigure(0, weight=3)
            mid.columnconfigure(1, weight=2)
            mid.rowconfigure(0, weight=1)
            self.canvas = tk.Canvas(mid, bg=PANEL, highlightthickness=0)
            self.canvas.grid(row=0, column=0, sticky="nsew", padx=(0, 6))
            self.canvas.bind("<Configure>", lambda e: self.draw_chart())
            pf = ttk.Frame(mid)
            pf.grid(row=0, column=1, sticky="nsew")
            ttk.Label(pf, text="Holding now", style="Dim.TLabel").pack(anchor="w")
            self.pos = self._tree(pf, ("t", "sh", "entry", "now", "pnl", "pct"),
                                  ("Stock", "Shares", "Paid", "Now", "P/L", "%"),
                                  (60, 60, 80, 80, 80, 60), 7, left=("t",))
            self.pos.pack(fill="both", expand=True)

            bot = ttk.Frame(tab, padding=(8, 0, 8, 8))
            bot.pack(fill="both", expand=True)
            ttk.Label(bot, text="Trade log, newest first (the Why column says which rule fired)",
                      style="Dim.TLabel").pack(anchor="w")
            self.log = self._tree(bot, ("time", "side", "t", "sh", "px", "fees", "pnl", "why"),
                                  ("Time", "Side", "Stock", "Shares", "Price", "Fees", "Profit", "Why"),
                                  (120, 50, 60, 60, 80, 60, 80, 420), 8,
                                  left=("time", "side", "t", "why"))
            self.log.pack(fill="both", expand=True)

        # ---------- real history ----------
        def _build_hist(self, tab):
            ttk.Label(tab, style="Dim.TLabel", padding=(12, 10, 12, 4), wraplength=1100,
                      justify="left",
                      text="Replays REAL past prices through the bot with your current settings "
                           "and every cost included. Takes seconds instead of days. Uses the "
                           "stocks in Settings > Stocks to trade.").pack(fill="x")
            row = ttk.Frame(tab, padding=(12, 4))
            row.pack(fill="x")
            self.span = tk.StringVar(value="7d")
            ttk.Radiobutton(row, text="Last 7 days, 1-minute prices", value="7d",
                            variable=self.span).pack(side="left")
            ttk.Radiobutton(row, text="Last 60 days, 5-minute prices", value="60d",
                            variable=self.span).pack(side="left", padx=12)
            self.bt_btn = ttk.Button(row, text="Test my settings", style="Gold.TButton",
                                     command=self.run_backtest)
            self.bt_btn.pack(side="left", padx=(20, 4))
            self.opt_btn = ttk.Button(row, text="Find better settings", command=self.run_optimizer)
            self.opt_btn.pack(side="left", padx=4)
            self.cancel_btn = ttk.Button(row, text="Stop", command=self.bt_stop.set,
                                         state="disabled")
            self.cancel_btn.pack(side="left", padx=4)
            self.bt_prog = ttk.Progressbar(row, length=160, mode="determinate")
            self.bt_prog.pack(side="left", padx=10)
            self.bt_status = ttk.Label(tab, text="", style="Dim.TLabel", padding=(12, 2),
                                       wraplength=1150, justify="left")
            self.bt_status.pack(fill="x")

            body = ttk.Frame(tab, padding=(12, 6))
            body.pack(fill="both", expand=True)
            body.columnconfigure(0, weight=3)
            body.columnconfigure(1, weight=2)
            body.rowconfigure(1, weight=1)
            body.rowconfigure(3, weight=1)
            self.bt_summary = tk.Label(body, text="Press \"Test my settings\".", bg=PANEL, fg=FG,
                                       font=(FONT, 11), justify="left", anchor="w",
                                       padx=12, pady=8)
            self.bt_summary.grid(row=0, column=0, columnspan=2, sticky="ew", pady=(0, 6))
            self.bt_canvas = tk.Canvas(body, bg=PANEL, highlightthickness=0, height=220)
            self.bt_canvas.grid(row=1, column=0, sticky="nsew", padx=(0, 6))
            self.bt_curve = []
            self.bt_canvas.bind("<Configure>", lambda e: draw_curve(
                self.bt_canvas, self.bt_curve, self.cfg["starting_cash"], self.cfg["live_benchmark"]))
            dayf = ttk.Frame(body)
            dayf.grid(row=1, column=1, sticky="nsew")
            ttk.Label(dayf, text="Day by day", style="Dim.TLabel").pack(anchor="w")
            self.bt_days = self._tree(dayf, ("d", "bot", "hold", "vs"),
                                      ("Day", "Bot", "Hold index", "Bot vs. hold"),
                                      (90, 90, 90, 90), 7, left=("d",))
            self.bt_days.pack(fill="both", expand=True)

            ttk.Label(body, style="H.TLabel", padding=(0, 10, 0, 2),
                      text="Settings finder (trust the Unseen days column)").grid(
                row=2, column=0, columnspan=2, sticky="w")
            optf = ttk.Frame(body)
            optf.grid(row=3, column=0, columnspan=2, sticky="nsew")
            self.opt = self._tree(optf, ("r", "f", "s", "sl", "tp", "tr", "te", "n"),
                                  ("Rank", "Short avg", "Long avg", "Stop-loss", "Take-profit",
                                   "Training days: vs hold", "Unseen days: vs hold", "Trades"),
                                  (50, 80, 80, 80, 90, 170, 170, 70), 5, left=("r",))
            self.opt.pack(side="left", fill="both", expand=True)
            ttk.Button(optf, text="Use selected\nsettings", command=self.use_selected).pack(
                side="left", padx=8, anchor="n")
            self.opt_results = []

        # ---------- settings ----------
        def _build_settings(self, tab):
            head = ttk.Frame(tab, padding=(12, 10))
            head.pack(fill="x")
            ttk.Label(head, text="Risk style:").pack(side="left")
            for name in PRESETS:
                ttk.Button(head, text=name, command=lambda n=name: self.apply_preset(n)).pack(
                    side="left", padx=4)
            ttk.Button(head, text="Restore all defaults", command=self.restore_defaults).pack(
                side="left", padx=(16, 4))
            ttk.Button(head, text="Save settings", style="Gold.TButton",
                       command=self.save_form).pack(side="right")
            self.preset_lbl = ttk.Label(tab, style="Dim.TLabel", padding=(12, 0),
                                        wraplength=1150, justify="left")
            self.preset_lbl.pack(fill="x")

            outer = ttk.Frame(tab)
            outer.pack(fill="both", expand=True, padx=12, pady=8)
            cv = tk.Canvas(outer, bg=BG, highlightthickness=0)
            sb = ttk.Scrollbar(outer, orient="vertical", command=cv.yview)
            form = ttk.Frame(cv)
            form.bind("<Configure>", lambda e: cv.configure(scrollregion=cv.bbox("all")))
            cv.create_window((0, 0), window=form, anchor="nw")
            cv.configure(yscrollcommand=sb.set)
            cv.pack(side="left", fill="both", expand=True)
            sb.pack(side="right", fill="y")

            def wheel(e):
                if self.nb.index("current") == 2:
                    cv.yview_scroll(int(-e.delta / 120), "units")
            cv.bind_all("<MouseWheel>", wheel)

            self.fields = {}
            r = 0
            for key, label, kind, helptext in SETTING_FIELDS:
                if key == "__h":
                    ttk.Label(form, text=label, style="H.TLabel", padding=(0, 12, 0, 4)).grid(
                        row=r, column=0, columnspan=3, sticky="w")
                    r += 1
                    continue
                ttk.Label(form, text=label).grid(row=r, column=0, sticky="nw", padx=(0, 10), pady=4)
                if kind == "bool":
                    var = tk.BooleanVar()
                    tk.Checkbutton(form, variable=var, bg=BG, activebackground=BG,
                                   selectcolor=PANEL, fg=FG, highlightthickness=0,
                                   text="On").grid(row=r, column=1, sticky="nw", pady=2)
                else:
                    var = tk.StringVar()
                    ent = ttk.Entry(form, textvariable=var, width=40 if kind == "list" else 12)
                    ent.grid(row=r, column=1, sticky="nw", pady=4)
                ttk.Label(form, text=helptext, style="Dim.TLabel", wraplength=470,
                          justify="left").grid(row=r, column=2, sticky="nw", padx=12, pady=4)
                self.fields[key] = (var, kind)
                r += 1
            up = ttk.Frame(form)
            up.grid(row=r, column=0, columnspan=3, sticky="w", pady=(6, 16))
            self.up_btn = ttk.Button(up, text="Check for updates now", command=self.manual_check)
            self.up_btn.pack(side="left")
            self.up_lbl = ttk.Label(up, style="Dim.TLabel",
                                    text=f"You have version {VERSION}.")
            self.up_lbl.pack(side="left", padx=12)
            self.fill_form(self.cfg)

        def fill_form(self, cfg, note=""):
            for key, (var, kind) in self.fields.items():
                v = cfg[key]
                if kind == "bool":
                    var.set(bool(v))
                elif kind == "pct":
                    var.set(f"{v * 100:g}")
                elif kind == "list":
                    var.set(", ".join(v))
                elif kind == "money":
                    var.set(f"{v:g}")
                else:
                    var.set(str(v))
            name = "Custom"
            for p, vals in PRESETS.items():
                if all(abs(float(cfg[k]) - float(v)) < 1e-9 for k, v in vals.items()):
                    name = p
            self.preset_lbl.config(
                text=f"Current style: {name}.  Careful = small bets, tight stops, slower signals.  "
                     f"Aggressive = big bets, wide stops, fast signals.  Pick one, then tweak "
                     f"anything below.{note}")

        def read_form(self):
            new = copy.deepcopy(self.cfg)
            for key, (var, kind) in self.fields.items():
                if kind == "bool":
                    new[key] = bool(var.get())
                    continue
                raw = var.get().strip()
                try:
                    if kind == "int":
                        new[key] = int(float(raw))
                    elif kind == "pct":
                        new[key] = float(raw.rstrip("%")) / 100
                    elif kind in ("money", "float", "bps"):
                        new[key] = float(raw.replace(",", "").lstrip("$"))
                    elif kind == "list":
                        new[key] = [s.strip().upper() for s in raw.split(",") if s.strip()]
                    else:
                        new[key] = raw.upper()
                except ValueError:
                    label = next(l for k, l, _, _ in SETTING_FIELDS if k == key)
                    raise ValueError(f"\"{raw}\" isn't a valid number for {label}.")
            return new

        def apply_preset(self, name):
            try:
                new = self.read_form()
            except ValueError as e:
                messagebox.showerror("Settings", str(e))
                return
            new.update(PRESETS[name])
            self.fill_form(new, "   (Not saved yet: press Save settings.)")

        def restore_defaults(self):
            self.fill_form(copy.deepcopy(DEFAULTS), "   (Defaults loaded, not saved yet: "
                                                    "press Save settings.)")

        def save_form(self):
            try:
                new = self.read_form()
            except ValueError as e:
                messagebox.showerror("Settings", str(e))
                return
            err = validate(new)
            if err:
                messagebox.showerror("Settings", err)
                return
            self.apply_settings(new)
            messagebox.showinfo("Settings", "Saved. The bot uses these settings from its next "
                                            "decision on. Starting cash changes when you press Reset.")

        def apply_settings(self, new):
            watch_changed = (new["live_watchlist"] != self.cfg["live_watchlist"] or
                             new["live_benchmark"] != self.cfg["live_benchmark"])
            for k in DEFAULTS:
                self.cfg[k] = new[k]
            save_settings(self.cfg)
            self.first_run = False
            if self.engine and self.engine.mode == "live":
                self.engine.strategy.watchlist = list(self.cfg["live_watchlist"])
            if watch_changed:
                self.live = None
                self.hist_cache.clear()
                if self.engine and self.engine.mode == "live":
                    self.switch_mode()
            self.fill_form(self.cfg)

        # ---------- how it works ----------
        def _build_how(self, tab):
            txt = tk.Text(tab, bg=PANEL, fg=FG, wrap="word", font=(FONT, 11), padx=20, pady=16,
                          relief="flat", spacing2=2, spacing3=4)
            sb = ttk.Scrollbar(tab, orient="vertical", command=txt.yview)
            txt.configure(yscrollcommand=sb.set)
            txt.tag_configure("h", foreground=GOLD, font=(FONT, 11, "bold"), spacing1=10)
            for line in HOW_IT_WORKS.split("\n"):
                is_head = bool(line.strip()) and line == line.upper() and not line.startswith(" ")
                txt.insert("end", line + "\n", "h" if is_head else ())
            txt.config(state="disabled")
            txt.pack(side="left", fill="both", expand=True, padx=(8, 0), pady=8)
            sb.pack(side="right", fill="y", pady=8)

        def open_wizard(self):
            Wizard(self)

        # ================= modes =================
        def switch_mode(self, initial=False):
            if self.engine and not initial:
                self.engine.save()
            self.running = False
            self.btn.config(text="Start")
            mode = self.mode.get()
            if mode == "live":
                try:
                    self.live = self.live or LiveMarket(self.cfg)
                except Exception:
                    if not initial:
                        messagebox.showinfo(
                            "One more step",
                            "Live mode needs two free add-ons (yfinance and tzdata).\n\n"
                            "Press Setup guide and use \"Install it for me\" on the "
                            "Real prices page.")
                    self.mode.set("fake")
                    mode = "fake"
            self.engine = Engine(self.cfg, mode)
            loaded = self.engine.load()
            acct = "Loaded your saved account." if loaded else "New paper account."
            if mode == "live":
                self.status_msg = (acct + " Press Start. Trades 8:30 AM-3:00 PM Central on "
                                          "weekdays; outside those hours it waits.")
            else:
                self.status_msg = (acct + " Practice market: made-up stocks, for watching how "
                                          "the bot behaves. It proves nothing about real money.")
            fake = mode == "fake"
            self.speed_lbl.config(text="Speed:" if fake else "")
            if fake:
                self.scale.pack(side="left", after=self.speed_lbl)
            else:
                self.scale.pack_forget()
            self.refresh(force=True)

        def toggle(self):
            self.running = not self.running
            self.btn.config(text="Pause" if self.running else "Start")
            if self.running and self.engine.mode == "live":
                self.last_fetch = 0.0
            if not self.running:
                self.engine.save()

        def reset(self):
            if messagebox.askyesno("Reset", "Wipe this mode's paper account and trade log and "
                                            f"start over with {money(self.cfg['starting_cash'])}?"):
                self.running = False
                self.btn.config(text="Start")
                self.engine.reset()
                self.status_msg = "Reset. New paper account."
                self.refresh(force=True)

        # ================= main loop =================
        def loop(self):
            try:
                if self.running:
                    if self.engine.mode == "fake":
                        self.acc += self.speed.get() / 10.0
                        n = 0
                        while self.acc >= 1 and n < 50:
                            self.acc -= 1
                            n += 1
                            prices, stamp, phase, new_day = self.engine.fake.tick()
                            if new_day:
                                self.engine.new_day()
                            self.engine.step(prices, stamp, phase)
                        self.status_msg = f"Running - {self.engine.last_stamp} (practice market)"
                    else:
                        self.live_tick()
                self.poll_backtest()
                self.poll_update()
                if time.time() - self.last_save > 30:
                    self.engine.save()
                    self.last_save = time.time()
                self.refresh()
            except Exception as e:
                self.status_msg = f"Error: {e}"
            finally:
                self.root.after(100, self.loop)

        def live_tick(self):
            closed_msg = ("Market closed - waiting. Live mode trades 8:30 AM-3:00 PM Central on "
                          "weekdays. Try the Real history test tab meanwhile.")
            while not self.q.empty():
                kind, payload = self.q.get()
                self.fetching = False
                if kind == "err":
                    self.status_msg = f"Couldn't get prices, will retry in a minute: {payload}"
                    continue
                prices, closes, bar_time = payload
                phase = self.live.clock_phase()
                age = datetime.now(self.live.et) - bar_time
                stamp = datetime.now().strftime("%m/%d %I:%M %p")
                if phase == "closed" or age > timedelta(minutes=15):
                    self.status_msg = closed_msg
                    if self.engine.pf.positions and prices:
                        self.engine.step(prices, stamp, "closing", history=closes)
                    continue
                self.engine.step(prices, stamp, phase, history=closes)
                self.status_msg = (f"Live - prices as of {bar_time.strftime('%I:%M %p')} Eastern. "
                                   f"Next check in {self.cfg['live_poll_seconds']} seconds.")
            if not self.fetching and time.time() - self.last_fetch >= self.cfg["live_poll_seconds"]:
                self.last_fetch = time.time()
                if self.live.clock_phase() == "closed" and not self.engine.pf.positions:
                    self.status_msg = closed_msg
                    return
                self.fetching = True
                self.status_msg = "Getting prices from Yahoo Finance..."
                threading.Thread(target=self._fetch, daemon=True).start()

        def _fetch(self):
            try:
                self.q.put(("ok", self.live.fetch()))
            except Exception as e:
                self.q.put(("err", str(e)[:120]))

        # ================= real history =================
        def _start_job(self, job):
            if self.bt_busy:
                return
            if not have_yfinance():
                messagebox.showinfo("One more step", "The real history test needs yfinance.\n\n"
                                    "Press Setup guide on the Dashboard and use "
                                    "\"Install it for me\".")
                return
            self.bt_busy = True
            self.bt_stop.clear()
            for b in (self.bt_btn, self.opt_btn):
                b.config(state="disabled")
            self.cancel_btn.config(state="normal")
            self.bt_prog.config(value=0, maximum=1)
            self.bt_status.config(text="Starting...")
            cfg = copy.deepcopy(self.cfg)
            span = self.span.get()

            def worker():
                try:
                    key = (span, tuple(cfg["live_watchlist"]), cfg["live_benchmark"])
                    if key not in self.hist_cache:
                        self.bt_q.put(("status", "Downloading real prices from Yahoo Finance..."))
                        self.hist_cache[key] = fetch_history(cfg, span)
                    rows, bar = self.hist_cache[key]
                    if not rows:
                        raise RuntimeError("No market-hours prices came back.")
                    job(cfg, rows, bar)
                except Exception as e:
                    self.bt_q.put(("error", str(e)[:200]))
                self.bt_q.put(("done", None))

            threading.Thread(target=worker, daemon=True).start()

        def run_backtest(self):
            def job(cfg, rows, bar):
                self.bt_q.put(("status", f"Replaying {len(rows):,} real price bars..."))
                self.bt_q.put(("bt", backtest(cfg, rows, bar, self.bt_stop)))
            self._start_job(job)

        def run_optimizer(self):
            def job(cfg, rows, bar):
                res = find_settings(cfg, rows, bar,
                                    lambda i, n: self.bt_q.put(("prog", (i, n))), self.bt_stop)
                self.bt_q.put(("opt", res))
            self._start_job(job)

        def poll_backtest(self):
            while not self.bt_q.empty():
                kind, data = self.bt_q.get()
                if kind == "status":
                    self.bt_status.config(text=data)
                elif kind == "prog":
                    i, n = data
                    self.bt_prog.config(value=i, maximum=n)
                    self.bt_status.config(text=f"Trying combination {i} of {n} on the training days...")
                elif kind == "error":
                    self.bt_status.config(text=f"Couldn't finish: {data}")
                elif kind == "bt":
                    self.show_backtest(data)
                elif kind == "opt":
                    self.show_opt(*data)
                elif kind == "done":
                    self.bt_busy = False
                    for b in (self.bt_btn, self.opt_btn):
                        b.config(state="normal")
                    self.cancel_btn.config(state="disabled")

        def show_backtest(self, r):
            start = r["start"]
            pnl = r["final"] - start
            vs = r["final"] - r["bench"]
            n = r["trades"]
            line1 = (f"{len(r['days'])} real trading days.   Bot: {money(r['final'])} "
                     f"({pnl / start:+.2%})   Hold {self.cfg['live_benchmark']}: "
                     f"{money(r['bench'])} ({r['bench'] / start - 1:+.2%})   "
                     f"Bot vs. hold: {signed(vs)}")
            if n:
                verdict = ("The bot BEAT just holding the index on these days." if vs > 0 else
                           "The bot did WORSE than just holding the index on these days.")
                line2 = (f"{n} round trips, {r['wins'] / n:.0%} winners. Paid {money(r['fees'])} "
                         f"in fees and {money(r['spread'])} in spread + slippage.   {verdict}")
            else:
                line2 = "No trades happened with these settings."
            self.bt_summary.config(text=line1 + "\n" + line2, fg=GREEN if vs > 0 else RED)
            self.bt_curve = r["curve"]
            draw_curve(self.bt_canvas, self.bt_curve, start, self.cfg["live_benchmark"])
            self.bt_days.delete(*self.bt_days.get_children())
            prev_b, prev_h = start, start
            for d, b, h in r["days"]:
                db, dh = b - prev_b, h - prev_h
                self.bt_days.insert("", "end", tags=("win" if db - dh > 0 else "loss",),
                                    values=(d, signed(db), signed(dh), signed(db - dh)))
                prev_b, prev_h = b, h
            self.bt_status.config(text="Done. Change settings and test again, or try "
                                       "\"Find better settings\".")

        def show_opt(self, res, train_d, test_d):
            self.opt_results = res
            self.opt.delete(*self.opt.get_children())
            for i, x in enumerate(res, 1):
                c = x["combo"]
                te = "-" if x["test_edge"] is None else signed(x["test_edge"])
                tag = "win" if (x["test_edge"] or 0) > 0 else "loss"
                self.opt.insert("", "end", iid=str(i - 1), tags=(tag,), values=(
                    i, f"{c['fast_ma']} min", f"{c['slow_ma']} min", f"{c['stop_loss_pct']:.1%}",
                    f"{c['take_profit_pct']:.1%}", signed(x["train_edge"]), te, x["trades"]))
            if test_d:
                held = sum(1 for x in res if (x["test_edge"] or 0) > 0)
                msg = (f"Trained on {len(train_d)} days ({train_d[0]} to {train_d[-1]}), then "
                       f"checked on {len(test_d)} unseen days ({test_d[0]} to {test_d[-1]}). "
                       f"{held} of the top {len(res)} still beat holding on the unseen days.")
                if held == 0:
                    msg += " None held up, so the training wins were luck."
            else:
                msg = "Not enough days to hold any back for checking. Use the 60-day option."
            self.bt_status.config(text=msg)

        def use_selected(self):
            sel = self.opt.selection()
            if not sel:
                messagebox.showinfo("Settings finder", "Click a row first.")
                return
            new = copy.deepcopy(self.cfg)
            new.update(self.opt_results[int(sel[0])]["combo"])
            err = validate(new)
            if err:
                messagebox.showerror("Settings", err)
                return
            self.apply_settings(new)
            messagebox.showinfo("Settings finder", "Saved. Those averages, stop-loss and "
                                                   "take-profit are now your settings.")

        # ================= updates =================
        def show_banner(self, text, button=None, command=None):
            self.banner_lbl.config(text=text)
            if button:
                self.banner_btn.config(text=button, command=command)
                self.banner_btn.pack(side="right", padx=8, pady=4)
            else:
                self.banner_btn.pack_forget()
            if not self.banner.winfo_ismapped():
                self.banner.pack(fill="x", before=self.nb, padx=6, pady=(6, 0))

        def auto_check(self):
            if self.cfg.get("update_check", True):
                self.start_check(manual=False)
            self.root.after(UPDATE_EVERY_HOURS * 3600 * 1000, self.auto_check)

        def manual_check(self):
            self.start_check(manual=True)

        def start_check(self, manual):
            if self.up_busy or self.pending_restart:
                return
            self.up_busy = True
            if manual:
                self.up_lbl.config(text="Checking...")
            auto_install = self.cfg.get("update_auto_install", True)

            def work():
                try:
                    info = check_update()
                    if info is None:
                        self.up_q.put(("none", manual))
                    elif auto_install or manual == "install":
                        self.up_q.put(("status", f"Installing version {info['version']}..."))
                        install_update(info)
                        self.up_q.put(("installed", info))
                    else:
                        self.up_q.put(("available", info))
                except Exception as e:
                    self.up_q.put(("error", (manual, str(e)[:160])))
            threading.Thread(target=work, daemon=True).start()

        def poll_update(self):
            while not self.up_q.empty():
                kind, data = self.up_q.get()
                if kind == "status":
                    self.up_lbl.config(text=data)
                    continue
                self.up_busy = False
                if kind == "none":
                    self.up_lbl.config(text=f"You have version {VERSION}, the newest.")
                elif kind == "error":
                    manual, msg = data
                    self.up_lbl.config(text=f"Couldn't check for updates: {msg}")
                    if manual:
                        self.show_banner(f"Couldn't check for updates: {msg}")
                elif kind == "available":
                    notes = data.get("notes", "")
                    self.up_lbl.config(text=f"Version {data['version']} is available.")
                    self.show_banner(f"Version {data['version']} is available. {notes}",
                                     "Install update", self.install_now)
                elif kind == "installed":
                    self.pending_restart = True
                    notes = data.get("notes", "")
                    self.up_lbl.config(text=f"Version {data['version']} installed.")
                    if self.cfg.get("update_auto_restart", True):
                        self.show_banner(f"Version {data['version']} installed. {notes} "
                                         f"Restarting...")
                        self.root.after(2500, self.restart_when_ready)
                    else:
                        self.show_banner(f"Version {data['version']} installed. {notes} "
                                         f"Restart to start using it.", "Restart now",
                                         self.restart_now)

        def install_now(self):
            self.show_banner("Installing update...")
            self.start_check(manual="install")

        def restart_when_ready(self):
            if self.bt_busy:
                self.show_banner("Update installed. Restarting when the Real history test "
                                 "finishes...", "Restart now", self.restart_now)
                self.root.after(5000, self.restart_when_ready)
                return
            self.restart_now()

        def restart_now(self):
            resume = self.engine.mode if self.running else None
            self.bt_stop.set()
            self.engine.save()
            relaunch(resume)
            self.root.destroy()

        # ================= drawing =================
        def refresh(self, force=False):
            now = time.time()
            if not force and now - self.last_ui < 0.4:
                return
            self.last_ui = now
            e, pf = self.engine, self.engine.pf
            eq, be = e.equity(), e.bench_equity()
            pnl = eq - pf.start_cash
            vs = eq - be
            n = pf.wins + pf.losses
            self.stat["equity"].config(text=money(eq))
            self.stat["pnl"].config(text=f"{signed(pnl)} ({pnl / pf.start_cash:+.2%})",
                                    fg=GREEN if pnl >= 0 else RED)
            self.stat["bench"].config(text=money(be))
            self.stat["vs"].config(text=signed(vs), fg=GREEN if vs >= 0 else RED)
            self.stat["fees"].config(text=money(pf.total_fees()))
            self.stat["spread"].config(text=money(pf.spread_cost))
            self.stat["trades"].config(text=str(n))
            self.stat["win"].config(text=f"{pf.wins / n:.0%}" if n else "-")
            self.status.config(text=self.status_msg)

            self.pos.delete(*self.pos.get_children())
            for t, p in sorted(pf.positions.items()):
                now_px = e.last_prices.get(t, p["entry"])
                val = p["shares"] * now_px
                self.pos.insert("", "end", values=(
                    t, p["shares"], f"{p['entry']:.2f}", f"{now_px:.2f}",
                    signed(val - p["cost"]), f"{val / p['cost'] - 1:+.2%}"))

            self.log.delete(*self.log.get_children())
            for tr in reversed(pf.trades[-200:]):
                tag = "buy" if tr["side"] == "BUY" else ("win" if (tr["pnl"] or 0) > 0 else "loss")
                self.log.insert("", "end", tags=(tag,), values=(
                    tr["time"], tr["side"], tr["ticker"], tr["shares"], f"{tr['price']:.2f}",
                    f"{tr['fees']:.2f}", "" if tr["pnl"] is None else signed(tr["pnl"]),
                    tr["reason"]))
            self.draw_chart()

        def draw_chart(self):
            draw_curve(self.canvas, self.engine.curve, self.engine.pf.start_cash, self.engine.bench)

        def on_close(self):
            try:
                self.bt_stop.set()
                self.engine.save()
            finally:
                self.root.destroy()

    # ------------------------------------------------------------------
    class Wizard:
        def __init__(self, app):
            self.app = app
            self.w = tk.Toplevel(app.root)
            self.w.title("Setup guide")
            self.w.geometry("720x560")
            self.w.configure(bg=BG)
            self.w.transient(app.root)
            self.page = 0
            self.body = ttk.Frame(self.w, padding=24)
            self.body.pack(fill="both", expand=True)
            nav = ttk.Frame(self.w, padding=(24, 0, 24, 18))
            nav.pack(fill="x")
            self.step_lbl = ttk.Label(nav, style="Dim.TLabel")
            self.step_lbl.pack(side="left")
            self.next_btn = ttk.Button(nav, text="Next", style="Gold.TButton", command=self.next)
            self.next_btn.pack(side="right")
            self.back_btn = ttk.Button(nav, text="Back", command=self.back)
            self.back_btn.pack(side="right", padx=8)
            self.pages = [self.p_welcome, self.p_how, self.p_prices, self.p_risk, self.p_done]
            self.style_var = tk.StringVar(value="Normal")
            self.cash_var = tk.StringVar(value=f"{app.cfg['starting_cash']:g}")
            self.show()

        def clear(self):
            for c in self.body.winfo_children():
                c.destroy()

        def title(self, text):
            tk.Label(self.body, text=text, bg=BG, fg=GOLD, font=(FONT, 16, "bold")).pack(
                anchor="w", pady=(0, 12))

        def para(self, text, dim=False):
            ttk.Label(self.body, text=text, wraplength=660, justify="left",
                      style="Dim.TLabel" if dim else "TLabel").pack(anchor="w", pady=(0, 10))

        def show(self):
            self.clear()
            self.pages[self.page]()
            self.step_lbl.config(text=f"Step {self.page + 1} of {len(self.pages)}")
            self.back_btn.config(state="normal" if self.page else "disabled")
            self.next_btn.config(text="Finish" if self.page == len(self.pages) - 1 else "Next")

        def next(self):
            if self.page == 3 and not self.save_risk():
                return
            if self.page == len(self.pages) - 1:
                if not os.path.exists(SETTINGS_PATH):
                    save_settings(self.app.cfg)
                self.w.destroy()
                return
            self.page += 1
            self.show()

        def back(self):
            self.page -= 1
            self.show()

        def p_welcome(self):
            self.title("Welcome to Stock Sim Bot")
            self.para("This bot day-trades with PRETEND money. It never connects to a brokerage "
                      "and can't spend a cent of yours.")
            self.para("Its job is to answer one question honestly: after every real cost, can "
                      "this strategy beat just buying the index fund and holding it?")
            self.para("This guide takes about a minute. You can reopen it any time with the "
                      "Setup guide button on the Dashboard.", dim=True)

        def p_how(self):
            self.title("How it decides")
            self.para("BUY: for each stock it tracks a short average price (last 5 minutes) and "
                      "a long one (last 20 minutes). When the short one climbs above the long one, "
                      "the price has started rising, so it buys.")
            self.para("SELL: whichever comes first: down 1% (stop-loss), up 2% (take-profit), the "
                      "trend flips back down, or 10 minutes before the market closes.")
            self.para("COSTS: every trade pays the bid-ask spread, slippage, and the SEC and FINRA "
                      "fees on sales, the same as a real $0-commission broker.")
            self.para("All of these numbers can be changed on the Settings tab.", dim=True)

        def p_prices(self):
            self.title("Real prices")
            self.para("Live mode and the Real history test get real stock prices from Yahoo "
                      "Finance. That needs two free add-ons, yfinance and tzdata.")
            self.state = ttk.Label(self.body, style="H.TLabel")
            self.state.pack(anchor="w", pady=(4, 10))
            row = ttk.Frame(self.body)
            row.pack(anchor="w")
            self.inst_btn = ttk.Button(row, text="Install it for me", style="Gold.TButton",
                                       command=self.install)
            self.inst_btn.pack(side="left")
            self.test_btn = ttk.Button(row, text="Test connection", command=self.test_conn)
            self.test_btn.pack(side="left", padx=8)
            self.out = ttk.Label(self.body, style="Dim.TLabel", wraplength=660, justify="left")
            self.out.pack(anchor="w", pady=10)
            self.para("If the install fails, open Command Prompt and run:  "
                      "pip install yfinance tzdata", dim=True)
            self.refresh_state()

        def refresh_state(self):
            ok = have_yfinance()
            self.state.config(text="Installed. Real prices are ready." if ok
                              else "Not installed yet.", foreground=GREEN if ok else RED)
            self.inst_btn.config(state="disabled" if ok else "normal")
            self.test_btn.config(state="normal" if ok else "disabled")

        def install(self):
            self.inst_btn.config(state="disabled")
            self.out.config(text="Installing... this can take a minute.")

            def work():
                ok, log = install_yfinance()
                self.w.after(0, lambda: self.done_install(ok, log))
            threading.Thread(target=work, daemon=True).start()

        def done_install(self, ok, log):
            if not self.w.winfo_exists():
                return
            ok = ok and have_yfinance()
            if ok:
                self.out.config(text="Done. Live mode and the Real history test are ready.")
                if self.app.mode.get() == "fake" and not self.app.running:
                    self.app.mode.set("live")
                    self.app.switch_mode()
            else:
                self.out.config(text="Install didn't finish. Last lines:\n" + log[-400:])
            self.refresh_state()

        def test_conn(self):
            self.out.config(text="Asking Yahoo Finance for the latest SPY price...")

            def work():
                try:
                    import yfinance as yf
                    df = yf.download("SPY", period="5d", interval="1d", progress=False,
                                     auto_adjust=False, threads=False)
                    close = df["Close"]
                    if hasattr(close, "columns"):
                        close = close.iloc[:, 0]
                    close = close.dropna()
                    msg = (f"Connected. SPY last closed at ${float(close.iloc[-1]):,.2f} "
                           f"on {close.index[-1].strftime('%B %d')}.")
                except Exception as e:
                    msg = f"Couldn't reach Yahoo Finance: {str(e)[:200]}"
                self.w.after(0, lambda: self.w.winfo_exists() and self.out.config(text=msg))
            threading.Thread(target=work, daemon=True).start()

        def p_risk(self):
            self.title("Pick a risk style")
            descs = {
                "Careful": "Up to 10% per stock, 3 at a time. Sells at -0.5% or +1%. "
                           "Slower signals (10 vs 30 minutes).",
                "Normal": "Up to 20% per stock, 4 at a time. Sells at -1% or +2%. "
                          "5 vs 20 minute signals. A sensible starting point.",
                "Aggressive": "Up to 35% per stock, 5 at a time. Sells at -2% or +4%. "
                              "Fast signals (3 vs 12 minutes). Bigger swings both ways.",
            }
            for name, d in descs.items():
                f = ttk.Frame(self.body)
                f.pack(anchor="w", pady=4, fill="x")
                ttk.Radiobutton(f, text=name, value=name, variable=self.style_var).pack(anchor="w")
                ttk.Label(f, text=d, style="Dim.TLabel", wraplength=620).pack(anchor="w", padx=24)
            row = ttk.Frame(self.body)
            row.pack(anchor="w", pady=(14, 0))
            ttk.Label(row, text="Starting cash  $").pack(side="left")
            ttk.Entry(row, textvariable=self.cash_var, width=12).pack(side="left")
            self.para("\nYou can fine-tune every number later on the Settings tab.", dim=True)

        def save_risk(self):
            try:
                cash = float(self.cash_var.get().replace(",", "").lstrip("$"))
            except ValueError:
                messagebox.showerror("Setup", "Starting cash must be a number.", parent=self.w)
                return False
            new = copy.deepcopy(self.app.cfg)
            new.update(PRESETS[self.style_var.get()])
            new["starting_cash"] = cash
            err = validate(new)
            if err:
                messagebox.showerror("Setup", err, parent=self.w)
                return False
            cash_changed = cash != self.app.cfg["starting_cash"]
            self.app.apply_settings(new)
            if cash_changed and not self.app.engine.pf.trades:
                self.app.engine.reset()
                self.app.refresh(force=True)
            return True

        def p_done(self):
            self.title("You're set")
            self.para("Try it in this order:")
            self.para("1.  Real history test tab: press \"Test my settings\". In a few seconds "
                      "you'll see how the bot would have done over the last 7 real trading days.")
            self.para("2.  \"Find better settings\" on the same tab. Trust the Unseen days column. "
                      "Settings that only win on training days were lucky.")
            self.para("3.  Dashboard: pick Live, press Start, and leave it open during market hours "
                      "(8:30 AM-3:00 PM Central). Weeks of live results are the real proof.")
            self.para("Practice mode (fake market) is for watching the bot work at night and on "
                      "weekends. It proves nothing about real money.", dim=True)

    root = tk.Tk()
    App(root, resume)
    root.mainloop()


if __name__ == "__main__":
    if "--test" in sys.argv:
        self_test()
    else:
        resume = None
        if "--resume" in sys.argv:
            i = sys.argv.index("--resume")
            resume = sys.argv[i + 1] if i + 1 < len(sys.argv) else None
        run_gui(resume)
