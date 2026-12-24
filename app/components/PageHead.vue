<template>
  <div class="bg-plan text-white">
    <div class="wrap pt-32 pb-12 md:pt-44 md:pb-16">
      <h1 class="mega max-w-5xl">{{ title }}</h1>
      <p v-if="$slots.default" class="mt-6 max-w-2xl text-xl leading-snug text-white/85"><slot /></p>
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{ title: string }>();
</script>
