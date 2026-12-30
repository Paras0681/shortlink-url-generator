## **Summary:**
Shortlink dashboard - url shortner webapp made with React (frontend) and Django DRF (Backend). 
It's basically a react dashboard made to test system from browser. 

![alt text](shortlink-demo.gif)

![alt text](image.png)


## **Links**

**Backend repo:** [Paras0681/shortlink-backend](https://github.com/Paras0681/shortlink-backend)

**Live demo:** [https://shortlink-url-generator.vercel.app/](https://shortlink-url-generator.vercel.app/)

## **Features:**

**Test API tab** - This tab sends requests to our backend to send following requests:
- create shortlink
- heatlh check
- redirect shortlink
- get analytics on generated shortlink

![alt text](image-2.png)

**Load test tab:** - This tab runs load test from browser (shown in above gif) against the live backend and charts metrics such as RPS req/sec, p95, `429` responses, total active users.

NOTE: For heavier tests, the backend repo includes a Locust service

![alt text](image-1.png)


## **Tech stack**
```
React
Vite
node
npm
```
## Getting started

Requires Node.js 18 or newer.

```bash
git clone <this repo URL>
cd <this repo folder>
npm install
touch .env # VITE_API_URL= http://localhost:8000 (set your backend api link)
npm run dev
```

The dev server runs at `http://localhost:5173`.

## Configuration

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the backend API, for example `http://localhost` or your deployed API address |

Vite reads variables with the `VITE_` prefix at build time, so restart the dev server after changing `.env`.

## Connecting to the backend

The browser is only allowed to read API responses from origins the backend trusts, so the dashboard's address must be listed in the backend's `CORS_ALLOWED_ORIGINS` setting.

```
for development: `http://localhost:5173`
for production: add the dashboard's deployed address, and redeploy the backend
```

`http://localhost:5173` and `http://127.0.0.1:5173` count as different origins, so open the dashboard using the address that is in the list.

NOTE: If the dashboard is served over HTTPS, the API must be served over HTTPS too. Browsers block HTTPS pages from calling a plain `http://` API (mixed content), and the console shows a blocked-request error.

## Build and deploy

```bash
npm run build
```

This writes a static site to `dist/`, which you can host on any static hosting service. Set `VITE_API_URL` to the production API address before building.

## About the in-browser load test

Requests in the Load test tab are sent from your own browser, so:

- They all come from your IP address, and the backend's per-IP rate limit applies to them. Seeing `429`s is expected and is the point of the demo.
- The browser's connection limits cap the request rate, so this shows the rate limiter's behavior, not the backend's maximum capacity. Use the Locust service for capacity testing.
