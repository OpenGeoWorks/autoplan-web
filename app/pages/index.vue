<template>
  <div>
    <SiteLandHero />

    <section class="bg-white py-20 md:py-32 dark:bg-slate-900">
      <div class="wrap">
        <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 class="heading max-w-3xl">Every figure comes from the coordinates</h2>
          <p class="max-w-sm text-xl leading-snug text-gray-600 dark:text-gray-400">
            Drag a beacon on this sample to see the bearings, distances and areas
            change. In AutoPlan, you edit the coordinate table and generate the
            plan again.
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

    <section class="bg-gray-100 py-20 md:py-28 dark:bg-slate-950">
      <div class="wrap"><SiteFileToPlan /></div>
    </section>

    <section id="testimonials" class="bg-white dark:bg-slate-900">
      <div class="wrap grid gap-x-16 gap-y-8 py-20 md:py-28 lg:grid-cols-[1fr_2fr]">
        <h2 class="max-w-[18ch] text-2xl leading-tight font-semibold text-gray-900 md:text-3xl dark:text-white">
          What surveyors say about AutoPlan
        </h2>
        <div class="divide-y divide-gray-200 dark:divide-slate-700">
          <figure
            v-for="q in quotes"
            :key="q.name"
            class="grid gap-x-10 gap-y-3 py-8 first:pt-0 last:pb-0 md:grid-cols-[1.5fr_1fr]"
          >
            <blockquote class="text-2xl leading-snug font-medium text-gray-900 dark:text-white">“{{ q.text }}”</blockquote>
            <figcaption class="leading-snug text-gray-600 md:pt-1.5 dark:text-gray-400">
              <span class="block font-semibold text-gray-900 dark:text-white">{{ q.name }}</span>
              {{ q.role }}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="relative isolate overflow-hidden bg-plan text-white">
      <SitePlanFigure type="layout" label="" aria-hidden="true" class="estate" />
      <div class="wrap py-24 md:py-40">
        <h2 class="mega max-w-[15ch]">Try it on a survey you have already drawn</h2>
        <NuxtLink to="/dashboard" class="btn btn-lg mt-10 bg-white text-plan">Start a project</NuxtLink>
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
    text: "Wow. This is a laudable achievement. Well done.",
    name: "Surv. Zimuzochukwu Nwachukwu",
    role: "Geomatics Professional",
  },
  {
    text: "Very lovely tool. Kudos to Surv Alabi and colleagues.",
    name: "Dr. Chukwuma Okolie",
  },
  {
    text: "Great Innovation!",
    name: "Surv. Suru Whenayon Peter",
    role: "Lecturer, The Federal Polytechnic Ede, Osun State",
  },
];

const title = "AutoPlan: survey computations and plan drawing online";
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

<style scoped>
/* The 127 plot estate from the sample survey, running off the page. */
.estate {
  position: absolute;
  z-index: -1;
  top: 50%;
  right: -28%;
  width: max(80%, 56rem);
  transform: translateY(-50%) rotate(-7deg);
  --verge: rgb(255 255 255 / 0.75);
}
.estate :deep(.plot) {
  fill: none;
  stroke: rgb(255 255 255 / 0.34);
}
.estate :deep(.commercial) {
  fill: rgb(255 255 255 / 0.07);
}
.estate :deep(.school) {
  fill: rgb(255 255 255 / 0.16);
}
@media (max-width: 63.99rem) {
  .estate {
    top: auto;
    right: -14rem;
    bottom: -9rem;
    width: 44rem;
    transform: rotate(-7deg);
    opacity: 0.55;
  }
}
</style>
