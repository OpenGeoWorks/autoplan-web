<template>
  <svg viewBox="0 0 480 320" class="block h-auto w-full" role="img" :aria-label="label">
    <template v-if="type === 'cadastral'">
      <path class="line" :d="cadastral.inner" />
      <path class="verge" :d="cadastral.outer" />
      <circle
        v-for="(b, i) in cadastral.beacons"
        :key="i"
        class="beacon"
        :cx="b[0]"
        :cy="b[1]"
        r="3.5"
      />
    </template>

    <template v-else-if="type === 'topographic'">
      <path class="contour" :d="d.topo.minor" />
      <path class="contour major" :d="d.topo.major" />
      <path class="verge" :d="d.topo.boundary" />
      <circle
        v-for="(b, i) in d.topo.beacons"
        :key="i"
        class="beacon"
        :cx="b[0]"
        :cy="b[1]"
        r="3.5"
      />
      <g v-for="(s, i) in d.topo.spots" :key="`s${i}`" class="spot" :class="{ 'is-lit': i === lit }">
        <circle :cx="s[0]" :cy="s[1]" r="1.4" />
        <text :x="s[0]! + 4" :y="s[1]! + 3">{{ s[2]!.toFixed(1) }}</text>
      </g>
    </template>

    <template v-else-if="type === 'layout'">
      <path
        v-for="(path, use) in d.layout.uses"
        :key="use"
        class="plot"
        :class="use"
        :d="path"
      />
      <path class="verge" :d="d.layout.boundary" />
    </template>

    <template v-else>
      <g v-for="s in d.route.stations" :key="s.ch" class="station" text-anchor="middle">
        <path :d="`M${s.x} ${s.y}V${BASE}`" />
        <text :x="s.x" :y="BASE + 17">{{ s.rl.toFixed(2) }}</text>
        <text :x="s.x" :y="BASE + 39">{{ s.ch }}</text>
      </g>
      <path
        class="line"
        :d="`M20 ${BASE}H474M20 ${BASE + 24}H474M20 ${BASE + 46}H474`"
      />
      <path class="verge" :d="d.route.ground" />
    </template>
  </svg>
</template>

<script lang="ts" setup>
import { sampleDrawings as d } from "~/utils/sampleDrawings";

defineProps<{
  type: "cadastral" | "topographic" | "layout" | "route";
  label: string;
  /** Spot height to pick out on the topographic plan. */
  lit?: number | null;
}>();

/** Datum line of the longitudinal section. */
const BASE = 234;

type Point = [number, number];
const at = (e: number, n: number): Point => [
  +(240 + (e - 538484.5) * 2.65).toFixed(1),
  +(160 - (n - 729359.1) * 2.65).toFixed(1),
];
const line = (pts: Point[]) => `M${pts.map((p) => p.join(" ")).join("L")}`;

const ring: Point[] = [
  at(538420, 729310),
  at(538462.315, 729316.842),
  at(538508.774, 729321.235),
  at(538551.442, 729328.671),
  at(538548.917, 729372.448),
  at(538544.653, 729408.224),
  at(538504.291, 729405.512),
  at(538461.774, 729401.883),
  at(538417.639, 729398.146),
  at(538419.155, 729368.417),
  at(538420.512, 729339.633),
];
const west = at(538464.108, 729359.377);
const east = at(538506.517, 729363.361);
const cadastral = {
  outer: `${line(ring)}Z`,
  inner: line([ring[1]!, west, ring[7]!]) + line([ring[2]!, east, ring[6]!]),
  beacons: [...ring, west, east],
};
</script>

<style scoped>
path {
  fill: none;
  stroke-linejoin: round;
}
.line {
  stroke: var(--ink);
  stroke-width: 1.3;
}
.verge {
  stroke: var(--verge);
  stroke-width: 2.4;
}
.beacon {
  fill: var(--sheet);
  stroke: var(--ink);
  stroke-width: 1.4;
}
.contour {
  stroke: #a9754a;
  stroke-width: 0.7;
}
.contour.major {
  stroke-width: 1.7;
}
text {
  font-family: var(--font-plan);
  font-size: 11.5px;
  fill: var(--ink-soft);
}
.spot circle {
  fill: var(--ink);
}
.spot text {
  font-size: 10px;
  fill: var(--ink);
  paint-order: stroke;
  stroke: var(--sheet);
  stroke-width: 3px;
}
.spot circle,
.spot text {
  transition: fill 0.15s ease;
}
.spot circle {
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 0.25s var(--ease-out), fill 0.15s ease;
}
.spot.is-lit circle {
  fill: var(--color-blue-600);
  transform: scale(3.6);
}
.spot.is-lit text {
  font-size: 15px;
  font-weight: 600;
  fill: var(--color-blue-600);
  transform: translate(3px, 1px);
}
.plot {
  stroke: var(--ink);
  stroke-width: 0.7;
}
.commercial {
  fill: color-mix(in srgb, var(--color-blue-500) 32%, transparent);
}
.open_space {
  fill: color-mix(in srgb, var(--color-green-500) 38%, transparent);
}
.school {
  fill: color-mix(in srgb, #c99a3a 45%, transparent);
}
.station path {
  stroke: var(--color-gray-400);
  stroke-width: 0.8;
}
</style>
