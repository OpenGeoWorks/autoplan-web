<template>
  <div class="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
    <div class="flex flex-col px-6 py-6 sm:px-10">
      <NuxtLink
        to="/"
        class="flex items-center gap-2.5 self-start text-xl font-semibold tracking-tight text-gray-900 dark:text-white"
      >
        <img src="/logo.svg" alt="" class="h-8 w-8" />
        AutoPlan
      </NuxtLink>
      <main class="m-auto w-full max-w-sm py-12">
        <slot />
      </main>
    </div>
    <div
      class="hidden items-center border-l border-gray-200 bg-white p-12 lg:flex dark:border-slate-700 dark:bg-slate-800"
      aria-hidden="true"
    >
      <SitePlanFigure type="topographic" label="" class="mx-auto max-w-2xl" />
    </div>
  </div>
</template>
