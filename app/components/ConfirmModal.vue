<template>
  <div v-if="modelValue()" class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="modal-shade absolute inset-0" @click="onClose"></div>

    <div class="modal relative max-w-md w-full mx-4 z-10 p-6" role="alertdialog" aria-modal="true">

      <div class="mb-4">
        <h3 class="group-title">{{ title }}</h3>
        <p class="text-sm text-gray-600 dark:text-gray-300 mt-1">{{ message }}</p>
      </div>

      <div class="flex justify-end gap-3">
        <button class="btn btn-quiet" @click="onClose">Cancel</button>
        <button class="btn btn-delete" @click="confirm" :disabled="submitting" :class="{ 'opacity-50 cursor-not-allowed': submitting }">Delete</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";

const props = defineProps<{ modelValue: boolean; title?: string; message?: string }>();
const emit = defineEmits(["update:modelValue", "confirmed"]);

const modelValue = () => (props as any).modelValue;
const submitting = ref(false);

function onClose() {
  emit("update:modelValue", false);
}

function confirm() {
  submitting.value = true;
  // immediate emit; parent will handle deletion
  emit("confirmed");
  // close modal; parent may update state
  emit("update:modelValue", false);
  submitting.value = false;
}
</script>
