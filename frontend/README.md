# Alpha Terminal Frontend

React + Vite frontend deployed on Vercel.

## Local development

```bash
npm install
npm run dev
```

## API

The frontend calls same-origin Vercel Python Functions:

- `GET /api/health`
- `GET /api/stock?symbol=AAPL`

No `VITE_API_BASE_URL` is required for the Vercel deployment. The current stock data is mock/demo data, not live market data.
