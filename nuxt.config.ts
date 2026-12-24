// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: [
    "@nuxt/image",
    "@nuxt/ui",
    "@vueuse/nuxt",
    "@nuxtjs/color-mode",
    "@nuxtjs/leaflet",
  ],
  css: [
    "@fontsource/barlow/400.css",
    "@fontsource/barlow/500.css",
    "@fontsource/barlow/600.css",
    "@fontsource/barlow/700.css",
    "@fontsource/barlow-semi-condensed/400.css",
    "@fontsource/barlow-semi-condensed/500.css",
    "@fontsource/barlow-condensed/600.css",
    "~/assets/css/main.css",
  ],
  // Fonts are bundled from @fontsource, so nothing is fetched from Google.
  ui: { fonts: false },
  // Icon styles are injected above the stylesheet at runtime. In the default
  // "components" layer that puts components below the reset and strips buttons.
  icon: { cssLayer: "base" },
  colorMode: {
    classSuffix: "", // so we use just 'dark' on <html>
    preference: "system",
    fallback: "light",
    storageKey: "theme", // aligns with previous localStorage key used
  },
  runtimeConfig: {
    public: {
      BASE_URL: process.env.BASE_URL,
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    },
  },
});
