<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center"
  >
    <div class="modal-shade absolute inset-0" @click="cancel"></div>

    <div
      class="modal relative max-w-md w-full mx-4 z-10"
    >
      <div
        class="p-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between"
      >
        <h3 class="group-title">
          Save Computation
        </h3>
        <button
          class="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          @click="cancel"
        >
          ✕
        </button>
      </div>

      <div class="p-4 space-y-4">
        <div>
          <label
            class="field-label"
          >
            Computation Name
          </label>
          <input
            v-model="computationName"
            type="text"
            placeholder="Enter computation name"
            class="field"
            @keyup.enter="save"
          />
        </div>

        <div
          v-if="error"
          class="notice notice-bad p-3 text-sm"
        >
          {{ error }}
        </div>
      </div>

      <div
        class="p-4 border-t border-gray-200 dark:border-slate-700 flex items-center justify-end gap-3"
      >
        <button
          @click="cancel"
          :disabled="isSaving"
          class="btn btn-sm btn-quiet"
        >
          Cancel
        </button>
        <button
          @click="save"
          :disabled="!computationName.trim() || isSaving"
          class="btn btn-primary"
        >
          <span
            v-if="isSaving"
            class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
          ></span>
          {{ isSaving ? "Saving..." : "Save" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from "vue";

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "save", name: string): void;
}>();

const isOpen = ref(props.modelValue);
const computationName = ref("");
const error = ref("");
const isSaving = ref(false);

watch(
  () => props.modelValue,
  (newVal) => {
    isOpen.value = newVal;
    if (newVal) {
      // Reset when opening
      computationName.value = "";
      error.value = "";
      isSaving.value = false;
    }
  }
);

watch(isOpen, (newVal) => {
  emit("update:modelValue", newVal);
});

const cancel = () => {
  isOpen.value = false;
};

const save = () => {
  if (!computationName.value.trim()) {
    error.value = "Please enter a computation name";
    return;
  }

  error.value = "";
  emit("save", computationName.value.trim());
};

defineExpose({
  setLoading: (loading: boolean) => {
    isSaving.value = loading;
  },
  setError: (err: string) => {
    error.value = err;
  },
  close: () => {
    isOpen.value = false;
  },
});
</script>
