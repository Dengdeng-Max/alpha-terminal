from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
import hashlib, math

app = FastAPI(title="Alpha Terminal API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False, allow_methods=["GET"], allow_headers=["*"])

ASSETS = {
    "AAPL": ("Apple Inc.", 228.45, 3.21, 1.42, 15400000, 3500000000000),
    "TSLA": ("Tesla Inc.", 352.18, -5.42, -1.52, 48200000, 1120000000000),
    "NVDA": ("NVIDIA Corporation", 142.87, 2.83, 2.02, 38600000, 3490000000000),
    "MSFT": ("Microsoft Corporation", 495.22, 1.16, 0.24, 18200000, 3680000000000),
    "AMZN": ("Amazon.com Inc.", 218.34, -0.72, -0.33, 29100000, 2300000000000),
    "GOOGL": ("Alphabet Inc.", 188.65, 1.94, 1.04, 21500000, 2300000000000),
}

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "alpha-terminal-api", "mode": "mock"}

@app.get("/api/stock")
def get_stock_query(symbol: str):
    return get_stock(symbol)

@app.get("/api/stock/{symbol}")
def get_stock(symbol: str):
    symbol = symbol.upper().strip()
    if symbol not in ASSETS:
        raise HTTPException(status_code=404, detail="演示数据暂不包含 " + symbol + "。可试试 AAPL、TSLA、NVDA、MSFT、AMZN 或 GOOGL。")
    name, price, change, pct, volume, market_cap = ASSETS[symbol]
    seed = int(hashlib.sha256(symbol.encode()).hexdigest()[:8], 16)
    history = []
    for i in range(30):
        wave = math.sin((i + seed % 13) * 0.48) * price * 0.012
        trend = (i - 15) * (change / 30)
        jitter = math.sin(i * 1.7 + seed % 7) * price * 0.004
        history.append({"day": i + 1, "close": round(price - change + trend + wave + jitter, 2)})
    return {"symbol": symbol, "name": name, "price": round(price, 2), "change": round(change, 2),
            "change_percent": round(pct, 2), "volume": volume, "market_cap": market_cap,
            "market_cap_label": "$" + format(market_cap / 1e12, ".2f") + "T",
            "history": history, "currency": "USD", "data_mode": "MOCK", "as_of": date.today().isoformat()}
