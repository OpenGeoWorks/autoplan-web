<script setup lang="ts">
const colorMode = useColorMode();
const toaster = { position: "top-right" };

const color = computed(() =>
  colorMode.value === "dark" ? "#11191f" : "#f5f7f8"
);

useHead({
  meta: [
    { charset: "utf-8" },
    { name: "viewport", content: "width=device-width, initial-scale=1" },
    { key: "theme-color", name: "theme-color", content: color },
  ],
  link: [{ rel: "icon", type: "image/svg+xml", href: "/logo.svg" }],
  htmlAttrs: {
    lang: "en",
  },
});
</script>

<template>
  <UApp :toaster="toaster">
    <NuxtLoadingIndicator />
    <div
      class="min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100"
    >
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </div>
  </UApp>
</template>
