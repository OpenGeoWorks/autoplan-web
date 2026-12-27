<template>
  <div class="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
    <div class="flex flex-col px-6 py-6 sm:px-10">
      <NuxtLink
        to="/"
        class="flex items-center gap-2.5 self-start text-xl font-semibold tracking-tight text-gray-900 dark:text-white"
      >
        <img src="/logo.svg?v=2" alt="" class="h-8 w-8" />
        AutoPlan
      </NuxtLink>
      <main class="m-auto w-full max-w-sm py-12">
        <slot />
      </main>
    </div>
    <div
      class="hidden items-center bg-plan p-12 lg:flex"
      aria-hidden="true"
    >
      <div class="mx-auto w-full max-w-2xl bg-[#fbfcfc] p-3 shadow-2xl" style="--ink: #141c22; --ink-soft: #48545d; --sheet: #fbfcfc; --verge: #c5352c">
        <div class="border border-gray-900 p-4"><SitePlanFigure type="topographic" label="" /></div>
      </div>
    </div>
  </div>
</template>
