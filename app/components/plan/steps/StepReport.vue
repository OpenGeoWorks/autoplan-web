<template>
  <div class="space-y-6">
    <h2 class="step-title">
      Report
    </h2>
    <div class="space-y-4">
      <!-- Plan Summary Section -->
      <div
        class="panel p-5"
      >
        <h3 class="group-title mb-4">
          Plan Summary
        </h3>

        <!-- Basic Details -->
        <div class="mb-4">
          <h4
            class="font-semibold text-gray-900 dark:text-white mb-2"
          >
            Basic Details
          </h4>
          <div class="grid gap-x-12 md:grid-cols-2">
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Name:</span>
              <span>{{
                basic.name || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Type:</span>
              <span>{{
                basic.type || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Coordinates:</span>
              <span>{{
                coordinatesCount
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Parcels:</span>
              <span>{{
                parcelsCount
              }}</span>
            </div>
          </div>
        </div>

        <!-- Embellishment Details -->
        <div class="mb-4">
          <h4
            class="font-semibold text-gray-900 dark:text-white mb-2"
          >
            Plan Embellishment
          </h4>
          <div class="grid gap-x-12 md:grid-cols-2">
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Plan Name:</span>
              <span>{{
                modelValue.embellishment?.name || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Title:</span>
              <span
               
                v-html="modelValue.embellishment?.title || '—'"
              ></span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Address:</span>
              <span>{{
                modelValue.embellishment?.address || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Local Govt:</span>
              <span>{{
                modelValue.embellishment?.local_govt || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">State:</span>
              <span>{{
                modelValue.embellishment?.state || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Plan Number:</span>
              <span>{{
                modelValue.embellishment?.plan_number || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Origin:</span>
              <span>{{
                formatOrigin(modelValue.embellishment?.origin)
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Scale:</span>
              <span>{{
                formatScale(modelValue.embellishment?.scale)
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Beacon Type:</span>
              <span>{{
                formatBeaconType(modelValue.embellishment?.beacon_type)
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Beacon Size:</span>
              <span>{{
                modelValue.embellishment?.beacon_size ?? "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Label Size:</span>
              <span>{{
                modelValue.embellishment?.label_size ?? "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Page Size:</span>
              <span>{{
                modelValue.embellishment?.page_size ?? "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400"
                >Page Orientation:</span
              >
              <span>{{
                modelValue.embellishment?.page_orientation ?? "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Font:</span>
              <span
                >{{ modelValue.embellishment?.font || "—" }} ({{
                  modelValue.embellishment?.font_size || "—"
                }}pt)</span
              >
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400"
                >Personnel Name:</span
              >
              <span>{{
                modelValue.embellishment?.personel_name || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400"
                >Surveyor Name:</span
              >
              <span>{{
                modelValue.embellishment?.surveyor_name || "—"
              }}</span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Footers:</span>
              <span>
                <span
                  v-if="
                    Array.isArray(modelValue.embellishment?.footers) &&
                    modelValue.embellishment?.footers.length
                  "
                >
                  <span
                    v-for="(footer, idx) in modelValue.embellishment.footers"
                    :key="idx"
                  >
                    <span v-html="footer"></span>
                  </span>
                </span>
                <span v-else>—</span>
              </span>
            </div>
            <div class="fact">
              <span class="text-gray-600 dark:text-gray-400">Footer Size:</span>
              <span>{{
                modelValue.embellishment?.footer_size ?? "—"
              }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!--
        What this plan holds, by type. Read off the plan the API returned
        rather than assembled from props, which is how this step came to show
        a route's four profile numbers but not its right of way, and a layout
        plan's parameters but neither its plots nor its roads.
      -->
      <div
        v-if="summarySections.length"
        class="panel p-5"
      >
        <h3 class="group-title mb-4">
          {{ planTypeLabel }} Summary
        </h3>
        <div class="space-y-5">
          <div v-for="section in summarySections" :key="section.title">
            <h4
              class="font-semibold text-gray-900 dark:text-white mb-2"
            >
              {{ section.title }}
            </h4>
            <div class="grid gap-x-12 md:grid-cols-2">
              <div
                v-for="(item, idx) in section.items"
                :key="section.title + idx"
                class="fact"
              >
                <span class="text-gray-600 dark:text-gray-400"
                  >{{ item.label }}<template v-if="item.label">:</template></span
                >
                <span>{{
                  item.value
                }}</span>
                <div
                  v-if="item.note"
                  class="text-sm text-gray-600 dark:text-gray-400"
                >
                  {{ item.note }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Plan Generation Section: what happened. The button itself is in the bar below. -->
      <div
        ref="outcome"
        class="panel p-5"
      >
        <h3 class="group-title mb-3">
          Generate Plan
        </h3>
        <p class="text-sm text-gray-600 dark:text-gray-300 mb-4">
          Generate a complete survey plan with all the data you've entered.
        </p>

        <!--
          A plan drawn earlier. Shown before anything is generated in this
          session, so returning to a finished plan offers the file rather than
          only the button that would redraw it.
        -->
        <div
          v-if="!generationState.url && props.generated?.key"
          class="panel mb-4 p-3"
        >
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
            A plan was generated for this record{{ generatedWhen }}.
          </p>
          <button
            type="button"
            :disabled="downloadingPlan"
            @click="downloadGeneratedPlan"
            class="btn btn-sm btn-soft"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
            </svg>
            {{ downloadingPlan ? "Preparing…" : "Download the last plan" }}
          </button>
          <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {{
              changed
                ? "The plan has been saved again since then. Generate it again to include any changes."
                : "Generating again redraws it from the current data."
            }}
          </p>
        </div>

        <div v-if="generationState.url" class="mb-4">
          <div
            class="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clip-rule="evenodd"
              />
            </svg>
            Plan generated and downloaded successfully!
          </div>
          <div
            v-if="generationState.scaleAdjustment"
            role="status"
            class="notice notice-warn mt-3 flex items-start gap-2 px-3 py-2"
          >
            <svg
              class="mt-0.5 h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
            <p class="text-sm leading-5">
              The plan did not fit at your selected scale of
              1:{{ generationState.scaleAdjustment.selected.toLocaleString() }}.
              AutoPlan used
              1:{{ generationState.scaleAdjustment.actual.toLocaleString() }}
              instead.
            </p>
          </div>
          <!-- The browser may have blocked the automatic download, and the
               file is worth a second chance without redrawing it. -->
          <button
            type="button"
            :disabled="downloadingPlan"
            @click="downloadGeneratedPlan"
            class="btn btn-sm btn-soft mt-2"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
            </svg>
            {{ downloadingPlan ? "Preparing…" : "Download again" }}
          </button>
        </div>

        <!-- Background jobs report real stages and row counts, so a long
             generation shows what it is doing rather than a bare spinner. -->
        <div
          v-if="generationState.loading && generationState.progress.background"
          class="mt-3"
        >
          <div class="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
            <span>{{ describeProgress(generationState.progress) }}</span>
            <span>{{ generationState.progress.percent }}%</span>
          </div>
          <div class="h-1.5 w-full rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden">
            <div
              class="h-full rounded-full bg-blue-600 transition-all duration-500"
              :style="{ width: generationState.progress.percent + '%' }"
            />
          </div>
        </div>

        <div
          v-if="generationState.error"
          class="mt-3 text-sm text-red-600 dark:text-red-400"
        >
          {{ generationState.error }}
        </div>
      </div>
    </div>
    <div class="step-actions justify-between">
      <button
        @click="$emit('cancel')"
        type="button"
        class="btn btn-sm btn-quiet"
      >
        Cancel
      </button>
      <div class="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          class="btn btn-quiet"
          :disabled="!needsGenerating && generationState.loading"
          @click="needsGenerating ? $emit('finish') : generatePlan()"
        >
          {{ needsGenerating ? "Finish later" : "Generate again" }}
        </button>
        <button
          v-if="needsGenerating"
          type="button"
          class="btn btn-primary"
          :disabled="generationState.loading"
          :aria-busy="generationState.loading"
          @click="generatePlan"
        >
          {{ generationState.loading ? "Generating..." : "Generate Plan" }}
        </button>
        <button v-else type="button" class="btn btn-primary" @click="$emit('finish')">
          Finish
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import {
  generatePlan as runGeneration,
  getPlanDownloadUrl,
  emptyProgress,
  describeProgress,
} from "~/composables/usePlanGeneration";
import { formatPlanOrigin } from "~/utils/planOrigins";
import { planSummary } from "~/utils/planSummary";

interface Basic {
  name: string;
  type: string;
}
interface Embellishment {
  notes?: string;
  [key: string]: any;
}
interface Report {
  generate: boolean;
}

const props = defineProps<{
  modelValue: { report: Report; embellishment: Embellishment };
  basic: Basic;
  coordinatesCount: number;
  parcelsCount: number;
  /**
   * The last plan drawn for this record, if there is one.
   *
   * Generation takes minutes on a large survey, so a plan already drawn is
   * worth offering rather than making someone draw it again to get the file.
   */
  generated?: { key?: string; generated_at?: string; scale?: number } | null;
  /** The plan has been saved since it was last drawn. */
  changed?: boolean;
  /**
   * The plan as the API returned it, for the type summary below. Optional so
   * a step rendered before the plan has been fetched simply shows no summary
   * rather than failing.
   */
  plan?: Record<string, any> | null;
}>();
const emit = defineEmits(["cancel", "finish", "generated"]);

const route = useRoute();
const toast = useToast();
const planId = route.params.plan as string;

/** Whether drawing the plan is still the thing left to do. */
const needsGenerating = computed(
  () => !generationState.url && (!props.generated?.key || props.changed)
);
const outcome = ref<HTMLElement | null>(null);

const summarySections = computed(() => planSummary(props.plan));

const planTypeLabel = computed(() => {
  const type = String(props.basic?.type || "");
  return type ? type.charAt(0).toUpperCase() + type.slice(1) : "Plan";
});

const local = reactive({
  report: { generate: true },
  embellishment: { notes: "" },
});

// Plan generation state
/** "on 23 Aug 2026", or nothing if the plan does not say when. */
const generatedWhen = computed(() => {
  const at = props.generated?.generated_at;
  if (!at) return "";
  const when = new Date(at);
  return Number.isNaN(when.getTime())
    ? ""
    : ` on ${when.toLocaleDateString(undefined, {
        day: "numeric", month: "short", year: "numeric",
      })}`;
});

const downloadingPlan = ref(false);

/**
 * Fetch a fresh link and save the file.
 *
 * The link is signed and short-lived, so it is asked for at the moment of the
 * click rather than held in the page -- one kept around would either have
 * expired or, worse, still be live.
 */
async function downloadGeneratedPlan() {
  if (downloadingPlan.value) return;
  downloadingPlan.value = true;
  try {
    const url = await getPlanDownloadUrl(planId);
    const link = document.createElement("a");
    link.href = url;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error: any) {
    toast?.add?.({
      title: "Could not download the plan",
      description:
        error?.response?.data?.message || error?.message || "Please try again.",
      color: "error",
    });
  } finally {
    downloadingPlan.value = false;
  }
}

const generationState = reactive({
  loading: false,
  url: null as string | null,
  error: null as string | null,
  progress: emptyProgress(),
  scaleAdjustment: null as { selected: number; actual: number } | null,
});

// Sync from parent once on mount and whenever the reference changes (avoid deep echo loops)
watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      local.report = { ...v.report };
      local.embellishment = {
        ...(v.embellishment || {}),
        notes: v.embellishment?.notes ?? "",
      };
    }
  },
  { immediate: true }
);

async function generatePlan() {
  if (generationState.loading) return;

  try {
    generationState.loading = true;
    generationState.error = null;
    generationState.url = null;
    generationState.scaleAdjustment = null;
    outcome.value?.scrollIntoView({ behavior: "smooth", block: "center" });

    // A large survey is generated as a background job; this follows it and
    // reports progress, and returns the engine's final result either way.
    const result = await runGeneration(planId, (progress) => {
      generationState.progress = progress;
    });

    if (result.url) {
      generationState.url = result.url;
      emit("generated");
      if (
        result.scale_adjusted_from &&
        result.scale &&
        result.scale_adjusted_from !== result.scale
      ) {
        generationState.scaleAdjustment = {
          selected: result.scale_adjusted_from,
          actual: result.scale,
        };
      }
      
      // Automatically trigger download
      const link = document.createElement('a');
      link.href = result.url;
      link.download = ''; // Browser will use filename from URL
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast?.add?.({
        title: "Plan generated successfully!",
        description: generationState.scaleAdjustment
          ? `Your selected scale did not fit, so the plan was drawn at 1:${generationState.scaleAdjustment.actual.toLocaleString()}.`
          : "Your plan download has started.",
        color: "success",
      });
    } else {
      throw new Error("Invalid response format");
    }
  } catch (error: any) {
    console.error("Plan generation error:", error);
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      "Failed to generate plan";
    generationState.error = errorMessage;
    toast?.add?.({
      title: "Generation failed",
      description: errorMessage,
      color: "error",
    });
  } finally {
    generationState.loading = false;
  }
}

// Formatting helper functions
function formatOrigin(origin: string | null | undefined) {
  return formatPlanOrigin(origin);
}

function formatScale(scale: number | null | undefined) {
  if (!scale || scale === 0) return "—";
  return `1:${scale}`;
}

function formatBeaconType(beaconType: string | null | undefined) {
  if (!beaconType || beaconType === "none") return "—";
  return beaconType.replace(/_/g, " ").toUpperCase();
}

</script>
