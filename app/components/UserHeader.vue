<template>
  <header
    class="fixed inset-x-0 top-0 z-40 bg-plan text-white"
  >
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8">
      <NuxtLink
        to="/dashboard"
        class="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-white"
      >
        <img src="/logo.svg?v=2" alt="" width="32" height="32" class="h-8 w-8 rounded-[4px] ring-1 ring-white/50" />
        <span class="hidden sm:inline">AutoPlan</span>
      </NuxtLink>
      <nav class="flex items-center gap-6" aria-label="Main">
        <NuxtLink
          to="/dashboard"
          class="font-medium text-white/80 hover:text-white"
          active-class="!text-white"
        >
          Projects
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-1">
        <ThemeToggle class="!text-white hover:!bg-white/10" />
        <div v-if="displayName" ref="root" class="relative">
          <button
            type="button"
            class="flex h-10 items-center gap-2 rounded-md px-2 font-medium text-white hover:bg-white/10"
            :aria-expanded="menuOpen"
            aria-haspopup="menu"
            aria-label="Account menu"
            @click="toggleMenu"
          >
            <span class="hidden sm:inline">{{ displayName }}</span>
            <span class="sm:hidden">{{ initials }}</span>
            <RiArrowDownSLine class="h-5 w-5 text-white/70" />
          </button>
          <div
            v-if="menuOpen"
            role="menu"
            class="absolute right-0 mt-1 w-48 origin-top-right rounded-md bg-white py-1 text-gray-900 shadow-lg dark:text-gray-100 dark:bg-slate-800"
          >
            <button role="menuitem" class="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-slate-700" @click="onProfile">
              Profile
            </button>
            <button role="menuitem" class="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-slate-700" @click="onDocumentation">
              Documentation
            </button>
            <button role="menuitem" class="w-full border-t border-gray-200 px-4 py-2 text-left hover:bg-gray-100 dark:border-slate-700 dark:hover:bg-slate-700" @click="onLogout">
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from "vue";
import { useCookie, navigateTo, useRuntimeConfig } from "#imports";
import axios from "axios";
import { RiArrowDownSLine } from "@remixicon/vue";

// Read the `user` cookie which this project stores as a JSON string.
const userCookie = useCookie("user");

const parsed = computed(() => {
  try {
    if (!userCookie.value) return null;
    return typeof userCookie.value === "string"
      ? JSON.parse(userCookie.value)
      : userCookie.value;
  } catch (e) {
    return null;
  }
});

// Derive display name and initials with safe fallbacks
const displayName = computed(() => {
  const u = parsed.value;
  if (!u) return "";
  if (u.first_name || u.last_name)
    return `${u.first_name || ""} ${u.last_name || ""}`.trim();
  return u.name || u.full_name || u.email || "";
});

const initials = computed(() => {
  const name = displayName.value || "";
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

// Dropdown state and handlers
const menuOpen = ref(false);

function toggleMenu() {
  menuOpen.value = !menuOpen.value;
}

function onProfile() {
  menuOpen.value = false;
    navigateTo("/set-profile");
}

function onDocumentation() {
  menuOpen.value = false;
  navigateTo("/documentation");
}

async function onLogout() {
  // Try calling backend logout endpoint (will include headers via plugin), then clear cookies
  const config = useRuntimeConfig();
  try {
    const url = (config?.public?.BASE_URL || "") + "/auth/logout";
    await axios.get(url);
  } catch (e) {
    // ignore errors but continue to clear local auth state
  }

  useCookie("user").value = null;
  useCookie("token").value = null;
  useCookie("api_token").value = null;
  useCookie("refresh_token").value = null;
  menuOpen.value = false;
  navigateTo("/login");
}

// close the menu on escape or outside click
const root = ref<HTMLElement | null>(null);

function onDocClick(e: MouseEvent) {
  if (!menuOpen.value) return;
  if (!root.value) return;
  if (root.value.contains(e.target as Node)) return;
  menuOpen.value = false;
}

onMounted(() => {
  document.addEventListener("click", onDocClick);
});

onBeforeUnmount(() => document.removeEventListener("click", onDocClick));
</script>

