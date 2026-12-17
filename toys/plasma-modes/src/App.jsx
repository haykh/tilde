import { useMemo, useState } from "react";
import Plot from "./Plot.jsx";
import Tex from "./Tex.jsx";

const THEMES = {
  dark: {
    plotBg: "#0d121c",
    grid: "rgba(255,255,255,0.16)",
    gridFaint: "rgba(255,255,255,0.10)",
    axis: "#5b6475",
    light: "rgba(255,255,255,0.35)",
    text: "#e6e9ef",
    halo: "#0d121c",
    oMode: "#f5b942",
    xMode: "#5fb4ff",
  },
  light: {
    plotBg: "#ffffff",
    grid: "rgba(0,0,0,0.16)",
    gridFaint: "rgba(0,0,0,0.10)",
    axis: "#2a2f3a",
    light: "rgba(0,0,0,0.4)",
    text: "#1b1f27",
    halo: "#ffffff",
    oMode: "#1b1f27",
    xMode: "#2c6fbb",
  },
};

// log-scaled omega_c / omega_p slider
const R_MIN = 0.1;
const R_MAX = 10;
const ratioFromSlider = (v) => R_MIN * (R_MAX / R_MIN) ** v;
const sliderFromRatio = (r) => Math.log(r / R_MIN) / Math.log(R_MAX / R_MIN);

const DISPERSION = String.raw`n^2 = 1 - \dfrac{2X(1-X)}{2(1-X) - Y^2\sin^2\theta \pm\sqrt{Y^4\sin^4\theta + 4(1-X)^2Y^2\cos^2\theta}}`;
const XY = String.raw`X = \dfrac{\omega_p^2}{\omega^2}, \quad Y = \dfrac{\omega_c}{\omega}`;

function Slider({ label, value, display, min, max, step, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="slider">
      <div className="slider-head">
        <span className="slider-label">{label}</span>
        <span className="slider-value">{display ?? value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--pct": `${pct}%` }}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </label>
  );
}

// initial state from the URL for talk presets, e.g. ?theta=45&r=2&theme=light
const Q = new URLSearchParams(window.location.search);
const qnum = (k, d, lo, hi) => {
  const v = parseFloat(Q.get(k));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
};
const INIT = {
  theta: qnum("theta", 90, 0, 90),
  ratio: qnum("r", 2, R_MIN, R_MAX),
  theme: Q.get("theme") === "light" ? "light" : "dark",
};

export default function App() {
  const [theta, setTheta] = useState(INIT.theta);
  const [rSlider, setRSlider] = useState(sliderFromRatio(INIT.ratio));
  const [themeName, setThemeName] = useState(INIT.theme);

  const ratio = ratioFromSlider(rSlider); // omega_c / omega_p
  const wp = 1 / ratio; // omega_p in units of omega_c
  const theme = useMemo(() => THEMES[themeName], [themeName]);

  return (
    <div className={`app theme-${themeName}`}>
      <header>
        <div>
          <h1>Waves in a cold magnetized plasma</h1>
          <div className="equation">
            <Tex>{DISPERSION}</Tex>
            <span className="eq-gap" />
            <Tex>{XY}</Tex>
          </div>
        </div>
        <button className="theme-toggle" onClick={() => setThemeName(themeName === "dark" ? "light" : "dark")}>
          {themeName === "dark" ? "☀ Light" : "☾ Dark"}
        </button>
      </header>

      <main>
        <section className="figure">
          <Plot theta={theta} wp={wp} theme={theme}>
            <div className="legend">
              <span className="key">
                <i className="line" style={{ background: theme.oMode }} /> O family <Tex>(+)</Tex>
              </span>
              <span className="key">
                <i className="line dashed" style={{ "--c": theme.xMode }} /> X family <Tex>(-)</Tex>
              </span>
              <span className="key">
                <i className="line dotted" style={{ "--c": theme.light }} /> <Tex>\omega = kc</Tex>
              </span>
            </div>
          </Plot>
        </section>

        <aside className="panel">
          <div className="group">
            <h2>Propagation</h2>
            <Slider
              label={
                <>
                  Angle to <Tex>{String.raw`\bm{B}_0`}</Tex>, <Tex>\theta</Tex>
                </>
              }
              value={theta}
              display={`${theta.toFixed(theta % 1 ? 1 : 0)}°`}
              min={0}
              max={90}
              step={0.5}
              onChange={setTheta}
            />
            <div className="presets">
              {[0, 30, 45, 60, 90].map((t) => (
                <button key={t} className={t === theta ? "active" : ""} onClick={() => setTheta(t)}>
                  {t}°
                </button>
              ))}
            </div>
          </div>

          <div className="group">
            <h2>Plasma</h2>
            <Slider
              label={
                <>
                  Magnetization <Tex>{String.raw`\omega_c/\omega_p`}</Tex>
                </>
              }
              value={rSlider}
              display={ratio < 1 ? ratio.toFixed(2) : ratio.toFixed(1)}
              min={0}
              max={1}
              step={0.001}
              onChange={setRSlider}
            />
            <div className="presets">
              {[0.5, 1, 2, 5].map((r) => (
                <button
                  key={r}
                  className={Math.abs(r - ratio) < 1e-3 ? "active" : ""}
                  onClick={() => setRSlider(sliderFromRatio(r))}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
