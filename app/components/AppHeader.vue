<template>
  <header
    class="absolute inset-x-0 top-0 z-30 text-white"
    :class="open ? 'bg-plan' : ''"
  >
    <div class="wrap flex h-20 items-center gap-8">
      <NuxtLink
        to="/"
        class="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-white"
      >
        <img src="/logo.svg" alt="" width="32" height="32" class="h-8 w-8 rounded-[4px] ring-1 ring-white/50" />
        AutoPlan
      </NuxtLink>

      <nav class="hidden items-center gap-6 md:flex" aria-label="Main">
        <NuxtLink
          v-for="item in links"
          :key="item.to"
          :to="item.to"
          class="font-medium text-white/80 underline-offset-8 hover:text-white"
          active-class="!text-white underline decoration-2"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        <ThemeToggle class="!text-white hover:!bg-white/10" />
        <NuxtLink to="/login" class="btn hidden !min-h-10 bg-white/12 text-white hover:bg-white/20 md:inline-flex">
          Sign in
        </NuxtLink>
        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-white/10 md:hidden"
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
      class="wrap border-t border-white/20 py-3 md:hidden"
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
