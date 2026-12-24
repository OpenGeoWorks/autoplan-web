<template>
  <div class="grid gap-x-12 gap-y-14 lg:grid-cols-[1fr_1.35fr] lg:gap-x-16">
    <div class="flex flex-col">
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white">Bring any of these</h2>
      <p class="formats">CSV, TXT, XLSX, DXF, DWG</p>
      <div class="paper mt-7 grow" @pointerleave="lit = null">
        <table>
          <caption class="sr-only">Ten of the 344 points in a spot height file</caption>
          <thead>
            <tr>
              <th scope="col">Point</th>
              <th scope="col">Easting</th>
              <th scope="col">Northing</th>
              <th scope="col">Elevation</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in rows"
              :key="r.id"
              :class="{ 'is-lit': r.spot === lit }"
              @pointerenter="lit = r.spot"
              @click="lit = r.spot"
            >
              <th scope="row">{{ r.id }}</th>
              <td>{{ r.e }}</td>
              <td>{{ r.n }}</td>
              <td>{{ r.z }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="mt-5 max-w-sm text-lg leading-snug text-gray-600 dark:text-gray-400">
        Match up the columns after you choose a file. Old drawings work for
        cadastral plans.
      </p>
    </div>

    <div class="flex flex-col">
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white">Leave with these</h2>
      <p class="formats">PDF, DXF, DWG</p>
      <div class="paper mt-7 grid grow items-center p-3 md:p-6">
        <SitePlanFigure type="topographic" :lit="lit" label="The contour plan drawn from those points" />
      </div>
      <p class="mt-5 max-w-md text-lg leading-snug text-gray-600 dark:text-gray-400">
        Parcels, topography and layouts print at true scale. The CAD files hold
        your real coordinates.
      </p>
    </div>
  </div>
</template>

<script lang="ts" setup>
/** Rows from test-data/topo_spot_heights.csv. `spot` is the same point on the plan. */
const rows = [
  { id: "TP1", e: "611424.697", n: "735783.625", z: "48.869", spot: 0 },
  { id: "TP28", e: "611532.814", n: "735798.923", z: "49.114", spot: 1 },
  { id: "TP64", e: "611555.743", n: "735823.109", z: "48.824", spot: 3 },
  { id: "TP82", e: "611481.174", n: "735834.521", z: "46.599", spot: 4 },
  { id: "TP118", e: "611457.181", n: "735863.196", z: "50.686", spot: 6 },
  { id: "TP136", e: "611598.348", n: "735871.424", z: "44.846", spot: 7 },
  { id: "TP190", e: "611426.304", n: "735899.178", z: "52.401", spot: 10 },
  { id: "TP226", e: "611446.548", n: "735924.700", z: "54.599", spot: 12 },
  { id: "TP244", e: "611590.281", n: "735935.853", z: "47.440", spot: 13 },
  { id: "TP280", e: "611565.272", n: "735960.847", z: "47.855", spot: 15 },
];

const lit = ref<number | null>(6);
</script>

<style scoped>
.formats {
  margin-top: 0.25rem;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(2rem, 3.2vw, 2.75rem);
  line-height: 1.05;
  color: var(--color-plan);
}
.dark .formats {
  color: var(--color-blue-300);
}
/* Paper in both themes, like the sheets further up. */
.paper {
  --ink: #141c22;
  --ink-soft: #48545d;
  --sheet: #fff;
  --verge: #c5352c;
  background: #fff;
  color: var(--ink);
  border: 1px solid var(--ink);
}
table {
  width: 100%;
  height: 100%;
  border-collapse: collapse;
  font-family: var(--font-plan);
  font-size: clamp(0.9375rem, 1.2vw, 1.0625rem);
}
th,
td {
  padding: 0.45rem 0.75rem;
  text-align: right;
  font-weight: 400;
  border-left: 1px solid #dbe1e5;
}
th:first-child {
  text-align: left;
  border-left: 0;
}
tr + tr > *,
tbody tr:first-child > * {
  border-top: 1px solid #dbe1e5;
}
thead th {
  font-weight: 600;
  background: #f5f7f8;
}
tbody tr {
  transition: background-color 0.15s ease;
}
tbody tr.is-lit {
  background: var(--color-blue-100);
}
</style>
