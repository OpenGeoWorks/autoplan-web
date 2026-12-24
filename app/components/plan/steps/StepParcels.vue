<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <h2 class="step-title">
        Parcel Table
      </h2>
      <button
        @click="addAllPoints"
        :disabled="!props.coordinateIds.length"
        class="btn btn-sm btn-quiet"
      >
        <svg
          class="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        Add All Points
      </button>
    </div>
    <div class="panel overflow-x-auto">
      <table
        class="data-table"
      >
        <thead>
          <tr>
            <th>Name</th>
            <th
              v-for="n in maxColumns"
              :key="`col-${n}`">
              {{ n }}
            </th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(parcel, idx) in local.parcels"
            :key="parcel._key">
            <td>
              <input
                v-model="parcel.name"
                type="text"
                class="cell min-w-40"
              />
            </td>
            <td
              v-for="(id, cIdx) in parcel.ids"
              :key="`r-${idx}-c-${cIdx}`">
              <div class="flex items-center gap-1">
                <select
                  v-model="parcel.ids[cIdx]"
                  class="cell min-w-32"
                >
                  <option :value="''">--</option>
                  <option
                    v-for="opt in optionsFor(idx, cIdx, parcel.ids[cIdx] || '')"
                    :key="opt"
                    :value="opt"
                  >
                    {{ opt }}
                  </option>
                </select>
                <button
                  v-if="parcel.ids.length > 1"
                  @click="removePoint(parcel, cIdx)"
                  class="row-action is-danger"
                  title="Remove this point"
                >
                  ✕
                </button>
              </div>
            </td>
            <td
              v-if="parcel.ids.length < maxColumns"
              :colspan="maxColumns - parcel.ids.length"
            ></td>
            <td class="text-right">
              <button
                @click="addIdSlot(parcel)"
                class="row-action"
              >
                + Add Point
              </button>
              <button
                @click="removeRow(idx)"
                class="row-action is-danger"
              >
                Remove
              </button>
            </td>
          </tr>
          <tr v-if="!local.parcels.length">
            <td
              :colspan="maxColumns + 2"
              class="text-center text-gray-600 dark:text-gray-400 !py-8"
            >
              No parcels added yet.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="step-actions">
      <button
        @click="addRow"
        type="button"
        class="btn btn-sm btn-quiet"
      >
        Add Parcel
      </button>
      <button
        @click="clearAll"
        type="button"
        :disabled="!local.parcels.length"
        class="btn btn-sm btn-quiet btn-danger"
      >
        Clear All
      </button>
      <button
        @click="onComplete"
        :disabled="!canSave || loading"
        class="btn btn-primary ml-auto"
      >
        Save & Continue
      </button>
    </div>
    <p class="text-sm text-gray-600 dark:text-gray-400">
      You can reuse the same coordinate across multiple parcels.
    </p>
  </div>

  <!-- Confirm clear all parcels modal -->
  <ConfirmModal
    v-model="showClearConfirm"
    title="Clear all parcels?"
    message="This will remove all parcel rows from the table. This action cannot be undone."
    @confirmed="confirmClear"
  />
</template>

<script setup lang="ts">
import { computed, reactive, watch, ref } from "vue";

interface ParcelRow {
  _key: string;
  name: string;
  ids: string[];
}

const props = withDefaults(
  defineProps<{
    modelValue: { parcels: ParcelRow[] };
    coordinateIds: string[];
    loading?: boolean;
  }>(),
  { loading: false }
);
const emit = defineEmits(["update:modelValue", "complete"]);

const local = reactive<{ parcels: ParcelRow[] }>({ parcels: [] });
const showClearConfirm = ref(false);

watch(
  () => props.modelValue.parcels,
  (arr) => {
    if (Array.isArray(arr)) {
      local.parcels = arr.map((p) => ({
        _key: p._key || crypto.randomUUID(),
        name: p.name || "",
        ids: Array.isArray(p.ids) ? [...p.ids] : [],
      }));
    } else {
      local.parcels = [];
    }
  },
  { immediate: true }
);

useUnsavedForm(() => local.parcels);

const maxColumns = computed(() =>
  Math.max(1, ...local.parcels.map((p) => p.ids.length || 0))
);

function optionsFor(_rowIdx: number, _colIdx: number, _current: string) {
  return props.coordinateIds;
}

function addRow() {
  local.parcels.push({ _key: crypto.randomUUID(), name: "", ids: [""] });
}
function removeRow(idx: number) {
  local.parcels.splice(idx, 1);
}
function addIdSlot(parcel: ParcelRow) {
  parcel.ids.push("");
}
function removePoint(parcel: ParcelRow, idx: number) {
  if (parcel.ids.length > 1) parcel.ids.splice(idx, 1);
}

function addAllPoints() {
  if (!props.coordinateIds.length) return;

  const newParcel: ParcelRow = {
    _key: crypto.randomUUID(),
    name: `Parcel ${local.parcels.length + 1}`,
    ids: [],
  };

  const seen = new Set<string>();
  props.coordinateIds.forEach((id) => {
    if (!seen.has(id)) {
      newParcel.ids.push(id);
      seen.add(id);
    }
  });

  const firstId = newParcel.ids[0];
  if (firstId && newParcel.ids[newParcel.ids.length - 1] !== firstId) {
    newParcel.ids.push(firstId);
  }

  local.parcels.push(newParcel);
}

function clearAll() {
  if (!local.parcels.length) return;
  showClearConfirm.value = true;
}

function confirmClear() {
  local.parcels = [];
}

function dedupeAndEnsureClosure(ids: string[]) {
  const filtered = ids.filter((id) => !!id);
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const id of filtered) {
    if (!seen.has(id)) {
      unique.push(id);
      seen.add(id);
    }
  }

  if (unique.length > 0) {
    const first = unique[0] as string;
    if (unique[unique.length - 1] !== first) {
      unique.push(first);
    }
  }

  return unique;
}

const canSave = computed(() => {
  if (!local.parcels.length) return false;
  return local.parcels.every(
    (p) => p.name.trim().length > 0 && p.ids.some((id) => !!id)
  );
});

function onComplete() {
  if (!canSave.value) return;
  const cleaned = local.parcels.map((p) => ({
    _key: p._key,
    name: p.name.trim(),
    ids: dedupeAndEnsureClosure(p.ids),
  }));
  emit("update:modelValue", { parcels: cleaned });
  emit("complete");
}
</script>
