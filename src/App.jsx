import { useEffect, useState } from "react";
import TestApi from "./TestApi";
import LoadTest from "./LoadTest";

const tabs = { "Test API": TestApi, "Load test": LoadTest };
const BASE = import.meta.env.VITE_API_BASE_URL;
console.log("API BASE:", BASE);

export default function App() {
  const [tab, setTab] = useState("Test API");
  const [up, setUp] = useState(null);

  useEffect(() => {
    const ping = () =>
      fetch(`${BASE}/api/health`).then((r) => r.json()).then((d) => setUp(d.status === "ok"), () => setUp(false));
    ping();
    const id = setInterval(ping, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>Shortlink live dashboard</h1>
          <p className="sub">Test the API and watch it under load.</p>
        </div>
        <span className={"pill" + (up ? "" : " off")}>
          <span className="dot" />
          {up === null ? "Checking API…" : up ? "API healthy" : "API unreachable"}
        </span>
      </header>

      <nav className="tabs" role="tablist">
        {Object.keys(tabs).map((t) => (
          <button key={t} role="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>

      {/* All tabs stay mounted so a running load test keeps going while hidden */}
      {Object.entries(tabs).map(([t, View]) => (
        <div key={t} hidden={t !== tab}><View /></div>
      ))}
    </div>
  );
}
