<template>
  <UserHeader />

  <!-- Add top padding so content isn't hidden under the fixed header -->
  <div class="min-h-screen bg-gray-50 dark:bg-slate-900 pt-22 pb-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Back navigation -->
      <div class="mb-4">
        <button
          @click="navigateTo('/dashboard')"
          class="inline-flex items-center gap-2 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
        >
          <RiArrowLeftLine class="w-4 h-4" />
          All projects
        </button>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="space-y-6">
        <!-- Project details skeleton -->
        <div class="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div
            class="h-8 bg-gray-200 dark:bg-slate-600 rounded animate-pulse mb-4 w-3/4"
          ></div>
          <div
            class="h-4 bg-gray-200 dark:bg-slate-600 rounded animate-pulse mb-2 w-full"
          ></div>
          <div
            class="h-4 bg-gray-200 dark:bg-slate-600 rounded animate-pulse mb-4 w-2/3"
          ></div>
          <div
            class="h-3 bg-gray-200 dark:bg-slate-600 rounded animate-pulse w-1/3"
          ></div>
        </div>

        <!-- Plans skeleton -->
        <div>
          <div
            class="h-6 bg-gray-200 dark:bg-slate-600 rounded animate-pulse mb-4 w-1/4"
          ></div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              v-for="n in 4"
              :key="n"
              class="bg-white dark:bg-slate-800 rounded-lg shadow p-4 space-y-3"
            >
              <div
                class="h-5 bg-gray-200 dark:bg-slate-600 rounded animate-pulse w-3/4"
              ></div>
              <div
                class="h-4 bg-gray-200 dark:bg-slate-600 rounded animate-pulse w-1/2"
              ></div>
              <div
                class="h-3 bg-gray-200 dark:bg-slate-600 rounded animate-pulse w-2/3"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div v-else class="space-y-6">
        <!-- Project Overview -->
        <div class="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div
            class="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4"
          >
            <div class="flex-1">
              <h1 class="mb-2 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
                {{ project.name }}
              </h1>
              <div
                class="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3"
              >
                <span v-if="project.number"
                  >No. {{ project.number }}</span
                >
                <span v-if="project.created_at"
                  >Created {{ formatDate(project.created_at) }}</span
                >
              </div>
            </div>
            <div class="flex items-center gap-3">
              <div v-if="project.status">
                <StatusLabel :status="project.status" :label="getStatusDisplayName(project.status)" />
              </div>
              <!-- Action buttons -->
              <div class="flex items-center gap-2">
                <button
                  @click="editProject"
                  class="p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  title="Edit Project"
                >
                  <RiEditLine class="w-4 h-4" />
                </button>
                <button
                  @click="deleteProject"
                  class="p-2 text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  title="Delete Project"
                >
                  <RiDeleteBinLine class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <p
            v-if="project.description"
            class="text-gray-700 dark:text-gray-300 mb-4"
          >
            {{ project.description }}
          </p>

          <!-- Project Details Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Client Information -->
            <div>
              <h4 class="font-semibold text-gray-800 dark:text-gray-100 mb-2">
                Client
              </h4>
              <div class="text-sm space-y-1">
                <div
                  v-if="
                    project.client?.name ||
                    project.client?.email ||
                    project.client?.phone
                  "
                >
                  <div
                    v-if="project.client.name"
                    class="text-gray-700 dark:text-gray-300"
                  >
                    {{ project.client.name }}
                  </div>
                  <div
                    v-if="project.client.email"
                    class="text-gray-500 dark:text-gray-400"
                  >
                    {{ project.client.email }}
                  </div>
                  <div
                    v-if="project.client.phone"
                    class="text-gray-500 dark:text-gray-400"
                  >
                    {{ project.client.phone }}
                  </div>
                </div>
                <div v-else class="text-gray-500 dark:text-gray-400">N/A</div>
              </div>
            </div>

            <!-- Surveyor Information -->
            <div>
              <h4 class="font-semibold text-gray-800 dark:text-gray-100 mb-2">
                Surveyor
              </h4>
              <div class="text-sm space-y-1">
                <div
                  v-if="project.surveyor?.name || project.surveyor?.license_no"
                >
                  <div
                    v-if="project.surveyor.name"
                    class="text-gray-700 dark:text-gray-300"
                  >
                    {{ project.surveyor.name }}
                  </div>
                  <div
                    v-if="project.surveyor.license_no"
                    class="text-gray-500 dark:text-gray-400"
                  >
                    SURCON Reg. No.: {{ project.surveyor.license_no }}
                  </div>
                </div>
                <div v-else class="text-gray-500 dark:text-gray-400">N/A</div>
              </div>
            </div>

            <!-- Location Information -->
            <div>
              <h4 class="font-semibold text-gray-800 dark:text-gray-100 mb-2">
                Location
              </h4>
              <div class="text-sm space-y-1">
                <div
                  v-if="
                    project.location?.address ||
                    project.location?.city ||
                    project.location?.state ||
                    project.location?.country
                  "
                >
                  <div
                    v-if="project.location.address"
                    class="text-gray-700 dark:text-gray-300"
                  >
                    {{ project.location.address }}
                  </div>
                  <div
                    v-if="project.location.city || project.location.state"
                    class="text-gray-500 dark:text-gray-400"
                  >
                    {{ getLocationText() }}
                  </div>
                  <div
                    v-if="project.location.country"
                    class="text-gray-500 dark:text-gray-400"
                  >
                    {{ project.location.country }}
                  </div>
                </div>
                <div v-else class="text-gray-500 dark:text-gray-400">N/A</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab Navigation -->
        <div class="border-b border-gray-200 dark:border-slate-700 mb-6">
          <div class="flex gap-4">
            <button
              @click="activeTab = 'plans'"
              :class="[
                'px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                activeTab === 'plans'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200',
              ]"
            >
              Plans
            </button>
            <button
              @click="activeTab = 'computations'"
              :class="[
                'px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                activeTab === 'computations'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200',
              ]"
            >
              Computations
            </button>
          </div>
        </div>

        <!-- Plans Tab Content -->
        <div v-if="activeTab === 'plans'">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-100">
              Plans
            </h3>
            <button
              v-if="project.id"
              @click="createPlan"
              class="inline-flex items-center gap-2 px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              Create plan
            </button>
          </div>
          <ul
            v-if="plans.length"
            class="divide-y divide-gray-200 rounded-lg bg-white shadow dark:divide-slate-700 dark:bg-slate-800"
          >
            <li v-for="plan in plans" :key="plan.id" class="flex items-center gap-4 px-5 py-4">
              <div class="min-w-0 flex-1">
                <NuxtLink
                  :to="`/project/${route.params.id}/plan/${plan.id}`"
                  class="block truncate text-lg font-medium text-gray-900 hover:underline dark:text-white"
                >
                  {{ plan.name }}
                </NuxtLink>
                <p class="text-gray-600 dark:text-gray-400">
                  {{ planTypeLabel(plan.type) }}
                </p>
              </div>
              <p class="hidden text-gray-600 sm:block dark:text-gray-400">{{ formatDate(plan.created_at) }}</p>
              <button
                type="button"
                class="rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-slate-700 dark:hover:text-white"
                aria-label="Edit plan"
                @click="editPlan(plan)"
              >
                <RiEditLine class="h-5 w-5" />
              </button>
              <button
                type="button"
                class="rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-red-700 dark:text-gray-400 dark:hover:bg-slate-700 dark:hover:text-red-400"
                aria-label="Delete plan"
                @click="openPlanDelete(plan)"
              >
                <RiDeleteBinLine class="h-5 w-5" />
              </button>
            </li>
          </ul>
          <div v-else class="text-sm text-gray-500 dark:text-gray-400">
            No plans yet.
          </div>
        </div>

        <!-- Computations Tab Content -->
        <div v-if="activeTab === 'computations'">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">Run a computation</h2>
          <div class="mt-4 mb-10 grid gap-px overflow-hidden rounded-lg bg-gray-200 shadow sm:grid-cols-2 lg:grid-cols-4 dark:bg-slate-700">
            <NuxtLink
              v-for="option in computationOptions"
              :key="option.value"
              :to="`/project/${route.params.id}/computation/${option.value}`"
              class="bg-white p-5 hover:bg-gray-50 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <span class="block font-semibold text-gray-900 dark:text-white">{{ option.label }}</span>
              <span class="mt-1 block text-gray-600 dark:text-gray-400">{{ option.description }}</span>
            </NuxtLink>
          </div>

          <!-- Saved computations List -->
          <div>
            <h3
              class="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4"
            >
              Saved computations
            </h3>
            <ul
            v-if="computations.length"
            class="divide-y divide-gray-200 rounded-lg bg-white shadow dark:divide-slate-700 dark:bg-slate-800"
          >
            <li v-for="computation in computations" :key="computation.id" class="flex items-center gap-4 px-5 py-4">
              <div class="min-w-0 flex-1">
                <NuxtLink
                  :to="`/project/${route.params.id}/plan/${computation.id}`"
                  class="block truncate text-lg font-medium text-gray-900 hover:underline dark:text-white"
                >
                  {{ computation.name }}
                </NuxtLink>
                <p class="text-gray-600 dark:text-gray-400">
                  {{ formatDate(computation.created_at) }}
                </p>
              </div>
              <button
                type="button"
                class="rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-red-700 dark:text-gray-400 dark:hover:bg-slate-700 dark:hover:text-red-400"
                aria-label="Delete computation"
                @click="openComputationDelete(computation)"
              >
                <RiDeleteBinLine class="h-5 w-5" />
              </button>
            </li>
          </ul>
          <div v-else class="text-sm text-gray-500 dark:text-gray-400">
              Nothing saved yet. Results you save will be listed here.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Edit Project Modal -->
  <EditProjectModal
    v-model="showEditModal"
    :project="project"
    @updated="onProjectUpdated"
  />

  <!-- Delete Confirmation Modal -->
  <ConfirmModal
    v-model="showDeleteModal"
    title="Delete Project"
    message="Are you sure you want to delete this project? This action cannot be undone."
    @confirmed="confirmDelete"
  />

  <!-- Delete Plan Confirmation Modal -->
  <ConfirmModal
    v-model="showPlanDeleteModal"
    title="Delete Plan"
    message="Are you sure you want to delete this plan? This action cannot be undone."
    @confirmed="confirmDeletePlan"
  />

  <!-- Delete Computation Confirmation Modal -->
  <ConfirmModal
    v-model="showComputationDeleteModal"
    title="Delete Computation"
    message="Are you sure you want to delete this computation? This action cannot be undone."
    @confirmed="confirmDeleteComputation"
  />
</template>

<script lang="ts" setup>
import {
  RiArrowLeftLine,
  RiEditLine,
  RiDeleteBinLine,
} from "@remixicon/vue";
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import { PLAN_TYPES } from "~/types/planTypes";

interface ProjectData {
  id?: string;
  created_at?: string;
  updated_at?: string;
  user?: {
    email: string;
    first_name: string;
    last_name: string;
    image?: string;
    id: string;
  };
  name: string;
  description: string;
  number?: string;
  type: string;
  status?: string;
  location?: {
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  client?: {
    name: string;
    email: string;
    phone?: string;
  };
  surveyor?: {
    name: string;
    license_no?: string;
  };
}

interface PlanData {
  id: string | number;
  name: string;
  type?: string;
  status?: string;
  created_at?: string;
}

const toast = useToast();
const route = useRoute();
const project = ref<ProjectData>({ name: "", description: "", type: "" });
const loading = ref(true);
const activeTab = ref<"plans" | "computations">("plans");

// Modal states
const showEditModal = ref(false);
const showDeleteModal = ref(false);

const computationOptions = [
  {
    value: "forward",
    label: "Forward computation",
    description: "Calculate coordinates from bearings and distances",
  },
  {
    value: "back",
    label: "Back computation",
    description: "Derive bearings and distances from known coordinates",
  },
  {
    value: "traverse",
    label: "Traverse",
    description: "Close traverses with angular misclosure corrections",
  },
  {
    value: "differential-leveling",
    label: "Differential levelling",
    description: "Calculate reduced levels and height differences",
  },
];

const planTypeLabel = (type?: string) =>
  PLAN_TYPES.find((t) => t.value === type)?.label ?? "Plan";

// Plans
const plans = ref<PlanData[]>([]);
const showPlanDeleteModal = ref(false);
const planToDelete = ref<PlanData | null>(null);

// Computations
const computations = ref<PlanData[]>([]);
const showComputationDeleteModal = ref(false);
const computationToDelete = ref<PlanData | null>(null);

// Format date function
const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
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

const getLocationText = () => {
  const city = project.value.location?.city;
  const state = project.value.location?.state;
  if (city && state) return `${city}, ${state}`;
  if (city) return city;
  if (state) return state;
  return "";
};

const editProject = () => {
  showEditModal.value = true;
};

const deleteProject = () => {
  showDeleteModal.value = true;
};

const onProjectUpdated = (updatedProject: ProjectData) => {
  project.value = updatedProject;
  showEditModal.value = false;
};

const confirmDelete = async () => {
  try {
    await axios.delete(`/project/delete/${project.value.id}`);
    toast.add({ title: "Project deleted successfully", color: "success" });
    navigateTo("/dashboard");
  } catch (error) {
    toast.add({ title: "Failed to delete project", color: "error" });
  }
  showDeleteModal.value = false;
};

// Navigate to create plan page with project id as query param
const createPlan = () => {
  if (!project.value.id) return;
  navigateTo(`/project/${project.value.id}/plan/create`);
};

const editPlan = (plan: PlanData) => {
  navigateTo(`/project/${route.params.id}/plan/${plan.id}/edit`);
};

const openPlanDelete = (plan: PlanData) => {
  planToDelete.value = plan;
  showPlanDeleteModal.value = true;
};

const confirmDeletePlan = async () => {
  const id = planToDelete.value?.id;
  if (!id) return;
  try {
    await axios.delete(`/plan/delete/${id}`);
    toast.add({ title: "Plan deleted successfully", color: "success" });
    plans.value = plans.value.filter((p) => p.id !== id);
  } catch (error) {
    toast.add({ title: "Failed to delete plan", color: "error" });
  }
  showPlanDeleteModal.value = false;
  planToDelete.value = null;
};

const openComputationDelete = (computation: PlanData) => {
  computationToDelete.value = computation;
  showComputationDeleteModal.value = true;
};

const confirmDeleteComputation = async () => {
  const id = computationToDelete.value?.id;
  if (!id) return;
  try {
    await axios.delete(`/plan/delete/${id}`);
    toast.add({ title: "Computation deleted successfully", color: "success" });
    computations.value = computations.value.filter((c) => c.id !== id);
  } catch (error) {
    toast.add({ title: "Failed to delete computation", color: "error" });
  }
  showComputationDeleteModal.value = false;
  computationToDelete.value = null;
};

onMounted(async () => {
  const { id } = route.params;
  try {
    const projectRes = await axios.get(`/project/fetch/${id}`);
    project.value = projectRes.data.data;

    try {
      const plansRes = await axios.get(
        `/plan/list/${id}?computation_only=false`
      );
      plans.value = plansRes.data?.data || [];
    } catch (err) {
      plans.value = [];
      toast.add({ title: "Failed to load plans", color: "error" });
    }

    try {
      const computationsRes = await axios.get(
        `/plan/list/${id}?computation_only=true`
      );
      computations.value = computationsRes.data?.data || [];
    } catch (err) {
      computations.value = [];
      toast.add({ title: "Failed to load computations", color: "error" });
    }
  } catch (e) {
    toast.add({
      title: "Failed to load project. Redirecting to projects list.",
      color: "error",
    });
    navigateTo("/dashboard");
  } finally {
    loading.value = false;
  }
});
</script>
