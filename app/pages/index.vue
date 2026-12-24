<template>
  <div>
    <section class="wrap pt-12 pb-16 md:pt-20 md:pb-24">
      <div class="grid gap-x-16 gap-y-8 lg:grid-cols-[1.75fr_1fr] lg:items-end">
        <h1 class="display">From beacon coordinates to a finished survey plan</h1>
        <div>
          <p class="lede">
            Import your field data, run the computations, and get the plan drawn
            to scale as a PDF, DXF or DWG. AutoPlan runs in the browser.
          </p>
          <div class="mt-6 flex flex-wrap gap-3">
            <NuxtLink to="/dashboard" class="btn btn-primary">Start a project</NuxtLink>
            <NuxtLink to="/demo" class="btn btn-quiet">Watch the demos</NuxtLink>
          </div>
        </div>
      </div>

      <figure class="mt-12 md:mt-16">
        <div class="overflow-hidden rounded-lg border border-gray-300 bg-white dark:border-slate-600 dark:bg-slate-800">
          <SiteLivePlan />
        </div>
        <figcaption class="mt-3 text-gray-600 dark:text-gray-400">
          Drag a beacon. The bearings, distances and area are recomputed from its
          new coordinates.
        </figcaption>
      </figure>
    </section>

    <section class="border-y border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div class="wrap py-16 md:py-24">
        <h2 class="heading max-w-2xl">Four kinds of plan</h2>
        <p class="lede mt-4">
          Each one has its own steps, from the first import to the title block.
          These are drawn from AutoPlan's sample surveys.
        </p>
        <div class="mt-12 grid gap-x-12 gap-y-14 md:grid-cols-2">
          <article v-for="plan in plans" :key="plan.type">
            <SitePlanFigure :type="plan.type" :label="plan.alt" />
            <h3 class="mt-4 border-t border-gray-300 pt-4 text-xl font-semibold text-gray-900 dark:border-slate-600 dark:text-white">
              {{ plan.title }}
            </h3>
            <p class="mt-1.5 max-w-md text-gray-600 dark:text-gray-400">{{ plan.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="wrap grid gap-x-16 gap-y-12 py-16 md:py-24 lg:grid-cols-[1fr_1.25fr]">
      <div>
        <h2 class="heading">Computations you can check</h2>
        <p class="lede mt-4">
          Run any of these on its own, without starting a plan. Results come back
          as a table you can hold up against your field book.
        </p>
        <dl class="mt-8 divide-y divide-gray-200 border-y border-gray-200 dark:divide-slate-700 dark:border-slate-700">
          <div v-for="c in computations" :key="c.name" class="py-4">
            <dt class="font-semibold text-gray-900 dark:text-white">{{ c.name }}</dt>
            <dd class="mt-0.5 text-gray-600 dark:text-gray-400">{{ c.text }}</dd>
          </div>
        </dl>
      </div>
      <figure class="min-w-0">
        <div class="rounded-lg border border-gray-300 bg-white dark:border-slate-600 dark:bg-slate-800">
          <SiteLevelBook />
        </div>
        <figcaption class="mt-3 text-gray-600 dark:text-gray-400">
          A level run from BM1 to BM2, reduced by height of instrument, with the
          arithmetic check on the last line.
        </figcaption>
      </figure>
    </section>

    <section class="border-y border-gray-200 dark:border-slate-700">
      <div class="wrap grid md:grid-cols-2 md:divide-x md:divide-gray-200 md:dark:divide-slate-700">
        <div class="py-12 md:py-16 md:pr-12">
          <h2 class="text-2xl font-semibold text-gray-900 dark:text-white">What you bring</h2>
          <p class="mt-3 max-w-md text-lg text-gray-600 dark:text-gray-400">
            Coordinates in CSV, TXT or Excel, typed in by hand, or picked up from
            an old DXF or DWG drawing.
          </p>
        </div>
        <div class="border-t border-gray-200 py-12 md:border-t-0 md:py-16 md:pl-12 dark:border-slate-700">
          <h2 class="text-2xl font-semibold text-gray-900 dark:text-white">What you get</h2>
          <p class="mt-3 max-w-md text-lg text-gray-600 dark:text-gray-400">
            A PDF at true scale to print, and a DXF or DWG that holds your real
            coordinates, ready to open in CAD.
          </p>
        </div>
      </div>
    </section>

    <section class="wrap py-16 md:py-24">
      <h2 class="heading">What surveyors have said</h2>
      <div class="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-3">
        <figure v-for="q in quotes" :key="q.name">
          <blockquote class="text-xl leading-snug text-gray-900 dark:text-white">“{{ q.text }}”</blockquote>
          <figcaption class="mt-4 text-gray-600 dark:text-gray-400">
            <span class="font-medium text-gray-900 dark:text-gray-200">{{ q.name }}</span>
            <span v-if="q.role" class="block">{{ q.role }}</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="bg-blue-800 text-white">
      <div class="wrap flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-20">
        <h2 class="max-w-2xl text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
          Try it with a survey you have already drawn
        </h2>
        <NuxtLink to="/dashboard" class="btn shrink-0 bg-white text-blue-800 hover:bg-blue-100">
          Start a project
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({ layout: "website" });

const plans = [
  {
    type: "cadastral",
    title: "Cadastral",
    text: "Define parcels from your beacons. Each side gets its bearing and distance, and each parcel its area.",
    alt: "Three adjoining parcels edged in red with their beacons",
  },
  {
    type: "topographic",
    title: "Topographic",
    text: "Contours from your spot heights, inside the perimeter survey, at the interval you set.",
    alt: "Contour plan of a 4 hectare site with spot heights",
  },
  {
    type: "layout",
    title: "Layout",
    text: "Subdivide a site automatically with plots, roads and open space, or enter a layout you have designed.",
    alt: "Estate layout with 127 plots coloured by land use",
  },
  {
    type: "route",
    title: "Route",
    text: "Alignment and longitudinal section from your chainages and levels, with the vertical scale you choose.",
    alt: "Longitudinal section of a 2 kilometre road with levels and chainages",
  },
] as const;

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
