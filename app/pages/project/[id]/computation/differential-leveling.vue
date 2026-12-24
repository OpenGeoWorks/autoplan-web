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
        Differential Leveling
      </h1>
      <p class="hint mt-3 mb-7">
        Calculate reduced levels and height differences without creating a plan
      </p>

      <!-- Differential Leveling Table -->
      <div
        class="mb-8"
      >
        <!-- Method Selection -->
        <div class="mb-4">
          <label
            class="field-label"
          >
            Leveling Method
          </label>
          <select
            v-model="levelingMethod"
            class="field"
          >
            <option value="height-of-instrument">Height of Instrument</option>
            <option value="rise-and-fall">Rise and Fall</option>
          </select>
        </div>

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
                Columns: Station, Back Sight, Intermediate Sight, Fore Sight, Reduced Level
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                Supports comma, tab, or space separated files with optional headers
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <input
              ref="fileInputRef"
              type="file"
              accept=".csv,.txt,.xls,.xlsx"
              @change="onFileUpload"
              class="hidden"
            />
            <button
              type="button"
              @click="triggerFileUpload"
              class="btn btn-sm btn-soft"
            >
              Upload File
            </button>
            <button
              type="button"
              class="btn btn-sm btn-quiet"
              @click="downloadTemplate"
            >
              Download Template
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mb-4">
          <h2 class="step-title">
            Leveling Data
          </h2>
          <button
            @click="addRow"
            class="btn btn-sm btn-quiet"
          >
            Add Row
          </button>
        </div>

        <div class="panel overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th
                  class="font-medium min-w-[120px]"
                >
                  Station
                </th>
                <th
                  class="font-medium min-w-[120px]"
                >
                  Back Sight(m)
                </th>
                <th
                  class="font-medium min-w-[150px]"
                >
                  Intermediate Sight(m)
                </th>
                <th
                  class="font-medium min-w-[120px]"
                >
                  Fore Sight(m)
                </th>
                <th
                  v-if="levelingMethod === 'height-of-instrument'"
                  class="font-medium min-w-[150px]"
                >
                  Height of Instrument(m)
                </th>
                <th
                  v-if="levelingMethod === 'rise-and-fall'"
                  class="font-medium min-w-[120px]"
                >
                  Rise(m)
                </th>
                <th
                  v-if="levelingMethod === 'rise-and-fall'"
                  class="font-medium min-w-[120px]"
                >
                  Fall(m)
                </th>
                <th
                  class="font-medium min-w-[150px]"
                >
                  Reduced Level(m)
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
                v-for="(row, index) in levelingRows"
                :key="index">
                <td>
                  <input
                    v-model="row.station"
                    type="text"
                    class="cell"
                    placeholder="BM1"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.backSight"
                    type="number"
                    step="0.001"
                    class="cell"
                    placeholder="1.234"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.intermediateSight"
                    type="number"
                    step="0.001"
                    class="cell"
                    placeholder="2.345"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.foreSight"
                    type="number"
                    step="0.001"
                    class="cell"
                    placeholder="3.456"
                  />
                </td>
                <td v-if="levelingMethod === 'height-of-instrument'">
                  <input
                    v-model="row.heightOfInstrument"
                    type="text"
                    readonly
                    class="cell"
                  />
                </td>
                <td v-if="levelingMethod === 'rise-and-fall'">
                  <input
                    v-model="row.rise"
                    type="text"
                    readonly
                    class="cell"
                  />
                </td>
                <td v-if="levelingMethod === 'rise-and-fall'">
                  <input
                    v-model="row.fall"
                    type="text"
                    readonly
                    class="cell"
                  />
                </td>
                <td>
                  <input
                    v-model.number="row.reducedLevel"
                    type="number"
                    step="0.001"
                    class="cell"
                    placeholder="100.000"
                    :readonly="index !== 0"
                    :class="{ 'bg-gray-50 dark:bg-slate-600': index !== 0 }"
                  />
                </td>
                <td class="text-center">
                  <button
                    @click="removeRow(index)"
                    class="icon-btn is-danger"
                  >
                    <RiDeleteBinLine class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Misclosure Correction -->
        <div class="flex items-center mt-4">
          <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              v-model="misclosureCorrection"
              class="check"
            />
            Apply Misclosure Correction
          </label>
        </div>

        <!-- Compute Button -->
        <div class="step-actions justify-end">
          <button
            @click="performComputation"
            :disabled="!canCompute || isComputing"
            class="btn btn-primary order-last"
          >
            <span v-if="isComputing" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            {{ isComputing ? "Computing..." : "Compute" }}
          </button>

          <button
            v-if="computationResults"
            @click="showSaveModal = true"
            class="btn btn-soft"
          >
            Save Computation
          </button>

          <button
            v-if="computationResults"
            @click="showResultsModal = true"
            class="btn btn-quiet"
          >
            View Results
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
  <DifferentialLevelingResultsModal
    :show="showResultsModal"
    :results="computationResults || null"
    :method="computedMethod"
    :misclosure-correction="computedMisclosureCorrection"
    @close="showResultsModal = false"
  />

  <!-- Save Computation Modal -->
  <SaveComputationModal
    v-model="showSaveModal"
    @save="saveComputation"
    ref="saveModalRef"
  />
</template>

<script lang="ts" setup>
import { RiArrowLeftLine, RiDeleteBinLine } from "@remixicon/vue";
import { useRoute } from "vue-router";
import { navigateTo } from "#imports";
import { ref, computed } from "vue";
import SaveComputationModal from "~/components/SaveComputationModal.vue";
import DifferentialLevelingResultsModal from "~/components/DifferentialLevelingResultsModal.vue";
import { parseTable } from "~/composables/useSheetParser";

definePageMeta({ middleware: ["auth"] });

const toast = useToast();
const route = useRoute();
const projectId = route.params.id as string;

// Reactive data
const levelingMethod = ref<"height-of-instrument" | "rise-and-fall">("height-of-instrument");
const levelingRows = ref([
  {
    station: "",
    backSight: null as number | null,
    intermediateSight: null as number | null,
    foreSight: null as number | null,
    heightOfInstrument: "",
    rise: "",
    fall: "",
    reducedLevel: null as number | null,
  },
]);

const fileInputRef = ref<HTMLInputElement | null>(null);
const misclosureCorrection = ref(true);
const showResultsModal = ref(false);
const computedMethod = ref<"height-of-instrument" | "rise-and-fall">(
  "height-of-instrument"
);
const computedMisclosureCorrection = ref(true);
const computationResults = ref<any>(null);
const computationError = ref("");
const unsaved = useUnsavedGuard(() => ({ rows: levelingRows.value, method: levelingMethod.value, correct: misclosureCorrection.value }));
const isComputing = ref(false);
const showSaveModal = ref(false);
const saveModalRef = ref<any>(null);

// Computed properties
const canCompute = computed(() => {
  return levelingRows.value.some(
    (row) => row.station && row.station.trim() !== ""
  );
});

// Methods
const addRow = () => {
  levelingRows.value.push({
    station: "",
    backSight: null,
    intermediateSight: null,
    foreSight: null,
    heightOfInstrument: "",
    rise: "",
    fall: "",
    reducedLevel: null,
  });
};

const removeRow = (index: number) => {
  if (levelingRows.value.length > 1) {
    levelingRows.value.splice(index, 1);
  } else if (levelingRows.value.length === 1) {
    levelingRows.value[0] = {
      station: "",
      backSight: null,
      intermediateSight: null,
      foreSight: null,
      heightOfInstrument: "",
      rise: "",
      fall: "",
      reducedLevel: null,
    };
  }
};

const performComputation = async () => {
  try {
    isComputing.value = true;
    computationError.value = "";
    computationResults.value = null;

    // Prepare stations
    const stations = levelingRows.value
      .filter((row) => row.station && row.station.trim() !== "")
      .map((row) => {
        const station: any = { stn: row.station };

        // Only include input fields that have a value
        if (row.backSight !== null && !isNaN(row.backSight)) {
          station.back_sight = Number(row.backSight);
        }
        if (row.intermediateSight !== null && !isNaN(row.intermediateSight)) {
          station.intermediate_sight = Number(row.intermediateSight);
        }
        if (row.foreSight !== null && !isNaN(row.foreSight)) {
          station.fore_sight = Number(row.foreSight);
        }
        if (row.reducedLevel !== null && !isNaN(row.reducedLevel)) {
          station.reduced_level = Number(row.reducedLevel);
        }

        return station;
      });

    if (stations.length < 2) {
      throw new Error("Please provide at least 2 stations");
    }

    // Check if first row has reduced level
    if (!stations[0] || stations[0].reduced_level === undefined) {
      throw new Error("First station must have a reduced level (benchmark)");
    }

    const payload = {
      method: levelingMethod.value,
      stations,
      misclosure_correction: misclosureCorrection.value,
    };

    // Make API call
    const { $axios } = useNuxtApp();
    const response = await $axios.post("/leveling/differential", payload);

    computationResults.value = response.data?.data;

    // Show the results in a modal instead of prefilling the input table,
    // so the original uploaded data stays intact for re-computation.
    computedMethod.value = levelingMethod.value;
    computedMisclosureCorrection.value = misclosureCorrection.value;
    showResultsModal.value = true;

    toast.add({
      title: "Differential leveling completed successfully",
      color: "success",
    });
  } catch (error: any) {
    console.error("Differential leveling error:", error);
    computationError.value =
      error.response?.data?.message ||
      error.message ||
      "An error occurred during computation";
  } finally {
    isComputing.value = false;
  }
};

// File upload methods
const triggerFileUpload = () => {
  fileInputRef.value?.click();
};

const parseLevelingCSV = async (input: string | ArrayBuffer | any) => {
  const rows = await parseTable(input);
  if (!rows || rows.length === 0) return [];

  const firstRow = Array.isArray(rows[0])
    ? rows[0].map((c: any) => String(c ?? "").toLowerCase()).join(" ")
    : String(rows[0] ?? "").toLowerCase();
  const hasHeader = /station|back|sight|fore|intermediate|reduced|level/i.test(firstRow);
  const dataRows = hasHeader ? rows.slice(1) : rows;

  const parsedRows: any[] = [];
  for (const colsRaw of dataRows) {
    const cols = (colsRaw || []).map((c: any) => String(c ?? "").trim());
    if (cols.length < 5) continue;

    const station = String(cols[0] || "").trim();
    const backSight = cols[1] && cols[1] !== "" ? parseFloat(cols[1]) : null;
    const intermediateSight = cols[2] && cols[2] !== "" ? parseFloat(cols[2]) : null;
    const foreSight = cols[3] && cols[3] !== "" ? parseFloat(cols[3]) : null;
    const reducedLevel = cols[4] && cols[4] !== "" ? parseFloat(cols[4]) : null;

    if (station) {
      parsedRows.push({
        station,
        backSight,
        intermediateSight,
        foreSight,
        heightOfInstrument: "",
        rise: "",
        fall: "",
        reducedLevel,
      });
    }
  }
  return parsedRows;
};

const onFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
  try {
    if (ext === ".xls" || ext === ".xlsx") {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const parsed = await parseLevelingCSV(arrayBuffer);
        levelingRows.value = parsed.length > 0 ? parsed : levelingRows.value;
        toast.add({
          title: "File imported successfully",
          color: "success",
        });
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const text = e.target?.result as string;
        const parsed = await parseLevelingCSV(text);
        levelingRows.value = parsed.length > 0 ? parsed : levelingRows.value;
        toast.add({
          title: "File imported successfully",
          color: "success",
        });
      };
      reader.readAsText(file);
    }
  } catch (err) {
    console.error("File import error:", err);
    toast.add({
      title: "Failed to import file",
      color: "error",
    });
  } finally {
    // Reset file input
    if (target) target.value = "";
  }
};

const downloadTemplate = () => {
  const csv = [
    "Station,Back Sight,Intermediate Sight,Fore Sight,Reduced Level",
    "BM1,1.525,,,100.000",
    "CP1,,,1.835,",
    "TP1,1.645,,1.935,",
    "CP2,,,1.455,",
    "BM2,,,1.755,",
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "differential_leveling_template.csv";
  a.click();
  URL.revokeObjectURL(url);
};

const saveComputation = async (name: string) => {
  if (!saveModalRef.value) return;

  try {
    saveModalRef.value.setLoading(true);
    saveModalRef.value.setError("");

    // Step 1: Create a computation-only plan. Differential leveling saves its
    // reduced levels against a route-type plan.
    const { $axios } = useNuxtApp();
    const planResponse = await $axios.post("/plan/create", {
      name,
      project: projectId,
      computation_only: true,
      type: "route",
    });

    const planId = planResponse.data?.data?.id;
    if (!planId) {
      throw new Error("Failed to create computation plan");
    }

    // Step 2: Save differential leveling data
    const levelingData = {
      method: computedMethod.value,
      misclosure_correction: computedMisclosureCorrection.value,
      stations: levelingRows.value
        .filter((row) => row.station && row.station.trim() !== "")
        .map((row) => {
          const station: any = {
            stn: row.station,
          };

          // Only include input fields, not computed fields
          if (row.backSight !== null && !isNaN(row.backSight)) {
            station.back_sight = row.backSight;
          }
          if (row.intermediateSight !== null && !isNaN(row.intermediateSight)) {
            station.intermediate_sight = row.intermediateSight;
          }
          if (row.foreSight !== null && !isNaN(row.foreSight)) {
            station.fore_sight = row.foreSight;
          }
          if (row.reducedLevel !== null && !isNaN(row.reducedLevel)) {
            station.reduced_level = row.reducedLevel;
          }

          return station;
        }),
    };

    await $axios.put(`/plan/differential-leveling-data/edit/${planId}`, levelingData);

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
