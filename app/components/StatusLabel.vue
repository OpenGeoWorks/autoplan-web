<template>
  <span class="inline-flex items-center gap-2 whitespace-nowrap text-gray-700 dark:text-gray-300">
    <svg viewBox="0 0 12 12" class="h-3 w-3" aria-hidden="true">
      <circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" class="text-gray-400 dark:text-gray-500" stroke-width="1.5" />
      <path v-if="share > 0 && share < 1" :d="wedge" class="fill-blue-600 dark:fill-blue-400" />
      <circle v-else-if="share === 1" cx="6" cy="6" r="6" class="fill-green-600 dark:fill-green-400" />
    </svg>
    {{ label }}
  </span>
</template>

<script lang="ts" setup>
const props = defineProps<{ status?: string | null; label: string }>();

/** The dial fills as the project moves from draft to completed. */
const ORDER = ["draft", "in_progress", "field_work_complete", "computed", "plan_prepared", "completed"];
const share = computed(() => Math.max(0, ORDER.indexOf((props.status || "").toLowerCase())) / (ORDER.length - 1));
const wedge = computed(() => {
  const a = share.value * 2 * Math.PI;
  const end = `${(6 + 5 * Math.sin(a)).toFixed(2)} ${(6 - 5 * Math.cos(a)).toFixed(2)}`;
  return `M6 6V1A5 5 0 ${share.value > 0.5 ? 1 : 0} 1 ${end}Z`;
});
</script>
