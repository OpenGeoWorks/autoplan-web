import * as THREE from "three";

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

/** Metres of ground covered by the sheet, and vertical exaggeration. */
const SHEET = { w: 344, h: 240 };
const STEP = 3.6;
const INK = "#141c22";
const RED = "#c5352c";

/** Draws the survey sheet the model stands on. Units are metres of ground. */
function drawSheet(data: Relief): HTMLCanvasElement {
  const px = 7;
  const canvas = document.createElement("canvas");
  canvas.width = SHEET.w * px;
  canvas.height = SHEET.h * px;
  const c = canvas.getContext("2d")!;
  c.scale(px, px);
  c.fillStyle = "#fbfcfc";
  c.fillRect(0, 0, SHEET.w, SHEET.h);
  const text = (s: string, x: number, y: number, size: number, weight = 400, align: CanvasTextAlign = "left") => {
    c.font = `${weight} ${size}px "Barlow Semi Condensed", Barlow, Arial, sans-serif`;
    c.textAlign = align;
    c.fillText(s, x, y);
  };

  c.strokeStyle = INK;
  c.lineWidth = 0.9;
  c.strokeRect(7, 7, SHEET.w - 14, SHEET.h - 14);
  c.lineWidth = 0.3;
  c.strokeRect(9.4, 9.4, SHEET.w - 18.8, SHEET.h - 18.8);

  // Ground to sheet: the site sits left of centre, leaving room for the title.
  const X = (e: number) => SHEET.w / 2 + OFFSET.x + e;
  const Y = (n: number) => SHEET.h / 2 - n;
  const trace = (pts: number[], close = false) => {
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(X(pts[i]!), Y(pts[i + 1]!));
    if (close) c.closePath();
    c.stroke();
  };

  // Grid crosses every 50 m, on round coordinates.
  const [oe, on] = data.origin as [number, number];
  c.strokeStyle = "#8f9ba5";
  c.fillStyle = "#5f6c76";
  for (let e = Math.ceil((oe - 100) / 50) * 50; e <= oe + 100; e += 50) {
    text(`${e} mE`, X(e - oe), SHEET.h - 12.5, 3.6, 400, "center");
    for (let n = Math.ceil((on - 100) / 50) * 50; n <= on + 100; n += 50) {
      const [x, y] = [X(e - oe), Y(n - on)];
      c.beginPath();
      c.moveTo(x - 2.5, y);
      c.lineTo(x + 2.5, y);
      c.moveTo(x, y - 2.5);
      c.lineTo(x, y + 2.5);
      c.stroke();
    }
  }

  c.strokeStyle = "#a9672f";
  for (const [level, pts] of data.lines as [number, number[]][]) {
    c.lineWidth = level % 2.5 === 0 ? 0.75 : 0.28;
    trace(pts);
  }
  c.fillStyle = INK;
  for (const [e, n, h] of data.spots as [number, number, number][]) {
    c.beginPath();
    c.arc(X(e), Y(n), 0.55, 0, 7);
    c.fill();
    text(h.toFixed(1), X(e) + 1.4, Y(n) + 1.1, 3.1);
  }
  c.strokeStyle = RED;
  c.lineWidth = 1.5;
  trace(data.boundary.flat(), true);
  c.lineWidth = 0.6;
  c.strokeStyle = INK;
  for (const [e, n] of data.boundary as [number, number][]) {
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(X(e), Y(n), 1.7, 0, 7);
    c.fill();
    c.stroke();
  }

  // Title block
  const tx = SHEET.w - 84;
  c.fillStyle = INK;
  c.strokeStyle = INK;
  text("Topographic plan", tx, 34, 9, 600);
  text("Sample survey, UTM zone 31N", tx, 42, 4.8);
  c.beginPath();
  c.moveTo(tx + 32, 62);
  c.lineTo(tx + 38, 92);
  c.lineTo(tx + 32, 86);
  c.lineTo(tx + 26, 92);
  c.closePath();
  c.fill();
  const facts = [["Area", "4.1 ha"], ["Spot heights", "344"], ["Contours", "0.5 m"], ["Beacons", String(data.boundary.length)]];
  facts.forEach(([k, v], i) => {
    const y = 122 + i * 11;
    c.lineWidth = 0.25;
    c.beginPath();
    c.moveTo(tx, y + 3.4);
    c.lineTo(tx + 66, y + 3.4);
    c.stroke();
    text(k!, tx, y, 5);
    text(v!, tx + 66, y, 5, 600, "right");
  });
  // Scale bar, 0 to 60 m
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i % 2 ? "#fff" : INK;
    c.fillRect(tx + i * 20, 190, 20, 2.6);
    c.lineWidth = 0.3;
    c.strokeRect(tx + i * 20, 190, 20, 2.6);
    c.fillStyle = INK;
    text(String(i * 20), tx + i * 20, 199, 4.4, 400, "center");
  }
  text("60 m", tx + 60, 199, 4.4, 400, "center");
  return canvas;
}

const OFFSET = { x: -44 };

export function createLandModel(canvas: HTMLCanvasElement, data: Relief) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 50, 3000);
  const world = new THREE.Group();
  scene.add(world);

  const sun = new THREE.DirectionalLight("#fff3e2", 3.1);
  sun.position.set(-215, 185, 95);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -210, right: 210, top: 180, bottom: -180, near: 10, far: 620 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.5;
  sun.shadow.radius = 5;
  const sky = new THREE.HemisphereLight("#cfe2f7", "#6d86a3", 1.55);
  scene.add(sun, sky);

  const texture = new THREE.CanvasTexture(drawSheet(data));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(SHEET.w, 1.2, SHEET.h),
    [0, 1, 2, 3, 4, 5].map((i) =>
      i === 2
        ? new THREE.MeshLambertMaterial({ map: texture })
        : new THREE.MeshLambertMaterial({ color: "#dfe6ea" })
    )
  );
  sheet.position.y = -0.65;
  sheet.receiveShadow = true;
  world.add(sheet);

  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(1600, 1600),
    new THREE.ShadowMaterial({ color: "#04162c", opacity: 0.5 })
  );
  table.rotation.x = -Math.PI / 2;
  table.position.y = -1.4;
  table.receiveShadow = true;
  world.add(table);

  // One slab of card per metre of height, cut along its contour.
  const land = new THREE.Group();
  land.position.x = OFFSET.x;
  const low = new THREE.Color("#8fb0cf");
  const high = new THREE.Color("#ffffff");
  const edge = new THREE.LineBasicMaterial({ color: "#7c4a22", transparent: true });
  data.layers.forEach((layer, i) => {
    const t = i / (data.layers.length - 1);
    const face = new THREE.MeshLambertMaterial({ color: low.clone().lerp(high, Math.min(1, t * 1.35)) });
    const side = new THREE.MeshLambertMaterial({ color: "#c98f62" });
    for (const rings of layer.shapes) {
      const points = (r: number[]) => {
        const out: THREE.Vector2[] = [];
        for (let j = 0; j < r.length; j += 2) out.push(new THREE.Vector2(r[j]!, r[j + 1]!));
        return out;
      };
      const shape = new THREE.Shape(points(rings[0]!));
      shape.holes = rings.slice(1).map((r) => new THREE.Path(points(r)));
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: STEP, bevelEnabled: false });
      geometry.rotateX(-Math.PI / 2);
      const slab = new THREE.Mesh(geometry, [face, side]);
      slab.position.y = i * STEP;
      slab.castShadow = true;
      slab.receiveShadow = true;
      land.add(slab);
      for (const r of rings) {
        const pts = points(r).map((p) => new THREE.Vector3(p.x, (i + 1) * STEP + 0.12, -p.y));
        land.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), edge));
      }
    }
  });
  world.add(land);

  // Beacons stand on the sheet and stay put when the land goes flat.
  const post = new THREE.CylinderGeometry(0.75, 0.75, 1, 12);
  const head = new THREE.SphereGeometry(2.5, 20, 14);
  const red = new THREE.MeshLambertMaterial({ color: "#e0453a" });
  const pins = data.boundary.map(([e, n]) => {
    const pin = new THREE.Group();
    const stick = new THREE.Mesh(post, red);
    const ball = new THREE.Mesh(head, red);
    stick.castShadow = ball.castShadow = true;
    pin.add(stick, ball);
    pin.position.set(e! + OFFSET.x, 0, -n!);
    world.add(pin);
    return { pin, stick, ball };
  });

  const size = { w: 1, h: 1 };
  const smooth = (t: number) => t * t * (3 - 2 * t);

  function render({ rise, above, turn }: LandModelOptions) {
    const y = Math.max(rise, 0.0001);
    land.scale.y = y;
    land.visible = rise > 0.012;
    edge.opacity = 0.75;
    for (const p of pins) {
      const h = 46 * rise;
      p.pin.visible = rise > 0.012;
      p.stick.scale.y = Math.max(h, 0.01);
      p.stick.position.y = h / 2;
      p.ball.position.y = h;
    }

    const wide = size.w / size.h > 1.05;
    const a = smooth(above);
    const tilt = THREE.MathUtils.lerp(0.56, Math.PI / 2 - 0.001, a);
    const spin = THREE.MathUtils.lerp(0.5 + turn * 0.12, 0, a);
    // Fit the sheet to the space it has: beside the words, or under them.
    const space = wide ? size.w * 0.6 : size.w * 0.94;
    const fit = ((SHEET.w * 1.04) / space) * size.h;
    const flat = Math.max(fit, wide ? SHEET.h * 1.22 : 0) / (2 * Math.tan(THREE.MathUtils.degToRad(12)));
    const distance = THREE.MathUtils.lerp(flat * (wide ? 0.92 : 0.98), flat, a);
    camera.position.set(
      Math.sin(spin) * Math.cos(tilt) * distance,
      Math.sin(tilt) * distance,
      Math.cos(spin) * Math.cos(tilt) * distance
    );
    camera.up.set(0, 1, 0);
    if (a > 0.98) camera.up.set(0, 0, -1);
    camera.lookAt(0, THREE.MathUtils.lerp(16, 0, a), 0);
    const dx = wide ? -size.w * THREE.MathUtils.lerp(0.215, 0.185, a) : 0;
    const dy = wide ? -size.h * 0.03 * (1 - a) : -size.h * 0.2;
    camera.setViewOffset(size.w, size.h, dx, dy, size.w, size.h);
    renderer.render(scene, camera);
  }

  function resize(w: number, h: number) {
    size.w = Math.max(1, w);
    size.h = Math.max(1, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    camera.updateProjectionMatrix();
  }

  function dispose() {
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineLoop) o.geometry.dispose();
    });
    texture.dispose();
    renderer.dispose();
  }

  return { render, resize, dispose };
}
