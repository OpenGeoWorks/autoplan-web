<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <div class="modal-shade absolute inset-0" @click="$emit('close')"></div>

    <div
      class="modal relative flex max-h-[90dvh] w-full max-w-[95vw] flex-col overflow-hidden"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-600"
      >
        <div>
          <h2 class="step-title">
            Differential Leveling Results
          </h2>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Reduced levels by the
            {{
              method === "rise-and-fall"
                ? "rise and fall"
                : "height of instrument"
            }}
            method
          </p>
        </div>
        <button
          @click="$emit('close')"
          class="icon-btn"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>
      </div>

      <!-- Content -->
      <div class="min-h-0 flex-1 overflow-auto p-6">
        <!-- Summary -->
        <div
          v-if="summary"
          class="mb-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          <div class="panel p-5">
            <h4 class="font-semibold text-gray-900 dark:text-white mb-2">
              Totals
            </h4>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Total BS (ΣBS):</span>
                <span class="font-plan tabular-nums text-gray-900 dark:text-gray-100">{{ summary.totalBS.toFixed(3) }} m</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Total FS (ΣFS):</span>
                <span class="font-plan tabular-nums text-gray-900 dark:text-gray-100">{{ summary.totalFS.toFixed(3) }} m</span>
              </div>
            </div>
          </div>

          <div class="panel p-5">
            <h4 class="font-semibold text-gray-900 dark:text-white mb-2">
              Arithmetic Check
            </h4>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">ΣBS − ΣFS:</span>
                <span class="font-plan tabular-nums text-gray-900 dark:text-gray-100">{{ summary.sightDiff.toFixed(3) }} m</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Last RL − First RL:</span>
                <span class="font-plan tabular-nums text-gray-900 dark:text-gray-100">{{ summary.rlDiff.toFixed(3) }} m</span>
              </div>
            </div>
          </div>

          <div class="panel p-5">
            <h4 class="font-semibold text-gray-900 dark:text-white mb-2">
              Closure Check
            </h4>
            <div class="space-y-1 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Misclosure:</span>
                <span class="font-plan tabular-nums text-gray-900 dark:text-gray-100">{{ summary.misclosure.toFixed(3) }} m</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Number of networks:</span>
                <span class="font-plan tabular-nums text-gray-900 dark:text-gray-100">{{ summary.setups }}</span>
              </div>
            </div>
          </div>

          <div class="panel p-5">
            <h4 class="font-semibold text-gray-900 dark:text-white mb-2">
              Status
            </h4>
            <div class="text-sm">
              <span
                :class="summary.balanced ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                class="font-semibold"
              >
                {{ summary.balanced ? "✓ Arithmetic check passed" : "✗ Arithmetic check failed" }}
              </span>
              <p class="text-gray-600 dark:text-gray-400 mt-1">
                ΣBS − ΣFS should equal Last RL − First RL.
              </p>
            </div>
          </div>
        </div>

        <!-- Results Table -->
        <div class="panel overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th class="font-medium">Station</th>
                <th class="text-right font-medium">Back Sight (m)</th>
                <th class="text-right font-medium">Inter. Sight (m)</th>
                <th class="text-right font-medium">Fore Sight (m)</th>
                <th v-if="method === 'height-of-instrument'" class="text-right font-medium">Height of Inst. (m)</th>
                <th v-else class="text-right font-medium">Rise (m)</th>
                <th v-if="method === 'rise-and-fall'" class="text-right font-medium">Fall (m)</th>
                <th v-if="misclosureCorrection" class="text-right font-medium">Uncorrected RL (m)</th>
                <th v-if="misclosureCorrection" class="text-right font-medium">Correction (m)</th>
                <th class="text-right font-medium">Reduced Level (m)</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(s, index) in stations"
                :key="index">
                <td class="font-medium">{{ s.stn }}</td>
                <td class="text-right">{{ fmt(s.back_sight) }}</td>
                <td class="text-right">{{ fmt(s.intermediate_sight) }}</td>
                <td class="text-right">{{ fmt(s.fore_sight) }}</td>
                <td v-if="method === 'height-of-instrument'" class="text-right">{{ fmt(s.height_of_instrument) }}</td>
                <td v-else class="text-right">{{ fmt(s.rise) }}</td>
                <td v-if="method === 'rise-and-fall'" class="text-right">{{ fmt(s.fall) }}</td>
                <td v-if="misclosureCorrection" class="text-right">{{ uncorrectedRL(s, index) }}</td>
                <td v-if="misclosureCorrection" class="text-right">{{ fmt(s.correction) }}</td>
                <td
                  class="text-right font-semibold"
                  :class="misclosureCorrected ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'"
                >{{ fmt(s.reduced_level) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Footer -->
      <div
        class="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 dark:border-slate-600"
      >
        <button
          @click="exportToCSV"
          class="btn btn-quiet"
        >
          Export CSV
        </button>
        <button
          v-if="canSave"
          @click="$emit('save')"
          class="btn btn-soft"
        >
          Save Leveling Data
        </button>
        <button
          @click="$emit('close')"
          class="btn btn-quiet"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";

interface Station {
  stn: string;
  back_sight?: number;
  intermediate_sight?: number;
  fore_sight?: number;
  height_of_instrument?: number;
  rise?: number;
  fall?: number;
  correction?: number;
  uncorrected_reduced_level?: number;
  reduced_level?: number;
}

interface Results {
  stations: Station[];
  misclosure?: number;
  number_of_networks?: number;
}

const props = defineProps<{
  show: boolean;
  results: Results | null;
  method: "height-of-instrument" | "rise-and-fall";
  misclosureCorrection: boolean;
  canSave?: boolean;
}>();

defineEmits<{ close: []; save: [] }>();

const fmt = (v: number | undefined | null): string => {
  if (v === undefined || v === null || isNaN(v)) return "";
  const formatted = v.toFixed(3);
  return formatted === "0.000" || formatted === "-0.000" ? "" : formatted;
};

const stations = computed(() => props.results?.stations ?? []);

// The first station starts from the known reduced level, so its uncorrected
// level is that same value — leave the cell blank rather than repeating it.
const uncorrectedRL = (s: Station, index: number): string =>
  index === 0 ? "" : fmt(s.uncorrected_reduced_level);

// The misclosure is only "corrected" when a non-zero correction was distributed
// across the stations, shifting the reduced levels away from their raw values.
const misclosureCorrected = computed(() =>
  stations.value.some(
    (s) => typeof s.correction === "number" && Math.abs(s.correction) > 0
  )
);

const summary = computed(() => {
  const list = stations.value;
  if (!list.length) return null;

  const round3 = (n: number) => Math.round(n * 1000) / 1000;
  const totalBS = list.reduce(
    (sum, s) => sum + (typeof s.back_sight === "number" ? s.back_sight : 0),
    0
  );
  const totalFS = list.reduce(
    (sum, s) => sum + (typeof s.fore_sight === "number" ? s.fore_sight : 0),
    0
  );
  // The arithmetic check (ΣBS − ΣFS = Last RL − First RL) holds for the raw
  // reduction, so it runs on the uncorrected levels — applying the misclosure
  // correction shifts the final RLs and would break the check.
  const rawRL = (s: Station | undefined) =>
    s?.uncorrected_reduced_level ?? s?.reduced_level ?? 0;
  const firstRL = rawRL(list[0]);
  const lastRL = rawRL(list[list.length - 1]);
  const sightDiff = round3(totalBS - totalFS);
  const rlDiff = round3(lastRL - firstRL);

  return {
    totalBS: round3(totalBS),
    totalFS: round3(totalFS),
    sightDiff,
    rlDiff,
    balanced: Math.abs(sightDiff - rlDiff) < 0.0005,
    misclosure: props.results?.misclosure ?? 0,
    setups: props.results?.number_of_networks ?? 0,
  };
});

const exportToCSV = () => {
  const list = stations.value;
  if (!list.length) return;

  const headers = ["Station", "Back Sight(m)", "Intermediate Sight(m)", "Fore Sight(m)"];
  if (props.method === "height-of-instrument") {
    headers.push("Height of Instrument(m)");
  } else {
    headers.push("Rise(m)", "Fall(m)");
  }
  if (props.misclosureCorrection) {
    headers.push("Uncorrected Reduced Level(m)", "Correction(m)");
  }
  headers.push("Reduced Level(m)");

  const rows = list.map((s, index) => {
    const cols = [s.stn, fmt(s.back_sight), fmt(s.intermediate_sight), fmt(s.fore_sight)];
    if (props.method === "height-of-instrument") {
      cols.push(fmt(s.height_of_instrument));
    } else {
      cols.push(fmt(s.rise), fmt(s.fall));
    }
    if (props.misclosureCorrection) {
      cols.push(uncorrectedRL(s, index), fmt(s.correction));
    }
    cols.push(fmt(s.reduced_level));
    return cols.join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `differential_leveling_results_${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
</script>
