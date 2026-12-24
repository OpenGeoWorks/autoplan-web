<template>
  <button
    type="button"
    class="inline-flex h-10 w-10 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-slate-800 dark:hover:text-gray-100"
    :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="toggle"
  >
    <ClientOnly>
      <RiSunLine v-if="isDark" class="h-5 w-5" />
      <RiMoonLine v-else class="h-5 w-5" />
      <template #fallback><span class="h-5 w-5" /></template>
    </ClientOnly>
  </button>
</template>

<script lang="ts" setup>
import { RiSunLine, RiMoonLine } from "@remixicon/vue";

const colorMode = useColorMode();
const isDark = computed(() => colorMode.value === "dark");

function toggle() {
  colorMode.preference = isDark.value ? "light" : "dark";
}
</script>
