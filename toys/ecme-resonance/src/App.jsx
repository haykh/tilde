import { useMemo, useState } from "react";
import Plot from "./Plot.jsx";
import Tex from "./Tex.jsx";
import { DIST_KINDS } from "./physics.js";

const THEMES = {
  dark: {
    plotBg: "#0d121c",
    heatLo: "#0d121c",
    heatHi: "#c9ced8",
    grid: "rgba(255,255,255,0.06)",
    axis: "#5b6475",
    axisFaint: "rgba(255,255,255,0.22)",
    text: "#e6e9ef",
    halo: "#0d121c",
    curve: "#f5b942",
    pos: "#ff4d5e",
    neg: "#3d9bff",
    muted: "#6b7280",
  },
  light: {
    plotBg: "#ffffff",
    heatLo: "#ffffff",
    heatHi: "#6a6a6a",
    grid: "rgba(0,0,0,0.06)",
    axis: "#2a2f3a",
    axisFaint: "rgba(0,0,0,0.25)",
    text: "#1b1f27",
    halo: "#ffffff",
    curve: "#4338ca",
    pos: "#c0392b",
    neg: "#2c6fbb",
    muted: "#b9bec8",
  },
};
const FONTS = {
  sans: "Inter, 'Segoe UI', system-ui, sans-serif",
  serif: "'Cambria Math', 'STIX Two Math', 'Times New Roman', serif",
  mono: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
};

// log-scaled view range slider: U = U_MIN * (U_MAX/U_MIN)^v
const U_MIN = 0.1;
const U_MAX = 5;
const uFromSlider = (v) => U_MIN * (U_MAX / U_MIN) ** v;
const sliderFromU = (u) => Math.log(u / U_MIN) / Math.log(U_MAX / U_MIN);

const NPAR = String.raw`n_\parallel`;
const RATIO = String.raw`\omega_c/\omega`;
const RESONANCE = String.raw`\gamma - n_\parallel u_\parallel = s\,\dfrac{\omega_c}{\omega}, \qquad \gamma = \sqrt{1 + u_\perp^2 + u_\parallel^2}`;
const DRIVE = String.raw`\hat{D} f_0 = \dfrac{\gamma - n_\parallel u_\parallel}{u_\perp}\dfrac{\partial f_0}{\partial u_\perp} + n_\parallel \dfrac{\partial f_0}{\partial u_\parallel}`;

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

function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={o.id} className={o.id === value ? "active" : ""} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// initial state, overridable from the URL for talk presets, e.g. ?n=0&r=0.98&s=2&U=0.4&dist=horseshoe&th=0.12&lc=40&theme=light
const Q = new URLSearchParams(window.location.search);
const qnum = (k, d, lo, hi) => {
  const v = parseFloat(Q.get(k));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
};
const INIT = {
  n: qnum("n", qnum("N", 0.2, 0, 1), 0, 1),
  ratio: qnum("r", 0.989, 0.5, 1.5),
  sMax: Math.round(qnum("s", 3, 1, 6)),
  U: qnum("U", 0.4, U_MIN, U_MAX),
  dist: DIST_KINDS.some((d) => d.id === Q.get("dist")) ? Q.get("dist") : "losscone",
  uth: qnum("th", 0.12, 0.02, 1),
  lc: Math.round(qnum("lc", 40, 5, 85)),
  theme: Q.get("theme") === "light" ? "light" : "dark",
};

export default function App() {
  const [n, setN] = useState(INIT.n);
  const [ratio, setRatio] = useState(INIT.ratio);
  const [sMax, setSMax] = useState(INIT.sMax);
  const [uSlider, setUSlider] = useState(sliderFromU(INIT.U));
  const [distKind, setDistKind] = useState(INIT.dist);
  const [uth, setUth] = useState(INIT.uth);
  const [lossConeDeg, setLossConeDeg] = useState(INIT.lc);
  const [themeName, setThemeName] = useState(INIT.theme);

  const U = uFromSlider(uSlider);
  const theme = useMemo(() => ({ ...THEMES[themeName], ...FONTS }), [themeName]);
  const showDist = distKind !== "none";

  return (
    <div className={`app theme-${themeName}`}>
      <header>
        <div>
          <h1>Electron cyclotron maser — resonance in momentum space</h1>
          <div className="equation">
            <Tex>{RESONANCE}</Tex>
          </div>
        </div>
        <button className="theme-toggle" onClick={() => setThemeName(themeName === "dark" ? "light" : "dark")}>
          {themeName === "dark" ? "☀ Light" : "☾ Dark"}
        </button>
      </header>

      <main>
        <section className="figure">
          <Plot
            N={n}
            ratio={ratio}
            sMax={sMax}
            U={U}
            distKind={distKind}
            uth={uth}
            lossConeDeg={lossConeDeg}
            theme={theme}
          >
            <div className="legend">
              {showDist ? (
                <>
                  <span className="key">
                    <i style={{ background: theme.pos }} /> <Tex>{String.raw`\hat{D} f_0 > 0`}</Tex> growth
                  </span>
                  <span className="key">
                    <i style={{ background: theme.neg }} /> <Tex>{String.raw`\hat{D} f_0 < 0`}</Tex> damping
                  </span>
                  <span className="formula">
                    <Tex>{DRIVE}</Tex>
                  </span>
                </>
              ) : (
                <span className="key muted">
                  Pick a distribution to colour the curves by the sign of <Tex>{String.raw`\hat{D} f_0`}</Tex>
                </span>
              )}
            </div>
          </Plot>
        </section>

        <aside className="panel">
          <div className="group">
            <h2>Wave</h2>
            <Slider
              label={<>Parallel refractive index <Tex>{NPAR}</Tex></>}
              value={n}
              display={n.toFixed(2)}
              min={0}
              max={1}
              step={0.01}
              onChange={setN}
            />
            <Slider
              label={<>Frequency ratio <Tex>{RATIO}</Tex></>}
              value={ratio}
              display={ratio.toFixed(3)}
              min={0.5}
              max={1.5}
              step={0.001}
              onChange={setRatio}
            />
            <Slider
              label={<>Harmonics <Tex>{String.raw`s = 1 \dots ${sMax}`}</Tex></>}
              value={sMax}
              display={sMax}
              min={1}
              max={6}
              step={1}
              onChange={setSMax}
            />
            <Slider
              label={<>View range <Tex>{String.raw`|u| \le`}</Tex></>}
              value={uSlider}
              display={U < 1 ? U.toFixed(2) : U.toFixed(1)}
              min={0}
              max={1}
              step={0.001}
              onChange={setUSlider}
            />
          </div>

          <div className="group">
            <h2>Distribution</h2>
            <Segmented options={DIST_KINDS} value={distKind} onChange={setDistKind} />
            {showDist && (
              <>
                <Slider
                  label={<>Thermal spread <Tex>{String.raw`u_\mathrm{th}`}</Tex></>}
                  value={uth}
                  display={uth.toFixed(3)}
                  min={0.02}
                  max={1}
                  step={0.005}
                  onChange={setUth}
                />
                {distKind !== "maxwellian" && (
                  <Slider
                    label={<>Loss-cone angle <Tex>{String.raw`\alpha`}</Tex></>}
                    value={lossConeDeg}
                    display={`${lossConeDeg}°`}
                    min={5}
                    max={85}
                    step={1}
                    onChange={setLossConeDeg}
                  />
                )}
              </>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
