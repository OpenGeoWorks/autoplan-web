<template>
  <div>
    <div class="mb-6">
      <h2 class="step-title mb-2">
        Longitudinal Profile Parameters
      </h2>
      <p class="text-sm text-gray-600 dark:text-gray-300">
        Configure the parameters for generating the longitudinal profile drawing
      </p>
    </div>

    <div class="panel p-5 space-y-6">
      <!-- Scales -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            class="field-label"
          >
            Horizontal Scale
            <InfoTip text="Drawing units per metre of chainage — stretches or compresses the profile horizontally. 1.0 draws 1 m of road as 1 unit." />
          </label>
          <input
            v-model.number="local.params.horizontal_scale"
            type="number"
            step="0.1"
            min="0.1"
            class="field"
            placeholder="1.0"
          />
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Horizontal scale factor (e.g., 1:1000)
          </p>
        </div>

        <div>
          <label
            class="field-label"
          >
            Vertical Scale
            <InfoTip text="Drawing units per metre of elevation. Profiles exaggerate height so gentle slopes are visible — 5–10x the horizontal scale is typical." />
          </label>
          <input
            v-model.number="local.params.vertical_scale"
            type="number"
            step="1"
            min="1"
            class="field"
            placeholder="10"
          />
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Vertical exaggeration factor (e.g., 1:100)
          </p>
        </div>
      </div>

      <!-- Intervals -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            class="field-label"
          >
            Station Interval (m)
            <InfoTip text="Ground distance between your chainage stations (how often levels were taken along the route), e.g. 20 m." />
          </label>
          <input
            v-model.number="local.params.station_interval"
            type="number"
            step="1"
            min="1"
            class="field"
            placeholder="10"
          />
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Distance between station marks
          </p>
        </div>

        <div>
          <label
            class="field-label"
          >
            Elevation Interval (m)
            <InfoTip text="Vertical spacing of the horizontal grid lines and elevation labels on the profile." />
          </label>
          <input
            v-model.number="local.params.elevation_interval"
            type="number"
            step="0.1"
            min="0.1"
            class="field"
            placeholder="1"
          />
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Vertical grid line spacing
          </p>
        </div>
      </div>

    </div>

    <!-- Actions -->
    <div class="step-actions justify-end">
      <button
        @click="saveAndContinue"
        :disabled="loading || !isValid"
        class="btn btn-primary"
      >
        {{ loading ? "Saving..." : "Save & Continue" }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from "vue";
import InfoTip from "~/components/InfoTip.vue";
import { useRoute } from "vue-router";

interface LongitudinalParams {
  horizontal_scale: number;
  vertical_scale: number;
  station_interval: number;
  elevation_interval: number;
}

interface LongitudinalData {
  params: LongitudinalParams;
}

const props = defineProps<{
  modelValue: LongitudinalData;
}>();

const emit = defineEmits<{
  "update:model-value": [value: LongitudinalData];
  complete: [];
}>();

const route = useRoute();
const toast = useToast();
const loading = ref(false);

const local = reactive<LongitudinalData>({
  params: { ...props.modelValue.params },
});

const unsaved = useUnsavedForm(() => local.params);

// Validate that all required fields have valid values
const isValid = computed(() => {
  const p = local.params;
  return (
    p.horizontal_scale > 0 &&
    p.vertical_scale > 0 &&
    p.station_interval > 0 &&
    p.elevation_interval > 0
  );
});

// Watch for changes and emit updates
watch(
  () => local,
  () => {
    emit("update:model-value", { params: { ...local.params } });
  },
  { deep: true }
);

// Fetch existing longitudinal profile parameters on mount
onMounted(async () => {
  try {
    const planId = route.params.plan as string;
    if (planId) {
      const { $axios } = useNuxtApp();
      const response = await $axios.get(`/plan/fetch/${planId}`);

      if (response.data?.data?.longitudinal_profile_parameters) {
        const params = response.data.data.longitudinal_profile_parameters;
        local.params = {
          horizontal_scale: params.horizontal_scale ?? 1.0,
          vertical_scale: params.vertical_scale ?? 10,
          station_interval: params.station_interval ?? 10,
          elevation_interval: params.elevation_interval ?? 1,
        };
        unsaved.saved();
      }
    }
  } catch (error) {
    console.error("Failed to fetch longitudinal profile parameters:", error);
    // Don't show error toast as this is optional background loading
  }
});

async function saveAndContinue() {
  if (!isValid.value || loading.value) return;

  try {
    loading.value = true;
    const planId = route.params.plan as string;
    const { $axios } = useNuxtApp();

    // Prepare payload for API
    const payload = {
      horizontal_scale: local.params.horizontal_scale,
      vertical_scale: local.params.vertical_scale,
      station_interval: local.params.station_interval,
      elevation_interval: local.params.elevation_interval,
    };

    // Save longitudinal profile parameters to API
    await $axios.put(`/plan/route/longitudinal/params/edit/${planId}`, payload);

    toast.add({
      title: "Longitudinal profile parameters saved successfully",
      color: "success",
    });

    emit("complete");
  } catch (error: any) {
    console.error("Failed to save longitudinal profile parameters:", error);
    toast.add({
      title: "Failed to save longitudinal profile parameters",
      description:
        error.response?.data?.message || error.message || "Please try again",
      color: "error",
    });
  } finally {
    loading.value = false;
  }
}
</script>
