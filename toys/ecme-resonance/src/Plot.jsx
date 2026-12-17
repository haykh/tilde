import { useEffect, useMemo, useRef, useState } from "react";
import Tex from "./Tex.jsx";
import { driveOperator, makeDistribution, niceStep, resonanceSegments } from "./physics.js";

const MARGIN = { l: 96, r: 28, t: 28, b: 72 };
const GRID_NX = 640; // marching-squares resolution (cells along u_par)
const HEAT_NX = 420; // distribution raster resolution
const LEVELS = 12;
const LEGEND_H = 84; // room reserved under the canvas for the legend // colour quantisation of |D f| along the curves

/** Dimming of harmonic s (s = 1 is full strength). */
export const modeOpacity = (s) => Math.max(0.28, 0.74 ** (s - 1));
const modeWidth = (s) => Math.max(2.4, 5 - 0.6 * (s - 1));

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16));
}
const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

function useSize(ref) {
  const [size, setSize] = useState({ w: 800, h: 500 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize({ w: Math.max(200, width), h: Math.max(150, height) });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

export default function Plot({ N, ratio, sMax, U, distKind, uth, lossConeDeg, theme, children }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const { w, h: hWrap } = useSize(wrapRef);
  const h = hWrap - LEGEND_H;

  // plot box with equal aspect (u_par spans 2U, u_perp spans U)
  const pw = Math.floor(Math.min(w - MARGIN.l - MARGIN.r, 2 * (h - MARGIN.t - MARGIN.b)));
  const ph = Math.floor(pw / 2);
  const cw = pw + MARGIN.l + MARGIN.r;
  const ch = ph + MARGIN.t + MARGIN.b;

  const f = useMemo(() => makeDistribution(distKind, { uth, lossConeDeg }), [distKind, uth, lossConeDeg]);

  // resonance contours for each harmonic
  const modes = useMemo(() => {
    const out = [];
    for (let s = 1; s <= sMax; s++) {
      const a = s * ratio;
      out.push({ s, a, segs: resonanceSegments(a, N, U, GRID_NX, GRID_NX / 2) });
    }
    return out;
  }, [N, ratio, sMax, U]);

  // D f at each segment midpoint, normalised over everything in view
  const drive = useMemo(() => {
    if (!f) return null;
    const hstep = Math.max(1e-6, uth * 1e-3);
    const vals = modes.map(({ segs }) => {
      const d = new Float64Array(segs.length / 4);
      for (let k = 0; k < d.length; k++) {
        const x = 0.5 * (segs[4 * k] + segs[4 * k + 2]);
        const y = 0.5 * (segs[4 * k + 1] + segs[4 * k + 3]);
        d[k] = driveOperator(f, x, y, N, hstep);
      }
      return d;
    });
    let max = 0;
    for (const d of vals) for (const v of d) max = Math.max(max, Math.abs(v));
    return { vals, max: max || 1 };
  }, [f, modes, N, uth]);

  // greyscale raster of the distribution
  const heat = useMemo(() => {
    if (!f) return null;
    const nx = HEAT_NX;
    const ny = HEAT_NX / 2;
    const F = new Float64Array(nx * ny);
    let fmax = 0;
    for (let j = 0; j < ny; j++) {
      const y = U * (1 - (j + 0.5) / ny);
      for (let i = 0; i < nx; i++) {
        const v = f(-U + (2 * U * (i + 0.5)) / nx, y);
        F[j * nx + i] = v;
        if (v > fmax) fmax = v;
      }
    }
    const lo = hexToRgb(theme.heatLo);
    const hi = hexToRgb(theme.heatHi);
    const off = document.createElement("canvas");
    off.width = nx;
    off.height = ny;
    const ctx = off.getContext("2d");
    const img = ctx.createImageData(nx, ny);
    for (let k = 0; k < F.length; k++) {
      const t = fmax > 0 ? Math.pow(F[k] / fmax, 0.75) : 0;
      const c = mix(lo, hi, t);
      img.data.set([c[0], c[1], c[2], 255], 4 * k);
    }
    ctx.putImageData(img, 0, 0);
    return off;
  }, [f, U, theme]);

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

    const X = (x) => MARGIN.l + ((x + U) / (2 * U)) * pw;
    const Y = (y) => MARGIN.t + (1 - y / U) * ph;

    // ---- background + distribution
    ctx.fillStyle = theme.plotBg;
    ctx.fillRect(MARGIN.l, MARGIN.t, pw, ph);
    if (heat) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(heat, MARGIN.l, MARGIN.t, pw, ph);
    }

    // ---- grid
    const step = niceStep(U, 4);
    ctx.lineWidth = 1;
    ctx.strokeStyle = theme.grid;
    ctx.beginPath();
    for (let v = Math.ceil(-U / step) * step; v <= U + 1e-9; v += step) {
      ctx.moveTo(Math.round(X(v)) + 0.5, MARGIN.t);
      ctx.lineTo(Math.round(X(v)) + 0.5, MARGIN.t + ph);
    }
    for (let v = step; v <= U + 1e-9; v += step) {
      ctx.moveTo(MARGIN.l, Math.round(Y(v)) + 0.5);
      ctx.lineTo(MARGIN.l + pw, Math.round(Y(v)) + 0.5);
    }
    ctx.stroke();
    // u_par = 0 axis
    ctx.strokeStyle = theme.axisFaint;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(Math.round(X(0)) + 0.5, MARGIN.t);
    ctx.lineTo(Math.round(X(0)) + 0.5, MARGIN.t + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    // ---- resonance curves, highest harmonic first so s = 1 ends on top
    const plain = hexToRgb(theme.curve);
    const pos = hexToRgb(theme.pos);
    const neg = hexToRgb(theme.neg);
    const muted = hexToRgb(theme.muted);
    const layer = document.createElement("canvas");
    layer.width = canvas.width;
    layer.height = canvas.height;
    const lctx = layer.getContext("2d");
    for (let m = modes.length - 1; m >= 0; m--) {
      const { s, segs } = modes[m];
      if (segs.length === 0) continue;
      const lw = modeWidth(s);
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, cw, ch);
      lctx.lineCap = "round";
      lctx.lineJoin = "round";

      // halo for contrast against the distribution
      const halo = new Path2D();
      for (let k = 0; k < segs.length; k += 4) {
        halo.moveTo(X(segs[k]), Y(segs[k + 1]));
        halo.lineTo(X(segs[k + 2]), Y(segs[k + 3]));
      }
      lctx.strokeStyle = theme.halo;
      lctx.lineWidth = lw + 3;
      lctx.stroke(halo);

      if (!drive) {
        lctx.strokeStyle = rgb(plain);
        lctx.lineWidth = lw;
        lctx.stroke(halo);
      } else {
        // bucket segments by sign and |D f| level -> one opaque stroke per bucket
        const d = drive.vals[m];
        const buckets = Array.from({ length: 2 * LEVELS }, () => null);
        for (let k = 0; k < d.length; k++) {
          const strength = Math.sqrt(Math.abs(d[k]) / drive.max);
          const lvl = Math.min(LEVELS - 1, Math.floor(strength * LEVELS));
          const b = (d[k] > 0 ? LEVELS : 0) + lvl;
          const p = (buckets[b] ||= new Path2D());
          p.moveTo(X(segs[4 * k]), Y(segs[4 * k + 1]));
          p.lineTo(X(segs[4 * k + 2]), Y(segs[4 * k + 3]));
        }
        lctx.lineWidth = lw;
        buckets.forEach((p, b) => {
          if (!p) return;
          const lvl = b % LEVELS;
          const t = 0.18 + 0.82 * ((lvl + 0.5) / LEVELS);
          lctx.strokeStyle = rgb(mix(muted, b >= LEVELS ? pos : neg, t));
          lctx.stroke(p);
        });
      }

      ctx.save();
      ctx.globalAlpha = modeOpacity(s);
      ctx.beginPath();
      ctx.rect(MARGIN.l, MARGIN.t, pw, ph);
      ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
    }

    // ---- frame + ticks
    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(MARGIN.l, MARGIN.t, pw, ph);
    ctx.fillStyle = theme.text;
    ctx.font = `500 15px ${theme.mono}`;
    const decimals = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let v = Math.ceil(-U / step) * step; v <= U + 1e-9; v += step) {
      const x = X(v);
      ctx.beginPath();
      ctx.moveTo(x, MARGIN.t + ph);
      ctx.lineTo(x, MARGIN.t + ph + 6);
      ctx.stroke();
      ctx.fillText((Math.abs(v) < 1e-12 ? 0 : v).toFixed(decimals), x, MARGIN.t + ph + 10);
    }
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = 0; v <= U + 1e-9; v += step) {
      const y = Y(v);
      ctx.beginPath();
      ctx.moveTo(MARGIN.l - 6, y);
      ctx.lineTo(MARGIN.l, y);
      ctx.stroke();
      ctx.fillText(v.toFixed(decimals), MARGIN.l - 10, y);
    }

    ctx.globalAlpha = 1;
  }, [cw, ch, pw, ph, U, heat, modes, drive, theme]);

  // harmonic labels (KaTeX overlays) at the highest visible point of each curve
  const labels = modes
    .filter((m) => m.segs.length > 0)
    .map(({ s, segs }) => {
      let best = 1;
      for (let k = 1; k < segs.length; k += 2) if (segs[k] > segs[best]) best = k;
      const x = MARGIN.l + ((segs[best - 1] + U) / (2 * U)) * pw;
      const y = MARGIN.t + (1 - segs[best] / U) * ph;
      return {
        s,
        left: Math.min(Math.max(x, MARGIN.l + 34), MARGIN.l + pw - 34),
        top: Math.max(y - 8, MARGIN.t + 30),
      };
    });

  return (
    <div className="plot-wrap" ref={wrapRef}>
      <div className="plot-stack">
        <div className="plot-canvas" style={{ width: cw, height: ch }}>
          <canvas ref={canvasRef} />
          <div className="axis-label x" style={{ left: MARGIN.l + pw / 2, top: MARGIN.t + ph + 40 }}>
            <Tex>{String.raw`u_\parallel`}</Tex>
          </div>
          <div className="axis-label y" style={{ left: MARGIN.l - 74, top: MARGIN.t + ph / 2 }}>
            <Tex>{String.raw`u_\perp`}</Tex>
          </div>
          {labels.map(({ s, left, top }) => (
            <div
              key={s}
              className="mode-label"
              style={{ left, top, opacity: Math.max(0.55, modeOpacity(s)), "--halo": theme.halo, color: theme.text }}
            >
              <Tex>{`s = ${s}`}</Tex>
            </div>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
