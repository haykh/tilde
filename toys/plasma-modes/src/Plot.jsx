import { useEffect, useMemo, useRef, useState } from "react";
import Tex from "./Tex.jsx";
import { branches, cutoffs, modeName } from "./physics.js";

const MARGIN = { l: 92, r: 36, t: 56, b: 76 };
const LEGEND_H = 56;
const MIN_TICK_GAP = 26; // px between y-tick labels before they get pushed apart

function useSize(ref) {
  const [size, setSize] = useState({ w: 800, h: 600 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize({ w: Math.max(200, width), h: Math.max(200, height) });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** Spread label positions (sorted by y, screen coords) so they are at least `gap` apart. */
function spread(ticks, gap) {
  const t = ticks.map((d) => ({ ...d, ly: d.y })).sort((a, b) => b.y - a.y); // bottom to top
  for (let pass = 0; pass < 50; pass++) {
    let moved = false;
    for (let i = 1; i < t.length; i++) {
      const d = t[i - 1].ly - t[i].ly;
      if (d < gap) {
        const push = (gap - d) / 2;
        t[i - 1].ly += push;
        t[i].ly -= push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return t;
}

export default function Plot({ theta, wp, theme, children }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const { w, h: hWrap } = useSize(wrapRef);
  const h = hWrap - LEGEND_H;

  const { wL, wR } = cutoffs(wp);
  // view: at least 2.5 omega_c, enough to show the R cutoff comfortably; square, same scale on both axes
  const R = Math.max(2.5, 1.3 * wR);
  const size = Math.floor(Math.min(w - MARGIN.l - MARGIN.r, h - MARGIN.t - MARGIN.b, 900));
  const cw = size + MARGIN.l + MARGIN.r;
  const ch = size + MARGIN.t + MARGIN.b;
  const X = (k) => MARGIN.l + (k / R) * size;
  const Y = (om) => MARGIN.t + (1 - om / R) * size;

  const curves = useMemo(() => branches(theta, wp, R, R), [theta, wp, R]);

  const yTicks = useMemo(() => {
    const list = [
      { tex: "0", v: 0 },
      { tex: String.raw`\omega_L`, v: wL },
      { tex: String.raw`\omega_p`, v: wp },
      { tex: String.raw`\omega_c`, v: 1 },
      { tex: String.raw`\omega_R`, v: wR },
      { tex: String.raw`2\omega_c`, v: 2 },
    ].filter((d) => d.v <= R);
    return spread(
      list.map((d) => ({ ...d, y: Y(d.v) })),
      MIN_TICK_GAP
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wp, wL, wR, R, size]);

  // branch labels: split each curve into named pieces, label the longest visible piece of each name
  const labels = useMemo(() => {
    const inView = ([k, om]) => k <= 0.92 * R && om <= 0.95 * R && om >= 0.03 * R && k >= 0.02 * R;
    const pieces = [];
    for (const c of curves) {
      let cur = null;
      for (const p of c.pts) {
        const name = modeName(c.family, p[1], theta, wp, wR);
        if (!inView(p)) {
          cur = null;
          continue;
        }
        if (!cur || cur.name !== name) {
          cur = { name, family: c.family, pts: [] };
          pieces.push(cur);
        }
        cur.pts.push(p);
      }
    }
    const best = new Map();
    for (const pc of pieces) {
      let len = 0;
      for (let j = 1; j < pc.pts.length; j++)
        len += Math.hypot(X(pc.pts[j][0]) - X(pc.pts[j - 1][0]), Y(pc.pts[j][1]) - Y(pc.pts[j - 1][1]));
      pc.len = len;
      if (len > 40 && (!best.has(pc.name) || best.get(pc.name).len < len)) best.set(pc.name, pc);
    }

    const out = [];
    for (const pc of best.values()) {
      const vis = pc.pts;
      // upper (cutoff-started) modes: near their start; lower modes: towards the right of the piece
      const startsAtCutoff = ["X", "O", "R", "L"].includes(pc.name);
      const kmin = vis.reduce((m, p) => Math.min(m, p[0]), Infinity);
      const kmax = vis.reduce((m, p) => Math.max(m, p[0]), 0);
      const target = startsAtCutoff ? Math.min(kmin + 0.12 * R, kmax) : kmin + 0.7 * (kmax - kmin);
      let i = 0;
      for (let j = 0; j < vis.length; j++)
        if (Math.abs(vis[j][0] - target) < Math.abs(vis[i][0] - target)) i = j;
      const a = vis[Math.max(0, i - 5)];
      const b = vis[Math.min(vis.length - 1, i + 5)];
      let tx = X(b[0]) - X(a[0]);
      let ty = Y(b[1]) - Y(a[1]);
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      // unit normal pointing up (screen); above the curve for cutoff modes, below otherwise
      let nx = ty;
      let ny = -tx;
      if (ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      const sgn = startsAtCutoff ? 1 : -1;
      const off = 22;
      out.push({
        key: pc.name,
        text: pc.name,
        family: pc.family,
        // keep the label inside the plot box
        left: Math.min(Math.max(X(vis[i][0]) + sgn * nx * off, MARGIN.l + 50), MARGIN.l + size - 50),
        top: Math.min(Math.max(Y(vis[i][1]) + sgn * ny * off, MARGIN.t + 18), MARGIN.t + size - 18),
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curves, theta, wp, wR, R, size]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    ctx.fillStyle = theme.plotBg;
    ctx.fillRect(MARGIN.l, MARGIN.t, size, size);

    ctx.save();
    ctx.beginPath();
    ctx.rect(MARGIN.l, MARGIN.t, size, size);
    ctx.clip();

    // reference lines: cutoffs (solid, faint), omega_c harmonics (dashed, fainter)
    ctx.lineWidth = 1;
    for (const v of [wL, wp, wR]) {
      ctx.strokeStyle = theme.grid;
      ctx.beginPath();
      ctx.moveTo(MARGIN.l, Math.round(Y(v)) + 0.5);
      ctx.lineTo(MARGIN.l + size, Math.round(Y(v)) + 0.5);
      ctx.stroke();
    }
    ctx.setLineDash([2, 5]);
    for (const v of [1, 2]) {
      ctx.strokeStyle = theme.gridFaint;
      ctx.beginPath();
      ctx.moveTo(MARGIN.l, Math.round(Y(v)) + 0.5);
      ctx.lineTo(MARGIN.l + size, Math.round(Y(v)) + 0.5);
      ctx.stroke();
    }
    for (const v of [1, 2]) {
      ctx.beginPath();
      ctx.moveTo(Math.round(X(v)) + 0.5, MARGIN.t);
      ctx.lineTo(Math.round(X(v)) + 0.5, MARGIN.t + size);
      ctx.stroke();
    }
    // light line omega = k c
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = theme.light;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(X(0), Y(0));
    ctx.lineTo(X(R), Y(R));
    ctx.stroke();

    // branches: O family solid, X family dashed
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const c of curves) {
      const path = new Path2D();
      c.pts.forEach(([k, om], i) => (i ? path.lineTo(X(k), Y(om)) : path.moveTo(X(k), Y(om))));
      ctx.setLineDash([]);
      ctx.strokeStyle = theme.halo;
      ctx.lineWidth = 7;
      ctx.stroke(path);
      ctx.strokeStyle = c.family === "O" ? theme.oMode : theme.xMode;
      ctx.lineWidth = 3.2;
      ctx.setLineDash(c.family === "O" ? [] : [12, 8]);
      ctx.stroke(path);
    }
    ctx.restore();
    ctx.setLineDash([]);

    // frame + ticks
    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(MARGIN.l, MARGIN.t, size, size);
    ctx.beginPath();
    for (const v of [0, 1, 2]) {
      if (v > R) continue;
      ctx.moveTo(X(v), MARGIN.t + size);
      ctx.lineTo(X(v), MARGIN.t + size + 6);
    }
    for (const t of yTicks) {
      ctx.moveTo(MARGIN.l - 6, t.y);
      ctx.lineTo(MARGIN.l, t.y);
      if (Math.abs(t.ly - t.y) > 1) {
        // tick label was pushed: short leader line
        ctx.moveTo(MARGIN.l - 6, t.y);
        ctx.lineTo(MARGIN.l - 14, t.ly);
      }
    }
    ctx.stroke();
  }, [cw, ch, size, R, curves, yTicks, wL, wp, wR, theme]);

  return (
    <div className="plot-wrap" ref={wrapRef}>
      <div className="plot-stack">
        <div className="plot-canvas" style={{ width: cw, height: ch }}>
          <canvas ref={canvasRef} />
          <div className="plot-title" style={{ left: MARGIN.l + size / 2, top: 8 }}>
            <Tex>{String.raw`\theta = ${theta.toFixed(theta % 1 ? 1 : 0)}^\circ`}</Tex>
          </div>
          {yTicks.map((t) => (
            <div key={t.tex} className="tick y" style={{ left: MARGIN.l - 18, top: t.ly }}>
              <Tex>{t.tex}</Tex>
            </div>
          ))}
          {[
            [0, "0"],
            [1, String.raw`\omega_c/c`],
            [2, String.raw`2\omega_c/c`],
          ]
            .filter(([v]) => v <= R)
            .map(([v, tex]) => (
              <div key={tex} className="tick x" style={{ left: X(v), top: MARGIN.t + size + 12 }}>
                <Tex>{tex}</Tex>
              </div>
            ))}
          <div className="axis-label x" style={{ left: MARGIN.l + size / 2, top: MARGIN.t + size + 44 }}>
            <Tex>k</Tex>
          </div>
          <div className="axis-label y" style={{ left: 22, top: MARGIN.t + size / 2 }}>
            <Tex>\omega</Tex>
          </div>
          {labels.map((l) => (
            <div
              key={l.key}
              className="branch-label"
              style={{
                left: l.left,
                top: l.top,
                color: l.family === "O" ? theme.oMode : theme.xMode,
                "--halo": theme.halo,
              }}
            >
              <Tex>{l.text === "whistler" ? String.raw`\text{whistler}` : String.raw`\mathrm{${l.text}}`}</Tex>
            </div>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
