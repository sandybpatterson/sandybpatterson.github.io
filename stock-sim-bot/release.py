#!/usr/bin/env python3
"""Publish a Stock Sim Bot release.

1. Bump VERSION in the new stock_sim_bot.py.
2. Run:  python stock-sim-bot/release.py path/to/stock_sim_bot.py path/to/README.txt path/to/run_bot.bat "What changed"
   It copies the files into stock-sim-bot/app/ (what installed bots auto-update from),
   writes app/version.json with SHA-256 fingerprints, and rebuilds StockSimBot.zip.
3. Commit and push. Installed bots pick it up within 6 hours (or on next start).
"""
import hashlib, json, os, re, sys, zipfile

here = os.path.dirname(os.path.abspath(__file__))
py, readme, bat, notes = sys.argv[1:5]
src = open(py, encoding="utf-8").read()
version = re.search(r'^VERSION = "([\d.]+)"', src, re.M).group(1)
compile(src, "stock_sim_bot.py", "exec")
app = os.path.join(here, "app")
os.makedirs(app, exist_ok=True)
files = {}
for name, path in (("stock_sim_bot.py", py), ("README.txt", readme)):
    data = open(path, "rb").read()
    if name.endswith(".txt"):
        data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
    open(os.path.join(app, name), "wb").write(data)
    files[name] = hashlib.sha256(data).hexdigest()
json.dump({"version": version, "notes": notes, "files": files},
          open(os.path.join(app, "version.json"), "w"), indent=2)
with zipfile.ZipFile(os.path.join(here, "StockSimBot.zip"), "w", zipfile.ZIP_DEFLATED) as z:
    for name, path in (("stock_sim_bot.py", py), ("README.txt", readme), ("run_bot.bat", bat)):
        data = open(path, "rb").read()
        if name.endswith((".txt", ".bat")):
            data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
        z.writestr("StockSimBot/" + name, data)
print(f"Released {version}: {files}")
