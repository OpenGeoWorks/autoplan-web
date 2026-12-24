<template>
  <div>
    <SiteLandHero />

    <section class="bg-white py-20 md:py-32 dark:bg-slate-900">
      <div class="wrap">
        <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 class="heading max-w-3xl">Move a beacon and the plan keeps up</h2>
          <p class="max-w-sm text-xl leading-snug text-gray-600 dark:text-gray-400">
            Drag any point on this plan. Bearings, distances and areas come
            straight from the coordinates.
          </p>
        </div>
      </div>
      <div class="wrap mt-10 md:mt-14">
        <div class="overflow-hidden border-y border-gray-900 md:border dark:border-slate-600 dark:bg-slate-800">
          <SiteLivePlan />
        </div>
      </div>
    </section>

    <section class="overflow-hidden bg-gray-100 py-20 md:py-32 dark:bg-slate-950">
      <div class="wrap"><SitePlanSheets /></div>
    </section>

    <section class="bg-white py-20 md:py-32 dark:bg-slate-900">
      <div class="wrap">
        <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 class="heading max-w-3xl">Your field book, reduced and checked</h2>
          <p class="max-w-sm text-xl leading-snug text-gray-600 dark:text-gray-400">
            A level run from BM1 to BM2. Back sights total 8.900 and fore sights
            8.700, so BM2 is 0.200 higher.
          </p>
        </div>
        <div class="mt-12 md:mt-16"><SiteLevelRun /></div>
        <dl class="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="c in computations" :key="c.name">
            <dt class="text-xl font-semibold text-gray-900 dark:text-white">{{ c.name }}</dt>
            <dd class="mt-1.5 text-lg leading-snug text-gray-600 dark:text-gray-400">{{ c.text }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="bg-verge text-white">
      <div class="wrap grid gap-y-14 py-20 md:grid-cols-2 md:gap-x-14 md:py-28">
        <div>
          <h2 class="text-xl font-semibold">Bring any of these</h2>
          <p class="mega mt-4">CSV, TXT, XLSX, DXF, DWG</p>
          <p class="mt-6 max-w-sm text-lg">
            Match up the columns after you choose a file. Old drawings work for
            cadastral plans.
          </p>
        </div>
        <div>
          <h2 class="text-xl font-semibold">Leave with these</h2>
          <p class="mega mt-4">PDF, DXF, DWG</p>
          <p class="mt-6 max-w-sm text-lg">
            Parcels, topography and layouts print at true scale. The CAD files
            hold your real coordinates.
          </p>
        </div>
      </div>
    </section>

    <section class="wrap grid gap-x-16 gap-y-14 py-20 md:py-32 lg:grid-cols-[1.7fr_1fr] lg:items-end">
      <h2 class="sr-only">What surveyors have said</h2>
      <figure>
        <blockquote class="display">“{{ quotes[1]!.text }}”</blockquote>
        <figcaption class="mt-7 text-lg text-gray-600 dark:text-gray-400">
          <span class="font-semibold text-gray-900 dark:text-white">{{ quotes[1]!.name }}</span>, {{ quotes[1]!.role }}
        </figcaption>
      </figure>
      <div class="space-y-10">
        <figure v-for="q in [quotes[2]!, quotes[0]!]" :key="q.name">
          <blockquote class="text-2xl leading-snug font-medium text-gray-900 dark:text-white">“{{ q.text }}”</blockquote>
          <figcaption class="mt-3 text-gray-600 dark:text-gray-400">
            <span class="font-semibold text-gray-900 dark:text-white">{{ q.name }}</span><template v-if="q.role">, {{ q.role }}</template>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="bg-plan text-white">
      <div class="wrap py-20 md:py-28">
        <h2 class="mega max-w-5xl">Try it on a survey you have already drawn</h2>
        <NuxtLink to="/dashboard" class="btn btn-lg mt-10 bg-white text-plan hover:bg-blue-100">Start a project</NuxtLink>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({ layout: "website" });

const computations = [
  { name: "Forward computation", text: "Coordinates from bearings and distances, with optional misclosure correction." },
  { name: "Back computation", text: "Bearings and distances from known coordinates." },
  { name: "Traverse", text: "Observed angles and distances, with the angular misclosure distributed." },
  { name: "Differential levelling", text: "Height of instrument or rise and fall, with the misclosure adjusted." },
];

const quotes = [
  {
    text: "Great Innovation!",
    name: "Surv. Suru Whenayon Peter",
    role: "Lecturer, The Federal Polytechnic Ede, Osun State",
  },
  {
    text: "Wow. This is a laudable achievement. Well done.",
    name: "Surv. Zimuzochukwu Nwachukwu",
    role: "Geomatics Professional",
  },
  {
    text: "Very lovely tool. Kudos to Surv Alabi and colleagues.",
    name: "Dr. Chukwuma Okolie",
  },
];

const title = "AutoPlan: survey computations and plan drawing in the browser";
const description =
  "Import coordinates, run survey computations and draw cadastral, topographic, layout and route plans to scale. Export to PDF, DXF and DWG.";

useHead({
  title,
  meta: [
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
  ],
});
</script>
