<template>
  <div v-if="guard.asking.value" class="fixed inset-0 z-50 flex items-center justify-center">
    <div class="modal-shade absolute inset-0" @click="guard.reply(false)" />
    <div
      class="modal relative z-10 mx-4 w-full max-w-md p-6"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="unsaved-title"
      aria-describedby="unsaved-text"
      @keydown.esc="guard.reply(false)"
    >
      <h2 id="unsaved-title" class="step-title">You have unsaved changes</h2>
      <p id="unsaved-text" class="hint mt-2">
        If you leave now, {{ what }} will be lost.
      </p>
      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" class="btn btn-quiet btn-danger" @click="guard.reply(true)">
          Leave without saving
        </button>
        <button ref="stay" type="button" class="btn btn-primary" @click="guard.reply(false)">
          Keep editing
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { UnsavedGuard } from "~/composables/useUnsavedGuard";

const props = withDefaults(defineProps<{ guard: UnsavedGuard; what?: string }>(), {
  what: "the changes on this page",
});

const stay = ref<HTMLButtonElement | null>(null);
watch(
  () => props.guard.asking.value,
  async (asking) => {
    if (!asking) return;
    await nextTick();
    stay.value?.focus();
  }
);
</script>
