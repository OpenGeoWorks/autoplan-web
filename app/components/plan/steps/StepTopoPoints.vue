<template>
  <StepTopoPointsTable
    :model-value="tableModel"
    :point-count="pointCount"
    :point-source="pointSource"
    @update:modelValue="onUpdate"
    @update:pointSource="(v: any) => emit('update:pointSource', v)"
  />
  <div class="step-actions justify-end">
    <button
      @click="onComplete"
      :disabled="!modelValue.coordinates.length || submitting"
      class="btn btn-primary"
    >
      Save & Continue
    </button>
  </div>
</template>

<script lang="ts" setup>
import StepTopoPointsTable from "./StepTopoPointsTable.vue";
import { ref, watch } from "vue";
import { computed } from "vue";
import axios from "axios";
import { useRoute } from "vue-router";

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  /** Survey points held in the point store; the table shows a preview. */
  pointCount: {
    type: Number,
    default: 0,
  },
  /** Set when the coordinates came from a file rather than the table. */
  pointSource: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["update:modelValue", "complete", "update:pointSource"]);
const route = useRoute();
const planId = route.params.plan as string;
const submitting = ref(false);

// Stable wrapper for table model to avoid recreating object each render
const tableModel = computed(() => ({
  coordinates: props.modelValue.coordinates,
}));

function onUpdate(v: { coordinates: any[] }) {
  emit("update:modelValue", v);
}

/** True when the survey came from a file and lives in the point store. */
const uploaded = computed(() => Boolean((props.pointSource as any)?.uploaded_at));

async function onComplete() {
  if (submitting.value) return;
  if (!props.modelValue.coordinates.length) return;

  // An uploaded survey is already stored. The table holds a preview of it, so
  // there is nothing here to save -- and sending it would be an attempt to
  // replace the survey with its own first two hundred points, which the
  // server refuses. Just move on.
  if (uploaded.value) {
    emit("complete");
    return;
  }

  try {
    submitting.value = true;
    const payload = {
      coordinates: props.modelValue.coordinates.map((r: any) => ({
        id: r.point,
        northing: r.northing != null ? Number(r.northing) : 0,
        easting: r.easting != null ? Number(r.easting) : 0,
        elevation: r.elevation != null ? Number(r.elevation) : 0,
      })),
    };

    await axios.put(`/plan/coordinates/edit/${planId}`, payload);
    emit("complete");
  } catch (error) {
    // handle error, optionally emit error event
  } finally {
    submitting.value = false;
  }
}
</script>
