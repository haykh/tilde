// Cold magnetized electron plasma, Appleton–Hartree dispersion relation.
// Units: omega in omega_c, k in omega_c / c.
//
//   n^2 = 1 - 2X(1-X) / ( 2(1-X) - Y^2 sin^2(th) ± sqrt( Y^4 sin^4(th) + 4(1-X)^2 Y^2 cos^2(th) ) )
//   X = omega_p^2 / omega^2,  Y = omega_c / omega,   (+ : O family,  - : X family)

/** Cutoffs (n = 0), independent of theta. wp in units of omega_c. */
export function cutoffs(wp) {
  const s = Math.sqrt(1 + 4 * wp * wp);
  return { wL: 0.5 * (s - 1), wp, wR: 0.5 * (s + 1) };
}

/** Upper-hybrid frequency (perpendicular resonance). */
export const upperHybrid = (wp) => Math.sqrt(1 + wp * wp);

const N_SAMPLES = 24000;

/**
 * Trace both families on a fine omega grid. Each family is continuous wherever 0 < n^2 < inf,
 * so a curve only breaks where n^2 changes sign or diverges (cutoffs, resonances).
 * Returns [{ family: "O" | "X", pts: [[k, w], ...] }].
 */
export function branches(thetaDeg, wp, wMax, kMax) {
  const th = (Math.max(thetaDeg, 0.05) * Math.PI) / 180; // exactly 0 is degenerate at omega = omega_p
  const st2 = Math.sin(th) ** 2;
  const ct2 = Math.cos(th) ** 2;
  const dw = wMax / N_SAMPLES;
  const out = [];

  for (const sgn of [+1, -1]) {
    const family = sgn > 0 ? "O" : "X";
    let cur = null;
    let prev = null; // last sample [k, w], even if it was outside the view
    const flush = () => {
      if (cur && cur.length > 3) out.push({ family, pts: cur });
      cur = null;
    };

    for (let i = 1; i <= N_SAMPLES; i++) {
      const w = i * dw;
      const X = (wp * wp) / (w * w);
      const Y = 1 / w;
      const root = Math.sqrt(Y ** 4 * st2 * st2 + 4 * (1 - X) ** 2 * Y * Y * ct2);
      const n2 = 1 - (2 * X * (1 - X)) / (2 * (1 - X) - Y * Y * st2 + sgn * root);
      if (!(n2 > 0) || !Number.isFinite(n2)) {
        flush();
        prev = null;
        continue;
      }
      const k = Math.sqrt(n2) * w;
      const outside = k > 1.3 * kMax;
      if (outside) {
        if (cur) cur.push([k, w]); // let the line reach the edge, then stop
        flush();
      } else {
        if (!cur) cur = prev && prev[0] > 1.3 * kMax ? [prev] : []; // re-entering from outside
        cur.push([k, w]);
      }
      prev = [k, w];
    }
    flush();
  }
  return out;
}

/**
 * Name of the mode at frequency w on a curve of the given family (as in ecme.ipynb).
 * Perpendicular / oblique: O family = whistler below omega_p, O above; X family = Z below omega_R, X above.
 * Parallel: the families trade the R and L pieces at omega_p.
 */
export function modeName(family, w, thetaDeg, wp, wR) {
  if (thetaDeg <= 0.5) {
    if (family === "O") return w < wp ? "whistler" : "L";
    return w < wp ? "L" : w < wR ? "whistler" : "R";
  }
  if (family === "O") return w < wp ? "whistler" : "O";
  return w < wR ? "Z" : "X";
}
