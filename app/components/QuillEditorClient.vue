<template>
  <div
    class="quill-wrapper overflow-hidden"
  >
    <component
      :is="QuillEditor"
      v-if="QuillEditor"
      :content="modelValue"
      contentType="html"
      theme="snow"
      :options="quillOptions"
      :placeholder="placeholder"
      class="min-h-[100px]"
      @update:content="handleContentChange"
    />
    <div v-else class="min-h-[100px] flex items-center justify-center">
      <span class="text-gray-500 dark:text-gray-400 text-sm"
        >Loading editor...</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { shallowRef, onMounted } from "vue";

interface Props {
  modelValue: string;
  placeholder?: string;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: "",
});

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

// Dynamic import of QuillEditor
const QuillEditor = shallowRef<any>(null);

onMounted(async () => {
  try {
    const { QuillEditor: QE } = await import("@vueup/vue-quill");
    await import("@vueup/vue-quill/dist/vue-quill.snow.css");
    QuillEditor.value = QE;
  } catch (error) {
    console.error("Failed to load Quill editor:", error);
  }
});

// Handle content changes and emit to parent
function handleContentChange(value: string) {
  emit("update:modelValue", value);
}

// Quill editor options
const quillOptions = {
  modules: {
    toolbar: [["bold", "italic", "underline"], ["clean"]],
  },
  theme: "snow",
};
</script>

<style scoped>
.quill-wrapper {
  border: 1px solid var(--color-gray-300);
  border-radius: var(--radius-md);
  background: var(--sheet);
}

.dark .quill-wrapper {
  border-color: var(--color-slate-600);
  background: var(--color-slate-900);
}

.quill-wrapper :deep(.ql-toolbar) {
  padding: 0.375rem 0.5rem;
  border: 0;
  border-bottom: 1px solid var(--hairline);
}

.quill-wrapper :deep(.ql-container) {
  border: 0;
  font: inherit;
}

.quill-wrapper :deep(.ql-editor) {
  padding: 0.625rem 0.75rem;
  font-size: 1rem;
  color: var(--ink);
}

.quill-wrapper :deep(.ql-editor.ql-blank::before) {
  color: var(--color-gray-500);
  font-style: normal;
}

.dark .quill-wrapper :deep(.ql-stroke) {
  stroke: var(--ink-soft);
}

.dark .quill-wrapper :deep(.ql-fill) {
  fill: var(--ink-soft);
}

.dark .quill-wrapper :deep(.ql-active .ql-stroke) {
  stroke: var(--color-blue-300);
}
</style>
