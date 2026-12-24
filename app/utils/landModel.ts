/**
 * The layered model of the land on the home page, drawn on a plain 2D canvas.
 *
 * The scene is only flat cards stacked in height order, seen from above, so
 * drawing them from the bottom up gives the right picture without WebGL, a 3D
 * library or a shadow pass. It stays quick on machines without a strong GPU.
 */
export interface Relief {
  origin: number[];
  base: number;
  boundary: number[][];
  layers: { level: number; shapes: number[][][] }[];
  lines: (number | number[])[][];
  spots: number[][];
}

export interface LandModelOptions {
  /** 1 is the full relief, 0 is flat on the sheet. */
  rise: number;
  /** 0 looks across the land, 1 looks straight down at the plan. */
  above: number;
  /** Small turn from the pointer, -1 to 1. */
  turn: number;
}

type V3 = [number, number, number];

/** Metres of ground covered by the sheet, and the height of one card. */
const SHEET = { w: 344, h: 240 };
const STEP = 3.6;
/** The site sits left of centre, leaving room for the title block. */
const SITE_X = -44;
const INK = "#141c22";
const RED = "#c5352c";
const HALF_FOV = Math.tan((12 * Math.PI) / 180);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

// Light: a warm sun from the upper left and a cool sky.
const SUN: V3 = [-0.719, 0.619, 0.318];
const linear = (hex: string): V3 =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as V3;
const SUN_COLOUR = linear("#fff3e2").map((v) => (v * 3.1) / Math.PI) as V3;
const SKY = linear("#cfe2f7").map((v) => (v * 1.55) / Math.PI) as V3;
const GROUND = linear("#6d86a3").map((v) => (v * 1.55) / Math.PI) as V3;

/** The colour of a flat face, given the direction it points. */
function shade(base: V3, n: V3) {
  const sun = Math.max(0, n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]);
  const up = n[1] * 0.5 + 0.5;
  const rgb = base.map((v, i) => {
    const light = SUN_COLOUR[i]! * sun + lerp(GROUND[i]!, SKY[i]!, up);
    return Math.round(255 * Math.min(1, v * light) ** (1 / 2.2));
  });
  return `rgb(${rgb.join(",")})`;
}

export function createLandModel(canvas: HTMLCanvasElement, data: Relief) {
  const c = canvas.getContext("2d")!;

  // Everything is held as flat x, z pairs. North is up the sheet, so z = -n.
  const ground = (pts: number[]) => {
    const out = new Float32Array(pts.length);
    for (let i = 0; i < pts.length; i += 2) {
      out[i] = pts[i]! + SITE_X;
      out[i + 1] = -pts[i + 1]!;
    }
    return out;
  };
  const low = linear("#8fb0cf");
  const card = linear("#c98f62");
  const slabs = data.layers.map((layer, i) => {
    const t = Math.min(1, (i / (data.layers.length - 1)) * 1.35);
    const rings: Float32Array[] = [];
    /** Wall pieces: x1, z1, x2, z2, and the way they face. */
    const walls: { at: number[]; nx: number; nz: number; fill: string }[] = [];
    for (const shape of layer.shapes) {
      shape.forEach((raw, r) => {
        const ring = ground(raw);
        rings.push(ring);
        const n = ring.length;
        let area = 0;
        for (let j = 0; j < n; j += 2)
          area += ring[j]! * ring[(j + 3) % n]! - ring[(j + 2) % n]! * ring[j + 1]!;
        // Outer rings face outwards, holes face inwards.
        const way = area > 0 === (r === 0) ? 1 : -1;
        for (let j = 0; j < n; j += 2) {
          const [x1, z1, x2, z2] = [ring[j]!, ring[j + 1]!, ring[(j + 2) % n]!, ring[(j + 3) % n]!];
          const l = Math.hypot(x2 - x1, z2 - z1);
          if (!l) continue;
          const nx = (way * (z2 - z1)) / l;
          const nz = (-way * (x2 - x1)) / l;
          walls.push({ at: [x1, z1, x2, z2], nx, nz, fill: shade(card, [nx, 0, nz]) });
        }
      });
    }
    return {
      rings,
      walls,
      top: shade(low.map((v) => lerp(v, 1, t)) as V3, [0, 1, 0]),
    };
  });
  const contours = (data.lines as [number, number[]][]).map(([level, pts]) => ({
    width: level % 2.5 === 0 ? 0.75 : 0.28,
    pts: ground(pts),
  }));
  const boundary = ground(data.boundary.flat());
  const [oe, on] = data.origin as [number, number];

  // Camera. `put` turns a point in the scene into canvas pixels.
  const size = { w: 1, h: 1, scale: 1 };
  /** Canvas pixels per CSS pixel, at most. */
  let sharpest = 2;
  const eye: V3 = [0, 0, 0];
  const right: V3 = [1, 0, 0];
  const up: V3 = [0, 1, 0];
  const ahead: V3 = [0, 0, -1];
  let focal = 1;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let near = 1;
  function put(x: number, y: number, z: number) {
    const [a, b, d] = [x - eye[0], y - eye[1], z - eye[2]];
    near = focal / (a * ahead[0] + b * ahead[1] + d * ahead[2]);
    sx = cx + (a * right[0] + b * right[1] + d * right[2]) * near;
    sy = cy - (a * up[0] + b * up[1] + d * up[2]) * near;
  }
  function look({ above, turn }: LandModelOptions) {
    const wide = size.w / size.h > 1.05;
    const a = smooth(above);
    const tilt = lerp(0.56, Math.PI / 2 - 0.001, a);
    const spin = lerp(0.5 + turn * 0.12, 0, a);
    // Fit the sheet to the space it has: beside the words, or under them.
    const space = wide ? size.w * 0.6 : size.w * 0.94;
    const fit = ((SHEET.w * 1.04) / space) * size.h;
    const flat = Math.max(fit, wide ? SHEET.h * 1.22 : 0) / (2 * HALF_FOV);
    const distance = lerp(flat * (wide ? 0.92 : 0.98), flat, a);
    eye[0] = Math.sin(spin) * Math.cos(tilt) * distance;
    eye[1] = Math.sin(tilt) * distance;
    eye[2] = Math.cos(spin) * Math.cos(tilt) * distance;
    const drop = lerp(16, 0, a) - eye[1];
    const l = Math.hypot(eye[0], drop, eye[2]);
    ahead[0] = -eye[0] / l;
    ahead[1] = drop / l;
    ahead[2] = -eye[2] / l;
    right[0] = Math.cos(spin);
    right[2] = -Math.sin(spin);
    up[0] = right[1] * ahead[2] - right[2] * ahead[1];
    up[1] = right[2] * ahead[0] - right[0] * ahead[2];
    up[2] = right[0] * ahead[1] - right[1] * ahead[0];
    focal = (size.h * size.scale) / 2 / HALF_FOV;
    const dx = wide ? -size.w * lerp(0.215, 0.185, a) : 0;
    const dy = wide ? -size.h * 0.03 * (1 - a) : -size.h * 0.2;
    cx = (size.w / 2 - dx) * size.scale;
    cy = (size.h / 2 - dy) * size.scale;
  }

  /** Adds an outline to the current path, moved by dx, dz. */
  function trace(pts: ArrayLike<number>, y: number, close = true, dx = 0, dz = 0) {
    for (let i = 0; i < pts.length; i += 2) {
      put(pts[i]! + dx, y, pts[i + 1]! + dz);
      if (i) c.lineTo(sx, sy);
      else c.moveTo(sx, sy);
    }
    if (close) c.closePath();
  }
  const box = (x: number, z: number, w: number, h: number) => [x, z, x + w, z, x + w, z + h, x, z + h];

  /** Lettering lying on the sheet, sized in metres. */
  function text(s: string, x: number, z: number, height: number, weight = 400, align: CanvasTextAlign = "left") {
    put(x, 0, z);
    const [px, py] = [sx, sy];
    put(x + 1, 0, z);
    const [ax, ay] = [sx - px, sy - py];
    put(x, 0, z + 1);
    // Set at 20px and scaled, as browsers round very small type.
    const k = height / 20;
    c.setTransform(ax * k, ay * k, (sx - px) * k, (sy - py) * k, px, py);
    c.font = `${weight} 20px "Barlow Semi Condensed", Barlow, Arial, sans-serif`;
    c.textAlign = align;
    c.fillText(s, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  function drawSheet(covered: boolean) {
    const left = -SHEET.w / 2;
    const top = -SHEET.h / 2;
    const paper = box(left, top, SHEET.w, SHEET.h);
    // Its shadow on the table, then the edge of the board, then the paper.
    c.fillStyle = "rgba(4,22,44,0.2)";
    for (const d of [2, 5]) {
      c.beginPath();
      trace(paper, -1.4, true, d, -d * 0.45);
      c.fill();
    }
    c.fillStyle = "#b9c4cc";
    c.beginPath();
    trace(paper, -1.25);
    c.fill();
    c.fillStyle = "#fbfcfc";
    c.beginPath();
    trace(paper, 0);
    c.fill();

    put(0, 0, 0);
    const m = near;
    c.strokeStyle = INK;
    for (const [inset, width] of [[7, 0.9], [9.4, 0.3]] as const) {
      c.lineWidth = width * m;
      c.beginPath();
      trace(box(left + inset, top + inset, SHEET.w - inset * 2, SHEET.h - inset * 2), 0);
      c.stroke();
    }

    // Grid crosses every 50 m, on round coordinates.
    c.strokeStyle = "#8f9ba5";
    c.fillStyle = "#5f6c76";
    c.lineWidth = 0.3 * m;
    c.beginPath();
    for (let e = Math.ceil((oe - 100) / 50) * 50; e <= oe + 100; e += 50) {
      const x = e - oe + SITE_X;
      for (let n = Math.ceil((on - 100) / 50) * 50; n <= on + 100; n += 50) {
        trace([x - 2.5, on - n, x + 2.5, on - n], 0, false);
        trace([x, on - n - 2.5, x, on - n + 2.5], 0, false);
      }
    }
    c.stroke();
    for (let e = Math.ceil((oe - 100) / 50) * 50; e <= oe + 100; e += 50)
      text(`${e} mE`, e - oe + SITE_X, SHEET.h / 2 - 12.5, 3.6, 400, "center");

    c.strokeStyle = "#a9672f";
    for (const width of [0.28, 0.75]) {
      c.lineWidth = width * m;
      c.beginPath();
      for (const line of contours) if (line.width === width) trace(line.pts, 0, false);
      c.stroke();
    }
    // Hidden under the cards until the land is flat.
    if (!covered) {
      c.fillStyle = INK;
      for (const [e, n, h] of data.spots as [number, number, number][]) {
        put(e + SITE_X, 0, -n);
        c.beginPath();
        c.arc(sx, sy, 0.55 * m, 0, 7);
        c.fill();
        text(h.toFixed(1), e + SITE_X + 1.4, -n + 1.1, 3.1);
      }
    }
    c.strokeStyle = RED;
    c.lineWidth = 1.5 * m;
    c.beginPath();
    trace(boundary, 0);
    c.stroke();
    if (!covered) {
      c.lineWidth = 0.6 * m;
      c.strokeStyle = INK;
      c.fillStyle = "#fff";
      for (let i = 0; i < boundary.length; i += 2) {
        put(boundary[i]!, 0, boundary[i + 1]!);
        c.beginPath();
        c.arc(sx, sy, 1.7 * m, 0, 7);
        c.fill();
        c.stroke();
      }
    }

    // Title block
    const tx = left + SHEET.w - 84;
    c.fillStyle = INK;
    c.strokeStyle = INK;
    text("Topographic plan", tx, top + 34, 9, 600);
    text("Sample survey, UTM zone 31N", tx, top + 42, 4.8);
    c.beginPath();
    trace([tx + 32, top + 62, tx + 38, top + 92, tx + 32, top + 86, tx + 26, top + 92], 0);
    c.fill();
    const facts = [["Area", "4.1 ha"], ["Spot heights", "344"], ["Contours", "0.5 m"], ["Beacons", String(data.boundary.length)]];
    c.lineWidth = 0.25 * m;
    c.beginPath();
    facts.forEach((_, i) => trace([tx, top + 125.4 + i * 11, tx + 66, top + 125.4 + i * 11], 0, false));
    c.stroke();
    facts.forEach(([k, v], i) => {
      text(k!, tx, top + 122 + i * 11, 5);
      text(v!, tx + 66, top + 122 + i * 11, 5, 600, "right");
    });
    // Scale bar, 0 to 60 m
    c.lineWidth = 0.3 * m;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      trace(box(tx + i * 20, top + 190, 20, 2.6), 0);
      c.fillStyle = i % 2 ? "#fff" : INK;
      c.fill();
      c.stroke();
    }
    c.fillStyle = INK;
    ["0", "20", "40", "60 m"].forEach((s, i) => text(s, tx + i * 20, top + 199, 4.4, 400, "center"));
  }

  /** Shadow that the cards above one level throw on it, softened at the edge. */
  function drawShadow(from: number, rise: number) {
    const y = from * STEP * rise;
    c.fillStyle = "rgba(14,48,84,0.2)";
    for (const soft of [0.97, 1.03]) {
      c.beginPath();
      for (let i = from; i < slabs.length; i++) {
        const h = (i + 1 - from) * STEP * rise * soft;
        for (const ring of slabs[i]!.rings)
          trace(ring, y, true, (-SUN[0] / SUN[1]) * h, (-SUN[2] / SUN[1]) * h);
      }
      c.fill();
    }
  }

  function drawLand(rise: number) {
    c.lineJoin = "round";
    slabs.forEach((slab, i) => {
      const [y0, y1] = [i * STEP * rise, (i + 1) * STEP * rise];
      const seen = slab.walls
        .filter(({ at, nx, nz }) => nx * (eye[0] - at[0]!) + nz * (eye[2] - at[1]!) > 0)
        .map((wall) => {
          const [x1, z1, x2, z2] = wall.at as [number, number, number, number];
          return { wall, depth: (x1 + x2) * ahead[0] + (z1 + z2) * ahead[2] };
        })
        .sort((a, b) => b.depth - a.depth);
      for (const { wall } of seen) {
        const [x1, z1, x2, z2] = wall.at as [number, number, number, number];
        c.beginPath();
        put(x1, y0, z1);
        c.moveTo(sx, sy);
        put(x2, y0, z2);
        c.lineTo(sx, sy);
        put(x2, y1, z2);
        c.lineTo(sx, sy);
        put(x1, y1, z1);
        c.lineTo(sx, sy);
        c.closePath();
        // A hairline in the same colour closes the seam between pieces.
        c.fillStyle = c.strokeStyle = wall.fill;
        c.lineWidth = 0.7;
        c.fill();
        c.stroke();
      }

      c.beginPath();
      for (const ring of slab.rings) trace(ring, y1);
      c.fillStyle = slab.top;
      c.fill("evenodd");
      if (i < slabs.length - 1) {
        c.save();
        c.clip("evenodd");
        drawShadow(i + 1, rise);
        c.restore();
      }
      c.beginPath();
      for (const ring of slab.rings) trace(ring, y1);
      c.strokeStyle = "rgba(124,74,34,0.75)";
      c.lineWidth = size.scale;
      c.stroke();
    });
  }

  function drawPinShadows(rise: number) {
    const h = 46 * rise;
    c.strokeStyle = c.fillStyle = "rgba(14,48,84,0.36)";
    for (let i = 0; i < boundary.length; i += 2) {
      const [x, z] = [boundary[i]!, boundary[i + 1]!];
      const [tx, tz] = [x - (SUN[0] / SUN[1]) * h, z - (SUN[2] / SUN[1]) * h];
      c.beginPath();
      trace([x, z, tx, tz], 0, false);
      c.lineWidth = 1.2 * near;
      c.stroke();
      c.beginPath();
      c.arc(sx, sy, 2.4 * near, 0, 7);
      c.fill();
    }
  }

  /** Beacons stand on the sheet and stay put when the land goes flat. */
  function drawPins(rise: number, behind: boolean) {
    const h = 46 * rise;
    for (let i = 0; i < boundary.length; i += 2) {
      const [x, z] = [boundary[i]!, boundary[i + 1]!];
      // Pins past the middle of the site stand behind the land.
      const far = (x - SITE_X) * ahead[0] + z * ahead[2] > 0;
      if (far !== behind) continue;
      put(x, 0, z);
      const [px, py] = [sx, sy];
      put(x, h, z);
      c.strokeStyle = "#b83a31";
      c.lineWidth = 1.5 * near;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(sx, sy);
      c.stroke();
      const r = 2.5 * near;
      const ball = c.createRadialGradient(sx - r * 0.4, sy - r * 0.45, r * 0.1, sx, sy, r);
      ball.addColorStop(0, "#f4685b");
      ball.addColorStop(1, "#a92c24");
      c.fillStyle = ball;
      c.beginPath();
      c.arc(sx, sy, r, 0, 7);
      c.fill();
    }
  }

  function render(options: LandModelOptions) {
    const { rise } = options;
    const raised = rise > 0.012;
    look(options);
    c.clearRect(0, 0, canvas.width, canvas.height);
    drawSheet(raised);
    if (!raised) return;
    c.save();
    c.beginPath();
    trace(box(-SHEET.w / 2, -SHEET.h / 2, SHEET.w, SHEET.h), 0);
    c.clip();
    drawShadow(0, rise);
    drawPinShadows(rise);
    c.restore();
    drawPins(rise, true);
    drawLand(rise);
    drawPins(rise, false);
  }

  function resize(w: number, h: number) {
    size.w = Math.max(1, w);
    size.h = Math.max(1, h);
    size.scale = Math.min(window.devicePixelRatio || 1, sharpest);
    canvas.width = Math.round(size.w * size.scale);
    canvas.height = Math.round(size.h * size.scale);
  }

  /** Fewer pixels, for a machine that cannot keep up. */
  function lighten() {
    if (size.scale <= 1) return;
    sharpest = 1;
    resize(size.w, size.h);
  }

  return { render, resize, lighten };
}
