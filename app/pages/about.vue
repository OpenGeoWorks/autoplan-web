<template>
  <div>
    <PageHead title="A final year project that surveyors can actually use" />
    <section class="wrap py-14 md:py-20">
      <div class="grid gap-x-16 gap-y-6 text-xl leading-relaxed text-gray-700 md:grid-cols-2 dark:text-gray-300">
        <p>
          AutoPlan began as B.Sc. research in Surveying &amp; Geoinformatics at the
          University of Lagos. The question was a practical one: why does a
          survey that has already been measured and computed still take so long
          to become a plan?
        </p>
        <p>
          Records are often on paper, the software is expensive and tied to one
          desktop, and there is little to catch a mistyped coordinate before it
          reaches the drawing. AutoPlan keeps the data, the computations and the
          drawing in one place. You can turn a computation into a plan, and when
          a coordinate changes, you correct it and generate the plan again.
        </p>
      </div>
    </section>

    <section class="border-y border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div class="wrap py-16 md:py-24">
        <h2 class="heading">What it handles</h2>
        <dl class="mt-10 border-t border-gray-300 dark:border-slate-600">
          <div
            v-for="item in scope"
            :key="item.name"
            class="grid gap-x-16 gap-y-1 border-b border-gray-200 py-5 md:grid-cols-[1fr_2fr] dark:border-slate-700"
          >
            <dt class="text-lg font-semibold text-gray-900 dark:text-white">{{ item.name }}</dt>
            <dd class="text-lg text-gray-600 dark:text-gray-400">{{ item.text }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="wrap py-16 md:py-24">
      <h2 class="heading">The people behind it</h2>
      <div class="mt-10 grid gap-x-16 gap-y-12 md:grid-cols-2">
        <article v-for="person in team" :key="person.name">
          <h3 class="text-xl font-semibold text-gray-900 dark:text-white">{{ person.name }}</h3>
          <p class="text-gray-600 dark:text-gray-400">{{ person.role }}</p>
          <p v-if="person.detail" class="mt-2 max-w-md text-gray-600 dark:text-gray-400">{{ person.detail }}</p>
          <ul class="mt-3 space-y-1">
            <li><a :href="`mailto:${person.email}`" class="link">{{ person.email }}</a></li>
            <li v-if="person.phone"><a :href="person.phone.href" class="link">{{ person.phone.label }}</a></li>
            <li v-if="person.whatsapp"><a :href="person.whatsapp.href" class="link">{{ person.whatsapp.label }}</a> on WhatsApp</li>
            <li v-if="person.github"><a :href="`https://github.com/${person.github}`" class="link">github.com/{{ person.github }}</a></li>
          </ul>
        </article>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { team } from "~/utils/team";

definePageMeta({ layout: "website" });

const scope = [
  {
    name: "Traverse",
    text: "Forward and back computation, latitudes and departures, closure, and misclosure corrections.",
  },
  {
    name: "Differential levelling",
    text: "Height of instrument and rise and fall, with reduced levels and automatic misclosure correction.",
  },
  {
    name: "Topographic work",
    text: "Spot heights, contours from a TIN or grid, and the contour interval and labels you choose.",
  },
  {
    name: "Route work",
    text: "Chainages, alignment, and longitudinal profiles with separate horizontal and vertical scales.",
  },
  {
    name: "Parcels and layouts",
    text: "Areas, bearings and distances for each parcel, and subdivision of a site into plots, roads and open space.",
  },
];

useHead({
  title: "About | AutoPlan",
  meta: [
    {
      name: "description",
      content:
        "AutoPlan began as B.Sc. research in Surveying & Geoinformatics at the University of Lagos. What it handles, and who built it.",
    },
  ],
});
</script>
