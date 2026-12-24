<template>
  <UserHeader />

  <div class="min-h-screen pt-28 pb-16">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between gap-4">
        <h1 class="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">Projects</h1>
        <button type="button" class="btn btn-primary" @click="showCreateModal = true">Create project</button>
      </div>

      <div class="mt-8 mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search by name"
          aria-label="Search projects by name"
          class="field sm:max-w-xs"
        />
        <select v-model="statusFilter" aria-label="Filter by status" class="field sm:w-52">
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="in_progress">In Progress</option>
          <option value="field_work_complete">Field Work Completed</option>
          <option value="computed">Computed</option>
          <option value="plan_prepared">Plan Prepared</option>
          <option value="completed">Completed</option>
        </select>
        <template v-if="searchQuery || statusFilter">
          <button type="button" class="link self-start sm:self-auto" @click="clearFilters">Clear filters</button>
          <p class="text-gray-600 sm:ml-auto dark:text-gray-400" aria-live="polite">
            {{ projects.length }} {{ projects.length === 1 ? "project" : "projects" }}
          </p>
        </template>
      </div>

      <div class="rounded-lg md:bg-white md:shadow dark:md:bg-slate-800">
        <!-- Loading skeleton -->
        <div v-if="loading" class="space-y-4 md:p-6">
          <!-- Desktop skeleton -->
          <div class="hidden md:block overflow-hidden">
            <div class="grid grid-cols-6 gap-4 mb-2">
              <div
                v-for="n in 6"
                :key="n"
                class="h-4 bg-gray-200 dark:bg-slate-600 rounded animate-pulse"
              ></div>
            </div>
            <div class="space-y-2">
              <div
                v-for="r in 5"
                :key="r"
                class="h-8 bg-gray-200 dark:bg-slate-600 rounded animate-pulse"
              ></div>
            </div>
          </div>
          <!-- Mobile skeleton -->
          <div class="md:hidden space-y-4">
            <div
              v-for="r in 3"
              :key="r"
              class="p-4 border border-gray-200 dark:border-slate-600 rounded-lg space-y-3"
            >
              <div
                class="h-4 bg-gray-200 dark:bg-slate-600 rounded animate-pulse w-3/4"
              ></div>
              <div
                class="h-3 bg-gray-200 dark:bg-slate-600 rounded animate-pulse w-1/2"
              ></div>
              <div
                class="h-3 bg-gray-200 dark:bg-slate-600 rounded animate-pulse w-2/3"
              ></div>
            </div>
          </div>
        </div>

        <!-- Content -->
        <div v-else>
          <!-- Desktop Table View -->
          <div class="hidden md:block overflow-x-auto">
            <table class="min-w-full text-left">
              <thead>
                <tr class="text-sm text-gray-500 dark:text-gray-400">
                  <th class="px-5 py-3 font-medium">Number</th>
                  <th class="px-5 py-3 font-medium">Name</th>
                  <th class="px-5 py-3 font-medium">Status</th>
                  <th class="px-5 py-3 font-medium hidden lg:table-cell">Created</th>
                  <th class="px-5 py-3 font-medium"><span class="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="project in filteredProjects"
                  :key="project.id"
                  class="cursor-pointer border-t border-gray-200 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-700/50"
                  @click="openProject(project)"
                >
                  <td
                    class="px-5 py-4 tabular-nums text-gray-600 dark:text-gray-400"
                  >
                    {{ project.number || "N/A" }}
                  </td>
                  <td
                    class="px-5 py-4 font-medium text-gray-900 dark:text-gray-100"
                  >
                    <NuxtLink :to="`/project/${project.id}`" class="block max-w-md truncate hover:underline" @click.stop>
                      {{ project.name }}
                    </NuxtLink>
                  </td>
                  <td class="px-5 py-4">
                    <StatusLabel :status="project.status" :label="getStatusDisplayName(project.status) || 'Not set'" />
                  </td>
                  <td
                    class="hidden px-5 py-4 text-gray-600 lg:table-cell dark:text-gray-400"
                  >
                    {{ formatDate(project.created_at) }}
                  </td>
                  <td class="relative px-5 py-4 text-right">
                    <!-- action button -->
                    <button
                      @click.stop="toggleDropdown(project.id, $event)"
                      class="hover:text-blue-600 text-gray-600 dark:text-gray-300 dark:hover:text-blue-400 cursor-pointer p-1 rounded"
                      aria-label="Project actions"
                      aria-haspopup="true"
                      :aria-expanded="activeDropdown === project.id"
                    >
                      <RiMore2Fill class="h-5 w-5" />
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredProjects.length === 0 && !loading">
                  <td
                    colspan="5"
                    class="px-5 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    <span v-if="searchQuery || statusFilter">
                      No projects match those filters.
                    </span>
                    <span v-else>No projects yet. Create one to start your first plan.</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mobile Card View -->
          <div class="md:hidden space-y-4">
            <div
              v-for="project in filteredProjects"
              :key="project.id"
              class="rounded-lg bg-white p-4 shadow dark:bg-slate-800"
            >
              <!-- Header row -->
              <div class="flex items-start justify-between">
                <div class="flex-1 min-w-0 pr-2">
                  <h3
                    class="truncate font-semibold text-gray-900 dark:text-gray-100"
                  >
                    {{ project.name }}
                  </h3>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    #{{ project.number || "N/A" }}
                  </p>
                </div>
                <button
                  @click.stop="toggleDropdown(project.id, $event)"
                  class="flex-shrink-0 hover:text-blue-600 text-gray-600 dark:text-gray-300 dark:hover:text-blue-400 cursor-pointer p-1 rounded"
                  aria-label="Project actions"
                      aria-haspopup="true"
                  :aria-expanded="activeDropdown === project.id"
                >
                  <RiMore2Fill class="h-5 w-5" />
                </button>
              </div>

              <!-- Meta data rows -->
              <div class="mt-3 space-y-2 text-sm">
                <div class="flex justify-between items-center">
                  <span class="text-gray-500 dark:text-gray-400">Status</span>
                  <StatusLabel :status="project.status" :label="getStatusDisplayName(project.status) || 'Not set'" />
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500 dark:text-gray-400">Created</span>
                  <span
                    class="text-gray-700 dark:text-gray-300 max-w-[55%] text-right truncate"
                    >{{ formatDate(project.created_at) }}</span
                  >
                </div>
              </div>
            </div>

            <div
              v-if="filteredProjects.length === 0 && !loading"
              class="py-8 text-center text-gray-500 dark:text-gray-400"
            >
              <span v-if="searchQuery || statusFilter">
                No projects match those filters.
              </span>
              <span v-else>No projects yet. Create one to start your first plan.</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <CreateProjectModal v-model="showCreateModal" @created="onProjectCreated" />
    <EditProjectModal
      v-model="showEditModal"
      :project="editingProject"
      @updated="onProjectUpdated"
    />
    <ConfirmModal
      v-model="showConfirmDelete"
      title="Delete project"
      :message="confirmMessage"
      @confirmed="onConfirmedDelete"
    />

    <!-- Teleported global dropdown menu (desktop & mobile) -->
    <Teleport to="body">
      <div
        v-if="activeDropdown"
        class="fixed inset-0 z-40 md:hidden"
        @click="closeDropdown"
      ></div>
      <div
        v-if="activeDropdown"
        ref="dropdownEl"
        class="fixed z-50 w-44 bg-white dark:bg-slate-800 rounded-md shadow-lg"
        :style="dropdownStyle"
        @click.stop
      >
        <ul class="divide-y divide-gray-200 dark:divide-slate-600 text-sm">
          <li>
            <button
              @click="handleMenuAction('open')"
              class="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              Open
            </button>
          </li>
          <li>
            <button
              @click="handleMenuAction('edit')"
              class="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-slate-700"
            >
              Edit
            </button>
          </li>
          <li>
            <button
              @click="handleMenuAction('delete')"
              class="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-slate-700"
            >
              Delete
            </button>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<script lang="ts" setup>
import { RiMore2Fill } from "@remixicon/vue";
definePageMeta({
  middleware: ["auth"],
});

import {
  ref,
  onMounted,
  onBeforeUnmount,
  computed,
  nextTick,
  watch,
} from "vue";
import axios from "axios";
import { useRuntimeConfig, navigateTo } from "#imports";

const config = useRuntimeConfig();
const toast = useToast();

const projects = ref<any[]>([]);
const loading = ref(true);

// Filter variables
const searchQuery = ref("");
const statusFilter = ref("");

const showCreateModal = ref(false);

const activeDropdown = ref<number | string | null>(null);

const showEditModal = ref(false);
const editingProject = ref<any | null>(null);

const showConfirmDelete = ref(false);
const projectToDelete = ref<any | null>(null);
const confirmMessage = ref(
  "Are you sure you want to delete this project? This cannot be undone."
);

const fetchProjects = async () => {
  loading.value = true;
  try {
    // Build query parameters
    const params = new URLSearchParams();

    if (searchQuery.value.trim()) {
      params.append("search", searchQuery.value.trim());
    }

    if (statusFilter.value) {
      params.append("status", statusFilter.value);
    }

    const queryString = params.toString();
    const url = `${config.public.BASE_URL}/project/list${
      queryString ? `?${queryString}` : ""
    }`;

    const res = await axios.get(url);
    projects.value = res.data?.data ?? res.data ?? [];
  } catch (e: any) {
    toast.add({ title: "Failed to load projects.", color: "error" });
    projects.value = [];
  } finally {
    loading.value = false;
  }
};

// Use projects directly since filtering is done on backend
const filteredProjects = computed(() => projects.value);

// Debounce function to avoid too many API calls
let debounceTimeout: ReturnType<typeof setTimeout> | null = null;

const debouncedFetch = () => {
  if (debounceTimeout) {
    clearTimeout(debounceTimeout);
  }
  debounceTimeout = setTimeout(() => {
    fetchProjects();
  }, 300); // 300ms delay
};

// Watch search query changes
watch(searchQuery, () => {
  debouncedFetch();
});

// Watch status filter changes
watch(statusFilter, () => {
  fetchProjects(); // No debounce needed for dropdown changes
});

const clearFilters = () => {
  searchQuery.value = "";
  statusFilter.value = "";
  // fetchProjects will be called automatically by watchers
};

const getStatusDisplayName = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: "Draft",
    in_progress: "In Progress",
    field_work_complete: "Field Work Completed",
    computed: "Computed",
    plan_prepared: "Plan Prepared",
    completed: "Completed",
  };
  return statusMap[status] || status;
};

// Teleported dropdown state & logic
const dropdownEl = ref<HTMLElement | null>(null);
const dropdownCoords = ref({ top: 0, left: 0 });
const dropdownOpensUp = ref(false);
const activeProject = ref<any | null>(null);

const dropdownStyle = computed(() => ({
  top: dropdownCoords.value.top + "px",
  left: dropdownCoords.value.left + "px",
  minWidth: "11rem",
}));

function toggleDropdown(id: any, evt?: MouseEvent) {
  if (activeDropdown.value === id) {
    closeDropdown();
    return;
  }
  activeDropdown.value = id;
  activeProject.value = projects.value.find((p) => p.id === id) || null;
  positionDropdown(evt);
}

function positionDropdown(evt?: MouseEvent) {
  try {
    const trigger = (evt?.currentTarget || evt?.target) as HTMLElement | null;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const estimatedHeight = 160; // approx menu height
    const width = 176; // tailwind w-44 => 11rem -> 176px
    const spaceBelow = window.innerHeight - rect.bottom;
    dropdownOpensUp.value =
      spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    let top = dropdownOpensUp.value
      ? rect.top - estimatedHeight - 8
      : rect.bottom + 8;
    let left = rect.left + rect.width - width; // right align
    left = Math.min(left, window.innerWidth - width - 8);
    left = Math.max(8, left);
    if (top < 8) top = 8;
    dropdownCoords.value = { top, left };

    nextTick(() => {
      if (!dropdownEl.value) return;
      const realH = dropdownEl.value.offsetHeight;
      if (dropdownOpensUp.value) {
        const preciseTop = rect.top - realH - 8;
        dropdownCoords.value.top = Math.max(8, preciseTop);
      } else {
        const overflow =
          dropdownCoords.value.top + realH - window.innerHeight + 8;
        if (overflow > 0 && rect.top > realH + 16) {
          dropdownOpensUp.value = true;
          dropdownCoords.value.top = Math.max(8, rect.top - realH - 8);
        }
      }
    });
  } catch (e) {
    // swallow
  }
}

function closeDropdown() {
  activeDropdown.value = null;
  activeProject.value = null;
}

function handleMenuAction(action: string) {
  const p = activeProject.value;
  if (!p) return;
  if (action === "open") openProject(p);
  else if (action === "edit") editProject(p);
  else if (action === "delete") deleteProject(p);
  closeDropdown();
}

function handleOutsideClick() {
  closeDropdown();
}

onMounted(() => {
  fetchProjects();
  document.addEventListener("click", handleOutsideClick);
  window.addEventListener("resize", closeDropdown);
  window.addEventListener("scroll", closeDropdown, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleOutsideClick);
  window.removeEventListener("resize", closeDropdown);
  window.removeEventListener("scroll", closeDropdown, true);
});

function formatDate(v: string | null | undefined) {
  if (!v) return "-";
  try {
    const dt = new Date(v);
    if (isNaN(dt.getTime())) return String(v);

    const fmt = new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const parts = fmt.formatToParts(dt);
    return parts
      .map((p) => (p.type === "dayPeriod" ? p.value.toLowerCase() : p.value))
      .join("");
  } catch (e) {
    return String(v);
  }
}

function openProject(p: any) {
  const id = p?.id;
  if (!id) {
    toast.add({ title: "Cannot open project: missing id.", color: "error" });
    return;
  }
  navigateTo(`/project/${id}`);
}

function editProject(p: any) {
  const id = p?.id;
  if (!id) {
    toast.add({ title: "Cannot edit project: missing id.", color: "error" });
    return;
  }
  // open edit modal (prefer modal over navigation)
  editingProject.value = p;
  showEditModal.value = true;
}

async function deleteProject(p: any) {
  const id = p?.id;
  if (!id) {
    toast.add({ title: "Cannot delete project: missing id.", color: "error" });
    return;
  }

  projectToDelete.value = p;
  confirmMessage.value = `Are you sure you want to delete project "${
    p?.name || p?.number || id
  }"? This cannot be undone.`;
  showConfirmDelete.value = true;
}

async function onConfirmedDelete() {
  const p = projectToDelete.value;
  const id = p?.id;
  if (!id) return;
  try {
    await axios.delete(`${config.public.BASE_URL}/project/delete/${id}`);
    projects.value = projects.value.filter((pr) => pr.id !== id);
    toast.add({ title: "Project deleted.", color: "success" });
  } catch (e: any) {
    toast.add({ title: "Failed to delete project.", color: "error" });
  } finally {
    projectToDelete.value = null;
  }
}

function onProjectUpdated(updated: any) {
  // replace the project in the list
  const id = updated?.id;
  if (!id) return;
  const idx = projects.value.findIndex((p) => p.id === id);
  if (idx !== -1)
    projects.value.splice(idx, 1, { ...projects.value[idx], ...updated });
  else projects.value.unshift(updated);
}

function onProjectCreated(p: any) {
  projects.value.unshift(p);
}
</script>
