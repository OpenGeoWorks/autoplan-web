<template>
  <UserHeader />
  <UnsavedChangesDialog :guard="unsaved" />

  <div class="min-h-screen bg-gray-50 dark:bg-slate-900 pt-24 pb-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Back -->
      <div class="mb-4">
        <button
          @click="navigateTo(`/project/${projectId}`)"
          class="back-link"
        >
          <RiArrowLeftLine class="w-4 h-4" />
          Back to Project
        </button>
      </div>

      <h1 class="app-title mb-2">
        Forward Computation
      </h1>
      <p class="hint mt-3 mb-7">
        Calculate coordinates from bearings and distances without creating a plan
      </p>

      <!-- Forward Computation Table -->
      <div
        class="mb-8"
      >
        <!-- File Upload Section -->
        <div
          class="import-bar mb-4"
        >
          <div class="flex items-center gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              class="w-5 h-5 text-gray-600 dark:text-gray-400"
            >
              <path
                d="M12 3a1 1 0 0 1 1 1v8.586l2.293-2.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4A1 1 0 0 1 8.707 10.293L11 12.586V4a1 1 0 0 1 1-1z"
              />
              <path
                d="M4 15a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2H6v3h12v-3h-1a1 1 0 1 1 0-2h2a1 1 0 0 1 1 1v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4z"
              />
            </svg>
            <div>
              <div class="text-sm font-medium text-gray-800 dark:text-gray-200">
                Import data (CSV or TXT or XLS/XLSX)
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">
                Columns: Distance, Degrees, Minutes, Seconds, Easting, Northing,
                Point ID
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                Supports comma, tab, or space separated files with optional
                headers
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <input
              ref="forwardFileInputRef"
              type="file"
              accept=".csv,.txt,.xls,.xlsx"
              @change="onForwardFile"
              class="hidden"
            />
            <button
              type="button"
              @click="triggerForwardFile"
              class="btn btn-sm btn-soft"
            >
              Upload File
            </button>
            <button
              type="button"
              class="btn btn-sm btn-quiet"
              @click="downloadForwardTemplate"
            >
              Download Template
            </button>
          </div>
        </div>

        <div class="panel overflow-x-auto">
          <!-- Actual Table -->
          <table class="data-table">
            <thead>
              <tr>
                <th
                  class="font-medium"
                >
                  Point ID
                </th>
                <th
                  class="font-medium"
                >
                  Distance(m)
                </th>
                <th
                  class="font-medium"
                >
                  Degrees
                </th>
                <th
                  class="font-medium"
                >
                  Minutes
                </th>
                <th
                  class="font-medium"
                >
                  Seconds
                </th>
                <th
                  class="font-medium"
                >
                  Departure
                </th>
                <th
                  class="font-medium"
                >
                  Latitude
                </th>
                <th
                  v-for="col in coordColumns"
                  :key="col.key"
                  class="font-medium"
                >
                  {{ col.label }}
                </th>
                <th
                  class="text-center font-medium"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(row, index) in forwardRows"
                :key="index">
                <td>
                  <input
                    v-model="row.pointId"
                    type="text"
                    class="cell"
                    placeholder="A"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.distance"
                    type="number"
                    step="0.01"
                    class="cell"
                    placeholder="34.54"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.degrees"
                    type="number"
                    min="0"
                    max="359"
                    class="cell"
                    placeholder="261"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.minutes"
                    type="number"
                    min="0"
                    max="59"
                    class="cell"
                    placeholder="13"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.seconds"
                    type="number"
                    step="0.01"
                    min="0"
                    max="59.99"
                    class="cell"
                    placeholder="0"
                  />
                </td>
                <td>
                  <input
                    :value="row.departure"
                    readonly
                    class="cell"
                  />
                </td>
                <td>
                  <input
                    :value="row.latitude"
                    readonly
                    class="cell"
                  />
                </td>
                <td v-for="col in coordColumns" :key="col.key">
                  <input
                    :value="(row as any)[col.key]"
                    type="number"
                    step="0.001"
                    :placeholder="col.placeholder"
                    class="cell"
                    @input="setCoordCell(row, col, ($event.target as HTMLInputElement).value)"
                  />
                </td>
                <td class="text-center">
                  <button
                    @click="deleteForwardRow(index)"
                    class="icon-btn is-danger"
                  >
                    <RiDeleteBinLine class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mt-4">
          <button
            @click="addForwardRow"
            class="btn btn-sm btn-quiet"
          >
            Add Row
          </button>

          <div class="flex items-center gap-2">
            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                v-model="misclosureCorrection"
                class="check"
              />
              Apply Misclosure Correction
            </label>
          </div>
        </div>

        <!-- Compute and Download Buttons -->
        <div class="step-actions justify-end">
          <button
            @click="computeForward"
            :disabled="!canCompute || isComputing"
            class="btn btn-primary order-last"
          >
            <span v-if="isComputing" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            {{ isComputing ? "Computing..." : "Compute" }}
          </button>

          <button
            v-if="computationResults"
            @click="showResultsModal = true"
            class="btn btn-quiet"
          >
            View Results
          </button>

          <button
            v-if="computationResults"
            @click="showSaveModal = true"
            class="btn btn-soft"
          >
            Save Computation
          </button>
        </div>

        <!-- Error Section -->
        <div
          v-if="computationError"
          class="notice notice-bad mt-6 p-4"
        >
          <h3 class="font-semibold text-red-800 dark:text-red-300 mb-2">
            Computation Error
          </h3>
          <p class="text-sm text-red-700 dark:text-red-300">
            {{ computationError }}
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Results Modal -->
  <ForwardComputationResultsModal
    :show="showResultsModal"
    :results="computationResults?.data || null"
    :misclosure-applied="misclosureCorrection"
    @close="showResultsModal = false"
  />

  <!-- Save Computation Modal -->
  <SaveComputationModal
    v-model="showSaveModal"
    ref="saveModalRef"
    @save="saveComputation"
  />
</template>

<script lang="ts" setup>
import { RiArrowLeftLine, RiDeleteBinLine } from "@remixicon/vue";
import { useRoute } from "vue-router";
import { navigateTo } from "#imports";
import { ref, computed } from "vue";
import { parseTable } from "~/composables/useSheetParser";
import {
  NORTHING_FIELD,
  EASTING_FIELD,
  type FieldDef,
} from "~/utils/columnMapping";

// The coordinate pair of the table; the distance, bearing parts, derived
// departure/latitude and misclosures each have their own fixed columns.
const COORD_FIELDS: FieldDef[] = [
  { ...EASTING_FIELD, label: "Easting(mE)", placeholder: "564836.710" },
  { ...NORTHING_FIELD, label: "Northing(mN)", placeholder: "714206.422" },
];

const coordColumns: FieldDef[] = COORD_FIELDS;

function setCoordCell(row: any, col: FieldDef, value: string) {
  row[col.key] = value === "" ? null : Number(value);
}

import ForwardComputationResultsModal from "~/components/ForwardComputationResultsModal.vue";

definePageMeta({ middleware: ["auth"] });

const toast = useToast();
const route = useRoute();
const projectId = route.params.id as string;

// Reactive data
const forwardRows = ref([
  {
    pointId: "",
    distance: null as number | null,
    degrees: null as number | null,
    minutes: null as number | null,
    seconds: null as number | null,
    departure: "",
    latitude: "",
    easting: null as number | null,
    northing: null as number | null,
    northingMisclosure: null as number | null,
    eastingMisclosure: null as number | null,
  },
]);

const misclosureCorrection = ref(true);
const computationResults = ref<any>(null);
const computationError = ref("");
const unsaved = useUnsavedGuard(() => ({ rows: forwardRows.value, correct: misclosureCorrection.value }));
const isComputing = ref(false);
const forwardFileInputRef = ref<HTMLInputElement | null>(null);
const showSaveModal = ref(false);
const showResultsModal = ref(false);
const saveModalRef = ref<any>(null);

// Computed properties
const canCompute = computed(() => {
  return forwardRows.value.some(
    (row) =>
      row.pointId &&
      row.pointId.trim() !== "" &&
      row.distance !== null &&
      row.easting !== null &&
      row.northing !== null
  );
});

// Methods
const addForwardRow = () => {
  forwardRows.value.push({
    pointId: "",
    distance: null,
    degrees: null,
    minutes: null,
    seconds: null,
    departure: "",
    latitude: "",
    easting: null,
    northing: null,
    northingMisclosure: null,
    eastingMisclosure: null,
  });
};

const deleteForwardRow = (index: number) => {
  if (forwardRows.value.length > 1) {
    forwardRows.value.splice(index, 1);
  }
};

const computeForward = async () => {
  try {
    isComputing.value = true;
    computationError.value = "";
    computationResults.value = null;

    // Find the first row with known coordinates (start point)
    const startRow = forwardRows.value.find(
      (row) =>
        row.easting !== null &&
        row.northing !== null &&
        row.pointId &&
        row.pointId.trim() !== ""
    );

    if (!startRow) {
      throw new Error(
        "Please provide at least one point with known coordinates (easting and northing)"
      );
    }

    const startPointIndex = forwardRows.value.indexOf(startRow);

    // Build coordinates array
    const coordinates: { id: string; northing: number; easting: number }[] = [];
    forwardRows.value.forEach((row) => {
      if (
        row.pointId &&
        row.pointId.trim() !== "" &&
        row.easting !== null &&
        row.northing !== null
      ) {
        const existingCoord = coordinates.find((c) => c.id === row.pointId);
        if (!existingCoord) {
          coordinates.push({
            id: row.pointId,
            northing: row.northing,
            easting: row.easting,
          });
        }
      }
    });

    // Build legs array
    const legs: any[] = [];
    const processedRows = new Set<number>();

    for (let i = startPointIndex + 1; i < forwardRows.value.length; i++) {
      const row = forwardRows.value[i];
      if (
        !row ||
        !row.pointId ||
        row.pointId.trim() === "" ||
        row.distance === null ||
        row.distance <= 0
      )
        continue;

      if (processedRows.has(i)) continue;

      let fromId = startRow.pointId;
      for (let j = i - 1; j >= 0; j--) {
        const prevRow = forwardRows.value[j];
        if (prevRow && prevRow.pointId && prevRow.pointId.trim() !== "") {
          fromId = prevRow.pointId;
          break;
        }
      }

      if (fromId) {
        legs.push({
          from: { id: fromId },
          to: { id: row.pointId },
          bearing: {
            degrees: row.degrees ?? 0,
            minutes: row.minutes ?? 0,
            seconds: row.seconds ?? 0,
          },
          distance: row.distance,
        });

        processedRows.add(i);
      }
    }

    // Handle closing leg
    const closingRowIndex = forwardRows.value.findIndex(
      (row, index) =>
        row.pointId === startRow.pointId &&
        index !== startPointIndex &&
        row.distance !== null &&
        row.distance > 0
    );

    if (closingRowIndex !== -1 && !processedRows.has(closingRowIndex)) {
      const closingRow = forwardRows.value[closingRowIndex];
      if (closingRow) {
        let lastPointId = startRow.pointId;
        for (let i = closingRowIndex - 1; i >= 0; i--) {
          const row = forwardRows.value[i];
          if (row && row.pointId && row.pointId !== startRow.pointId) {
            lastPointId = row.pointId;
            break;
          }
        }

        legs.push({
          from: { id: lastPointId },
          to: { id: startRow.pointId },
          bearing: {
            degrees: closingRow.degrees ?? 0,
            minutes: closingRow.minutes ?? 0,
            seconds: closingRow.seconds ?? 0,
          },
          distance: closingRow.distance,
        });
      }
    }

    // Prepare the payload
    const payload = {
      coordinates,
      start: {
        id: startRow.pointId,
        northing: startRow.northing,
        easting: startRow.easting,
      },
      legs,
      misclosure_correction: misclosureCorrection.value,
    };

    // Make API call
    const { $axios } = useNuxtApp();
    const response = await $axios.post(
      "/traverse/forward-computation",
      payload
    );

    computationResults.value = response.data;

    // Show the results in a modal instead of prefilling the input table,
    // so the original uploaded data stays intact for re-computation.
    showResultsModal.value = true;

    toast.add({
      title: "Forward computation completed successfully",
      color: "success",
    });
  } catch (error: any) {
    console.error("Forward computation error:", error);
    computationError.value =
      error.response?.data?.message ||
      error.message ||
      "An error occurred during computation";
  } finally {
    isComputing.value = false;
  }
};

// File upload methods
const triggerForwardFile = () => {
  forwardFileInputRef.value?.click();
};

const parseForwardCSV = async (input: string | ArrayBuffer | any) => {
  const rows = await parseTable(input);
  if (!rows || rows.length === 0) return [];

  const firstRow = Array.isArray(rows[0])
    ? rows[0].map((c: any) => String(c ?? "").toLowerCase()).join(" ")
    : String(rows[0] ?? "").toLowerCase();
  const hasHeader =
    /point|id|dist|deg|min|sec|departure|latitude|east|north/i.test(firstRow);
  const dataRows = hasHeader ? rows.slice(1) : rows;

  const parsedRows: any[] = [];
  for (const colsRaw of dataRows) {
    const cols = (colsRaw || []).map((c: any) => String(c ?? "").trim());
    if (cols.length < 7) continue;

    const distance = parseFloat(cols[0] || "0") || 0;
    const degrees = Math.max(0, Math.min(359, parseInt(cols[1] || "0") || 0));
    const minutes = Math.max(0, Math.min(59, parseInt(cols[2] || "0") || 0));
    const seconds = Math.max(0, Math.min(59.999999, parseFloat(cols[3] || "0") || 0));
    const easting = parseFloat(cols[4] || "0") || 0;
    const northing = parseFloat(cols[5] || "0") || 0;
    const pointId = String(cols[6] || "").trim();

    if (pointId) {
      parsedRows.push({
        pointId,
        distance,
        degrees,
        minutes,
        seconds,
        departure: "",
        latitude: "",
        easting,
        northing,
        northingMisclosure: null,
        eastingMisclosure: null,
      });
    }
  }
  return parsedRows;
};

const onForwardFile = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
  try {
    if (ext === ".xls" || ext === ".xlsx") {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const parsed = await parseForwardCSV(arrayBuffer);
        forwardRows.value = parsed;
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const text = e.target?.result as string;
        const parsed = await parseForwardCSV(text);
        forwardRows.value = parsed;
      };
      reader.readAsText(file);
    }
  } catch (err) {
    console.error("Forward file import error:", err);
    toast.add({
      title: "Failed to import file",
      color: "error",
    });
  }
};

const downloadForwardTemplate = () => {
  const csv = [
    "Distance,Degrees,Minutes,Seconds,Easting,Northing,Point ID",
    ",,,,564836.710,714206.422,A",
    "34.54,261,13,0,,,B",
    "28.75,315,45,30,,,C",
    "42.18,87,22,15,,,D",
    "15.00,180,0,0,,,A",
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "forward_template.csv";
  a.click();
  URL.revokeObjectURL(url);
};

const saveComputation = async (computationName: string) => {
  if (!saveModalRef.value) return;

  try {
    saveModalRef.value.setLoading(true);

    // Step 1: Create the computation plan
    const { $axios } = useNuxtApp();
    const planResponse = await $axios.post("/plan/create", {
      name: computationName,
      project: projectId,
      computation_only: true,
    });

    const planId = planResponse.data?.data?.id;
    if (!planId) {
      throw new Error("Failed to create computation plan");
    }

    // Step 2: Save the forward computation data
    // Find the first row with known coordinates (start point)
    const startRow = forwardRows.value.find(
      (row) =>
        row.easting !== null &&
        row.northing !== null &&
        row.pointId &&
        row.pointId.trim() !== ""
    );

    if (!startRow) {
      throw new Error("No starting point with coordinates found");
    }

    const startPointIndex = forwardRows.value.indexOf(startRow);

    // Build coordinates array
    const coordinates: { id: string; northing: number; easting: number }[] = [];
    forwardRows.value.forEach((row) => {
      if (
        row.pointId &&
        row.pointId.trim() !== "" &&
        row.easting !== null &&
        row.northing !== null
      ) {
        const existingCoord = coordinates.find((c) => c.id === row.pointId);
        if (!existingCoord) {
          coordinates.push({
            id: row.pointId,
            northing: row.northing,
            easting: row.easting,
          });
        }
      }
    });

    // Build legs array
    const legs: any[] = [];
    const processedRows = new Set<number>();

    for (let i = startPointIndex + 1; i < forwardRows.value.length; i++) {
      const row = forwardRows.value[i];
      if (
        !row ||
        !row.pointId ||
        row.pointId.trim() === "" ||
        row.distance === null ||
        row.distance <= 0
      )
        continue;

      if (processedRows.has(i)) continue;

      let fromId = startRow.pointId;
      for (let j = i - 1; j >= 0; j--) {
        const prevRow = forwardRows.value[j];
        if (prevRow && prevRow.pointId && prevRow.pointId.trim() !== "") {
          fromId = prevRow.pointId;
          break;
        }
      }

      if (fromId) {
        legs.push({
          from: { id: fromId },
          to: { id: row.pointId },
          bearing: {
            degrees: row.degrees ?? 0,
            minutes: row.minutes ?? 0,
            seconds: row.seconds ?? 0,
          },
          distance: row.distance,
        });

        processedRows.add(i);
      }
    }

    // Handle closing leg
    const closingRowIndex = forwardRows.value.findIndex(
      (row, index) =>
        row.pointId === startRow.pointId &&
        index !== startPointIndex &&
        row.distance !== null &&
        row.distance > 0
    );

    if (closingRowIndex !== -1 && !processedRows.has(closingRowIndex)) {
      const closingRow = forwardRows.value[closingRowIndex];
      if (closingRow) {
        let lastPointId = startRow.pointId;
        for (let i = closingRowIndex - 1; i >= 0; i--) {
          const row = forwardRows.value[i];
          if (row && row.pointId && row.pointId !== startRow.pointId) {
            lastPointId = row.pointId;
            break;
          }
        }

        legs.push({
          from: { id: lastPointId },
          to: { id: startRow.pointId },
          bearing: {
            degrees: closingRow.degrees ?? 0,
            minutes: closingRow.minutes ?? 0,
            seconds: closingRow.seconds ?? 0,
          },
          distance: closingRow.distance,
        });
      }
    }

    const forwardData = {
      coordinates,
      start: {
        id: startRow.pointId,
        northing: startRow.northing,
        easting: startRow.easting,
      },
      legs,
      misclosure_correction: misclosureCorrection.value,
    };

    await $axios.put(`/plan/forward-data/edit/${planId}`, forwardData);

    unsaved.saved();
    saveModalRef.value.close();
    toast.add({
      title: "Computation saved successfully",
      color: "success",
    });

    // Navigate to the saved computation
    setTimeout(() => {
      navigateTo(`/project/${projectId}/plan/${planId}`);
    }, 500);
  } catch (error: any) {
    console.error("Save computation error:", error);
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Failed to save computation";
    saveModalRef.value.setError(errorMessage);
  } finally {
    saveModalRef.value.setLoading(false);
  }
};
</script>
