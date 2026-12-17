// ECME resonance in momentum space, u = p / (m c).
//
//   resonance (harmonic s):  gamma - N u_par = s * (omega_c / omega) =: a_s
//   gamma = sqrt(1 + u_perp^2 + u_par^2)
//
//   driving operator:  D f = (gamma - N u_par) / u_perp * df/du_perp + N * df/du_par

export const gamma = (x, y) => Math.sqrt(1 + x * x + y * y);

// ---------------------------------------------------------------- distributions
// x = u_par, y = u_perp. All are even in y (|y| used), so central differences at y ~ 0 behave.

function lossConeMask(x, y, alpha, width) {
  const pitch = Math.atan2(Math.abs(y), x); // 0 along +u_par
  return 0.5 * (1 + Math.tanh((pitch - alpha) / width));
}

export const DIST_KINDS = [
  { id: "none", label: "None" },
  { id: "maxwellian", label: "Maxwellian" },
  { id: "losscone", label: "Loss cone" },
  { id: "horseshoe", label: "Horseshoe" },
];

export function makeDistribution(kind, { uth, lossConeDeg }) {
  const alpha = (lossConeDeg * Math.PI) / 180;
  const width = (10 * Math.PI) / 180;
  const s2 = 2 * uth * uth;
  const maxw = (x, y) => Math.exp(-(x * x + y * y) / s2);

  switch (kind) {
    case "maxwellian":
      return maxw;
    case "losscone":
      return (x, y) => maxw(x, y) * lossConeMask(x, y, alpha, width);
    case "horseshoe": {
      const ub = 1.8 * uth; // shell radius
      const dw = 0.2 * uth; // shell width
      const sc = 0.4 * uth; // cold core width
      return (x, y) => {
        const u = Math.hypot(x, y);
        const shell = Math.exp(-((u - ub) ** 2) / (2 * dw * dw)) * lossConeMask(x, y, alpha, width);
        return shell + 0.25 * Math.exp(-(u * u) / (2 * sc * sc));
      };
    }
    default:
      return null;
  }
}

/** D f = (gamma - N u_par)/u_perp df/du_perp + N df/du_par, by central differences. */
export function driveOperator(f, x, y, N, h) {
  const dfdy = (f(x, y + h) - f(x, y - h)) / (2 * h);
  const dfdx = (f(x + h, y) - f(x - h, y)) / (2 * h);
  return ((gamma(x, y) - N * x) / Math.max(y, 1e-9)) * dfdy + N * dfdx;
}

// ---------------------------------------------------------------- resonance curves

/** Does gamma - N u_par = a have any solution? (min of gamma - N u_par is sqrt(1 - N^2)) */
export const resonanceExists = (a, N) => a > Math.sqrt(Math.max(0, 1 - N * N)) - 1e-12;

/** Centre of the resonance ellipse in u_par (N < 1). */
export const ellipseCentre = (a, N) => (N < 1 ? (a * N) / (1 - N * N) : Infinity);

// marching-squares edge pairs for each of the 16 corner cases
// corners: 0 = (i,j), 1 = (i+1,j), 2 = (i+1,j+1), 3 = (i,j+1)
// edges:   0 = bottom (0-1), 1 = right (1-2), 2 = top (3-2), 3 = left (0-3)
const CASES = [
  [], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 2], [0, 1]], [[0, 2]], [[3, 2]],
  [[2, 3]], [[0, 2]], [[0, 3], [1, 2]], [[1, 2]], [[1, 3]], [[0, 1]], [[0, 3]], [],
];

/**
 * Zero contour of g = gamma - N u_par - a over u_par in [-U, U], u_perp in [0, U].
 * Returns a Float64Array of segments [x1, y1, x2, y2, ...] in momentum units.
 * Works for every N in [0, 1] (ellipse, or parabola at N = 1) and clips to the view for free.
 */
export function resonanceSegments(a, N, U, nx, ny) {
  const W = nx + 1;
  const g = new Float64Array(W * (ny + 1));
  const dx = (2 * U) / nx;
  const dy = U / ny;
  for (let j = 0; j <= ny; j++) {
    const y = j * dy;
    for (let i = 0; i <= nx; i++) {
      const x = -U + i * dx;
      g[j * W + i] = Math.sqrt(1 + x * x + y * y) - N * x - a;
    }
  }

  const out = [];
  const px = new Float64Array(4);
  const py = new Float64Array(4);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const v0 = g[j * W + i];
      const v1 = g[j * W + i + 1];
      const v2 = g[(j + 1) * W + i + 1];
      const v3 = g[(j + 1) * W + i];
      const idx = (v0 > 0) | ((v1 > 0) << 1) | ((v2 > 0) << 2) | ((v3 > 0) << 3);
      if (idx === 0 || idx === 15) continue;
      const x0 = -U + i * dx;
      const y0 = j * dy;
      // edge crossing points (only the needed ones are read)
      px[0] = x0 + (v0 / (v0 - v1)) * dx; py[0] = y0;
      px[1] = x0 + dx; py[1] = y0 + (v1 / (v1 - v2)) * dy;
      px[2] = x0 + (v3 / (v3 - v2)) * dx; py[2] = y0 + dy;
      px[3] = x0; py[3] = y0 + (v0 / (v0 - v3)) * dy;
      for (const [ea, eb] of CASES[idx]) out.push(px[ea], py[ea], px[eb], py[eb]);
    }
  }
  return Float64Array.from(out);
}

/** Pick "nice" tick spacing for a range. */
export function niceStep(range, target = 5) {
  const raw = range / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const r = raw / mag;
  return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag;
}
