<template>
  <footer class="border-t border-gray-200 dark:border-slate-700">
    <div
      class="wrap flex flex-col gap-10 py-12 md:flex-row md:items-start md:justify-between"
    >
      <div>
        <p class="text-lg font-semibold text-gray-900 dark:text-white">
          AutoPlan
        </p>
        <p class="mt-1 max-w-sm text-gray-600 dark:text-gray-400">
          Survey computations and plan drawing, online. An
          <a href="https://opengeoworks.org" class="link">OpenGeoWorks</a>
          project from the University of Lagos.
        </p>
      </div>

      <nav
        class="grid grid-cols-2 gap-x-12 gap-y-2.5 sm:grid-cols-3"
        aria-label="Footer"
      >
        <component
          :is="item.href ? 'a' : NuxtLink"
          v-for="item in links"
          :key="item.label"
          v-bind="item.href ? { href: item.href } : { to: item.to }"
          class="link-quiet justify-self-start text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          {{ item.label }}
        </component>
      </nav>
    </div>
    <p class="wrap pb-10 text-sm text-gray-500 dark:text-gray-400">
      © {{ year }} AutoPlan
    </p>
  </footer>
</template>

<script lang="ts" setup>
import { NuxtLink } from "#components";

interface FooterLink {
  label: string;
  to?: string;
  href?: string;
}

const links: FooterLink[] = [
  { label: "Demos", to: "/demo" },
  { label: "Documentation", to: "/documentation" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Sign in", to: "/login" },
  { label: "Source code", href: "https://github.com/OpenGeoWorks/autoplan-web" },
];

const year = new Date().getFullYear();
</script>
