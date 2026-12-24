<template>
  <div class="overflow-x-auto">
    <table class="w-full font-plan">
      <caption class="sr-only">
        Level book reduced by height of instrument
      </caption>
      <thead>
        <tr class="text-right text-sm text-gray-500 dark:text-gray-400">
          <th class="py-2.5 pl-5 text-left font-medium">Station</th>
          <th class="py-2.5 font-medium">Back</th>
          <th class="py-2.5 font-medium">Inter.</th>
          <th class="py-2.5 font-medium">Fore</th>
          <th class="hidden py-2.5 font-medium sm:table-cell">Height of inst.</th>
          <th class="py-2.5 pr-5 font-medium">Reduced level</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="r in rows"
          :key="r.station"
          class="border-t border-gray-100 text-right dark:border-slate-700"
        >
          <td class="py-1.5 pl-5 text-left">{{ r.station }}</td>
          <td>{{ f(r.bs) }}</td>
          <td>{{ f(r.is) }}</td>
          <td>{{ f(r.fs) }}</td>
          <td class="hidden sm:table-cell">{{ f(r.hi) }}</td>
          <td class="pr-5 font-medium text-gray-900 dark:text-white">{{ f(r.rl) }}</td>
        </tr>
      </tbody>
      <tfoot>
        <tr class="border-t-2 border-gray-300 text-right dark:border-slate-600">
          <td class="py-2.5 pl-5 text-left">Sum</td>
          <td>{{ f(sumBs) }}</td>
          <td />
          <td>{{ f(sumFs) }}</td>
          <td class="hidden sm:table-cell">Difference</td>
          <td class="pr-5 font-medium text-gray-900 dark:text-white">
            {{ f(sumBs - sumFs) }}
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
</template>

<script lang="ts" setup>
interface Reading {
  station: string;
  bs?: number;
  is?: number;
  fs?: number;
}

/** test-data/differential_leveling.csv, starting from a benchmark at 100.000. */
const BOOK: Reading[] = [
  { station: "BM1", bs: 1.5 },
  { station: "A", is: 0.65 },
  { station: "B", is: 1.6 },
  { station: "CP1", bs: 1.7, fs: 1.2 },
  { station: "C", is: 0.9 },
  { station: "D", is: 1.6 },
  { station: "CP2", bs: 1.5, fs: 2.3 },
  { station: "E", is: 0.6 },
  { station: "F", is: 1.8 },
  { station: "CP3", bs: 2.2, fs: 1.1 },
  { station: "G", is: 0.8 },
  { station: "H", is: 1.35 },
  { station: "CP4", bs: 2, fs: 2.45 },
  { station: "I", is: 0.85 },
  { station: "J", is: 1.35 },
  { station: "BM2", fs: 1.65 },
];

let instrument = 0;
const rows = BOOK.map((r, i) => {
  const rl = i === 0 ? 100 : instrument - (r.is ?? r.fs ?? 0);
  if (r.bs !== undefined) instrument = rl + r.bs;
  return { ...r, rl, hi: r.bs === undefined ? undefined : instrument };
});
const sumBs = BOOK.reduce((s, r) => s + (r.bs ?? 0), 0);
const sumFs = BOOK.reduce((s, r) => s + (r.fs ?? 0), 0);

const f = (v?: number) => (v === undefined ? "" : v.toFixed(3));
</script>
