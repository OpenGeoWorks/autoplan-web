<template>
  <header
    class="border-b border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-900"
  >
    <div class="wrap flex h-16 items-center gap-8">
      <NuxtLink
        to="/"
        class="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-gray-900 dark:text-white"
      >
        <img src="/logo.svg" alt="" class="h-8 w-8" />
        AutoPlan
      </NuxtLink>

      <nav class="hidden items-center gap-6 md:flex" aria-label="Main">
        <NuxtLink
          v-for="item in links"
          :key="item.to"
          :to="item.to"
          class="font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          active-class="!text-gray-900 dark:!text-white"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <NuxtLink to="/login" class="btn btn-quiet hidden !min-h-10 md:inline-flex">
          Sign in
        </NuxtLink>
        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-gray-100 md:hidden dark:hover:bg-slate-800"
          :aria-expanded="open"
          aria-controls="mobile-nav"
          :aria-label="open ? 'Close menu' : 'Open menu'"
          @click="open = !open"
        >
          <RiCloseLine v-if="open" class="h-6 w-6" />
          <RiMenuLine v-else class="h-6 w-6" />
        </button>
      </div>
    </div>

    <nav
      v-if="open"
      id="mobile-nav"
      class="wrap border-t border-gray-200 py-3 md:hidden dark:border-slate-700"
      aria-label="Main"
    >
      <NuxtLink
        v-for="item in [...links, { to: '/login', label: 'Sign in' }]"
        :key="item.to"
        :to="item.to"
        class="block py-2.5 text-lg font-medium"
      >
        {{ item.label }}
      </NuxtLink>
    </nav>
  </header>
</template>

<script lang="ts" setup>
import { RiCloseLine, RiMenuLine } from "@remixicon/vue";

const links = [
  { to: "/demo", label: "Demos" },
  { to: "/documentation", label: "Documentation" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const open = ref(false);
const route = useRoute();
watch(() => route.path, () => (open.value = false));
</script>
