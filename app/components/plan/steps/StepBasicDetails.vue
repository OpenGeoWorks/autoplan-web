<template>
  <form @submit.prevent="onSubmit" class="space-y-6">
    <div class="space-y-1">
      <label
        for="planName"
        class="field-label"
        >Plan Name <span class="text-red-500">*</span></label
      >
      <input
        id="planName"
        v-model.trim="local.basic.name"
        type="text"
        placeholder="e.g. Cadastral Survey"
        class="field"
        :class="{
          'border-red-500 focus:ring-red-500': submitted && !local.basic.name,
        }"
      />
      <p
        v-if="submitted && !local.basic.name"
        class="text-sm text-red-500 mt-1"
      >
        Name is required.
      </p>
    </div>
    <div class="space-y-1">
      <label
        for="planType"
        class="field-label"
        >Plan Type <span class="text-red-500">*</span></label
      >
      <select
        id="planType"
        v-model="local.basic.type"
        class="field"
        :class="{
          'border-red-500 focus:ring-red-500': submitted && !local.basic.type,
        }"
      >
        <option disabled value="">Select a type</option>
        <option 
          v-for="opt in planTypes" 
          :key="opt.value" 
          :value="opt.value"
          :disabled="opt.disabled"
          :class="{ 'text-gray-400': opt.disabled }"
        >
          {{ opt.label }}
        </option>
      </select>
      <p
        v-if="submitted && !local.basic.type"
        class="text-sm text-red-500 mt-1"
      >
        Type is required.
      </p>
    </div>
    <div class="flex items-center justify-between pt-2">
      <slot name="left" />
      <div class="flex gap-3">
        <button
          type="button"
          @click="$emit('cancel')"
          class="btn btn-sm btn-quiet"
        >
          Cancel
        </button>
        <button
          type="submit"
          :disabled="!local.basic.name || !local.basic.type || props.loading"
          class="btn btn-primary"
        >
          Save & Continue
        </button>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from "vue";

interface BasicData {
  name: string;
  type: string;
}
interface PlanType {
  value: string;
  label: string;
  disabled?: boolean;
}
const props = withDefaults(
  defineProps<{
    modelValue: { basic: BasicData };
    planTypes: PlanType[];
    loading?: boolean;
  }>(),
  { loading: false }
);
const emit = defineEmits(["update:modelValue", "complete", "cancel"]);

const submitted = ref(false);
const local = reactive({ basic: { name: "", type: "" } });

const planTypes = props.planTypes;

watch(
  () => props.modelValue,
  (v) => {
    if (v) Object.assign(local.basic, v.basic);
  },
  { immediate: true, deep: true }
);

function onSubmit() {
  submitted.value = true;
  if (!local.basic.name || !local.basic.type) return;
  emit("update:modelValue", { basic: { ...local.basic } });
  emit("complete");
}
</script>
