from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from datetime import date
import hashlib
import json
import math

ASSETS = {
    "AAPL": ("Apple Inc.", 228.45, 3.21, 1.42, 15400000, 3500000000000),
    "TSLA": ("Tesla Inc.", 352.18, -5.42, -1.52, 48200000, 1120000000000),
    "NVDA": ("NVIDIA Corporation", 142.87, 2.83, 2.02, 38600000, 3490000000000),
    "MSFT": ("Microsoft Corporation", 495.22, 1.16, 0.24, 18200000, 3680000000000),
    "AMZN": ("Amazon.com Inc.", 218.34, -0.72, -0.33, 29100000, 2300000000000),
    "GOOGL": ("Alphabet Inc.", 188.65, 1.94, 1.04, 21500000, 2300000000000),
}

def make_stock(symbol):
    symbol = symbol.upper().strip()
    if symbol not in ASSETS:
        return 404, {"detail": "演示数据暂不包含 " + symbol + "。可试试 AAPL、TSLA、NVDA、MSFT、AMZN 或 GOOGL。"}
    name, price, change, pct, volume, market_cap = ASSETS[symbol]
    seed = int(hashlib.sha256(symbol.encode()).hexdigest()[:8], 16)
    history = []
    for i in range(30):
        wave = math.sin((i + seed % 13) * 0.48) * price * 0.012
        trend = (i - 15) * (change / 30)
        jitter = math.sin(i * 1.7 + seed % 7) * price * 0.004
        history.append({"day": i + 1, "close": round(price - change + trend + wave + jitter, 2)})
    return 200, {
        "symbol": symbol,
        "name": name,
        "price": round(price, 2),
        "change": round(change, 2),
        "change_percent": round(pct, 2),
        "volume": volume,
        "market_cap": market_cap,
        "market_cap_label": "$" + format(market_cap / 1e12, ".2f") + "T",
        "history": history,
        "currency": "USD",
        "data_mode": "MOCK",
        "as_of": date.today().isoformat(),
    }

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = parse_qs(urlparse(self.path).query)
        symbol = (query.get("symbol") or [""])[0]
        if not symbol:
            path_parts = urlparse(self.path).path.strip("/").split("/")
            symbol = path_parts[-1] if len(path_parts) > 2 else ""
        status, body = make_stock(symbol)
        payload = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Allow", "GET, OPTIONS")
        self.end_headers()
