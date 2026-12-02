Alpha Terminal — React/Vite frontend + FastAPI backend.

- frontend/: React application
- backend/: FastAPI mock stock API
- render.yaml: Render Blueprint

Local backend: cd backend && pip install -r requirements.txt && uvicorn main:app --reload --port 8000

Local frontend: cd frontend && npm install && set VITE_API_BASE_URL=http://localhost:8000 && npm run dev

API: GET /api/health and GET /api/stock/AAPL

Mock symbols: AAPL, TSLA, NVDA, MSFT, AMZN, GOOGL. Not live financial data.