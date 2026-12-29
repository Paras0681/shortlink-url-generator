import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

// Fixed profile: each user does ~1 action/sec (create 1 : redirect 10 : analytics 2)
const USERS = 100, SPAWN = 10
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (a, p) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)] : 0);
const BASE = import.meta.env.VITE_API_BASE_URL;

const Chart = ({ title, data, lines }) => (
  <div className="chart">
    <h3>{title}</h3>
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data}>
        <CartesianGrid stroke="var(--line)" vertical={false} />
        <XAxis dataKey="t" hide />
        <YAxis width={36} tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--line)" }} />
        <Legend />
        {lines.map(([key, color, name]) => (
          <Line key={key} dataKey={key} name={name} stroke={`var(--${color})`} dot={false} strokeWidth={2} isAnimationActive={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export default function LoadTest() {
  const [running, setRunning] = useState(false);
  const [data, setData] = useState([]);

  useEffect(() => {
    if (!running) return;
    let w = { lat: [], fail: 0, total: 0, r429: 0 }, users = 0, r429 = 0, secs = 0, on = true;
    setData([]);

    // records latency, failures and 429s for one request
    const hit = async (url, opts, isOk) => {
      const t = performance.now();
      w.total++;

      try {
        const r = await fetch(url, opts);
        w.lat.push(performance.now() - t);

        if (r.status === 429) {
          r429++;
          w.r429++;
        } else if (!isOk(r)) {
          w.fail++;
        }

        return r;
      } catch (error) {
        console.error("FETCH ERROR:", error);
        w.fail++;
      }
    };

    const user = async () => {
      const codes = [];
      const create = async () => {
        const r = await hit(
          `${BASE}/api/shortlink`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: `https://example.com/page/${Math.floor(Math.random() * 1e9)}` }),
          },
          (r) => r.status === 201
        );
        if (r?.status === 201) codes.push((await r.json()).code);
      };

      await create();
      while (on) {
        const code = codes[Math.floor(Math.random() * codes.length)];
        const n = Math.random() * 13;
        if (!code || n < 1) await create();
        else if (n < 11) await hit(`${BASE}/${code}`, { redirect: "manual" }, (r) => r.type === "opaqueredirect");
        else await hit(`${BASE}/api/analytics/${code}`, {}, (r) => r.ok);
        await sleep(1000);
      }
    };

    const id = setInterval(() => {
      const add = Math.min(SPAWN, USERS - users);
      for (let i = 0; i < add; i++) user();
      users += add;
      const row = {
        t: ++secs, users, r429, s429: w.r429,
        rps: w.lat.length,
        p50: Math.round(pct(w.lat, 0.5)),
        p95: Math.round(pct(w.lat, 0.95)),
        fail: w.total ? +((w.fail / w.total) * 100).toFixed(1) : 0,
      };
      w = { lat: [], fail: 0, total: 0, r429: 0 };
      setData((d) => [...d.slice(-59), row]);
    }, 1000);

    return () => { on = false; clearInterval(id); };
  }, [running]);

  const last = data.at(-1) ?? {};
  const kpis = [
    ["RPS (requests/sec)", last.rps], ["Median latency (ms)", last.p50], ["p95 (ms)", last.p95],
    ["Failures (%)", last.fail, "bad"],
    ["429 (requests/sec)", last.s429, "warn"],  //`${last.r429 ?? 0} total`
    ["Total active users", last.users],
  ];

  return (
    <section className="card">
      <h2>Load test</h2>
      <p className="sub">
        Fixed profile: {USERS} simulated users, ramping up {SPAWN} per second, creating, following and checking short links. Each backend enforces its own rate limit, so extra requests get a 429.
      </p>
      <div className="controls">
        <button disabled={running} onClick={() => setRunning(true)}>Run test</button>
        <button className="danger" disabled={!running} onClick={() => setRunning(false)}>Stop test</button>
      </div>
      <div className="kpis">
        {kpis.map(([label, v, tone = "", sub]) => (
          <div key={label} className={"kpi " + tone}>
            <span>{label}</span><b>{v ?? 0}</b>{sub && <small> {sub}</small>}
          </div>
        ))}
      </div>
      <div className="charts">
        <Chart title="Requests per second" data={data} lines={[["rps", "c1", "Requests/sec"]]} />
        <Chart title="Latency (ms)" data={data} lines={[["p50", "c2", "Median"], ["p95", "c3", "95th"]]} />
      </div>
    </section>
  );
}