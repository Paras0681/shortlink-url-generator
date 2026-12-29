import { useState } from "react";

export default function TestApi() {
  const [url, setUrl] = useState("https://www.youtube.com/");
  const [code, setCode] = useState("");
  const [out, setOut] = useState({});
  const BASE = import.meta.env.VITE_API_BASE_URL;

  const call = async (key, path, opts) => {
    setOut((o) => ({ ...o, [key]: "Loading…" }));
    const t = performance.now();
    try {
      const r = await fetch("/api" + path, opts);
      const body = await r.json().catch(() => null);
      setOut((o) => ({ ...o, [key]: { status: r.status, ms: Math.round(performance.now() - t), body } }));
      return body;
    } catch (e) {
      setOut((o) => ({ ...o, [key]: { error: e.message } }));
    }
  };

  const shorten = async () => {
    const body = await call("short", "/shortlink", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (body?.code) setCode(body.code);
  };

  const Out = ({ k }) => {
    const o = out[k];
    return (
      <div className="out">
        {!o ? "Nothing yet." : typeof o === "string" ? o : o.error ? <span className="tag warn">{o.error}</span> : (
          <>
            <div className="tags">
              <span className={"tag" + (o.status < 400 ? "" : " warn")}>{o.status}</span>
              <span className="tag neutral">{o.ms} ms</span>
            </div>
            <pre>{JSON.stringify(o.body, null, 2)}</pre>
          </>
        )}
      </div>
    );
  };

  return (
    <section className="card">
      <h2>Test API</h2>
      <p className="sub">Create a short link, follow it, and check its stats.</p>
      <div className="steps">
        <div className="step">
          <h3>Shorten</h3>
          <label>Long URL<input value={url} onChange={(e) => setUrl(e.target.value)} /></label>
          <button onClick={shorten}>Shorten URL</button>
          <Out k="short" />
        </div>
        <div className="step">
          <h3>Redirect</h3>
          <label>Short code<input value={code} onChange={(e) => setCode(e.target.value)} /></label>
          <a className={"btn ghost" + (code ? "" : " disabled")} href={`${BASE}/${code}`} target="_blank" rel="noreferrer">Open short link</a>
        </div>
        <div className="step">
          <h3>Analytics</h3>
          <button className="ghost" disabled={!code} onClick={() => call("stats", `/analytics/${code}`)}>Get analytics</button>
          <Out k="stats" />
        </div>
      </div>
    </section>
  );
}
