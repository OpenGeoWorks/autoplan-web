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
  // Browsers hold on to icons for a long time. Raise the number when one changes.
  link: [
    { rel: "icon", href: "/favicon.ico?v=2", sizes: "32x32" },
    { rel: "icon", type: "image/svg+xml", href: "/favicon.svg?v=2" },
    { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2" },
  ],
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
