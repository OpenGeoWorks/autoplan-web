<template>
  <div class="wrap py-12 md:py-20">
    <h1 class="display max-w-3xl">See each workflow, start to finish</h1>
    <p class="lede mt-5">
      Short screen recordings of the computations and the four plan types.
    </p>

    <section class="mt-12 md:mt-16">
      <div class="aspect-video overflow-hidden rounded-lg bg-slate-900">
        <iframe
          class="h-full w-full"
          :src="embedUrl(intro.id)"
          :title="intro.title"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />
      </div>
      <h2 class="mt-5 text-2xl font-semibold text-gray-900 dark:text-white">{{ intro.title }}</h2>
      <p class="mt-1 text-lg text-gray-600 dark:text-gray-400">{{ intro.description }}</p>
    </section>

    <section
      v-for="section in sections"
      :key="section.heading"
      class="mt-16 border-t border-gray-300 pt-10 md:mt-24 dark:border-slate-600"
    >
      <h2 class="heading">{{ section.heading }}</h2>
      <p class="lede mt-3">{{ section.subtitle }}</p>
      <div class="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2">
        <article v-for="video in section.items" :key="video.id">
          <div class="aspect-video overflow-hidden rounded-lg bg-slate-900">
            <iframe
              class="h-full w-full"
              :src="embedUrl(video.id)"
              :title="video.title"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen
            />
          </div>
          <h3 class="mt-4 text-xl font-semibold text-gray-900 dark:text-white">{{ video.title }}</h3>
          <p class="mt-1 text-gray-600 dark:text-gray-400">{{ video.description }}</p>
        </article>
      </div>
    </section>

    <p class="mt-16 text-lg md:mt-24">
      <NuxtLink to="/dashboard" class="btn btn-primary">Start a project</NuxtLink>
    </p>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({
  layout: "website",
});

useHead({
  title: "Demos | AutoPlan",
  meta: [
    {
      name: "description",
      content:
        "Watch demo videos of AutoPlan's survey computations and plan generation workflows.",
    },
  ],
});

// Privacy-enhanced YouTube embed
const embedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}`;

const intro = {
  title: "Introduction to AutoPlan",
  id: "zgSB3-0YNrk",
  description:
    "A quick tour: projects, data import, computations and generating a plan.",
};

const sections = [
  {
    heading: "Survey computations",
    subtitle:
      "Reduce field observations to coordinates and levels.",
    items: [
      {
        title: "Forward Computation",
        id: "Rghuu4Onss0",
        description:
          "Calculate coordinates from bearings and distances, with optional misclosure correction.",
      },
      {
        title: "Traverse Computation",
        id: "-QJXXXkJFGo",
        description:
          "Close a traverse from observed angles and distances and distribute the angular misclosure.",
      },
      {
        title: "Differential Levelling",
        id: "mu2KL9Yeo60",
        description:
          "Reduce levels by height-of-instrument or rise-and-fall, with the arithmetic check and misclosure adjustment.",
      },
    ],
  },
  {
    heading: "Survey plans",
    subtitle:
      "From coordinates and levels to a finished drawing.",
    items: [
      {
        title: "Cadastral Survey Plan",
        id: "0JHWWzD5hiY",
        description:
          "Import beacons, define parcels and generate a cadastral plan.",
      },
      {
        title: "Topographic Survey Plan",
        id: "iZ6lBiDoNGY",
        description:
          "Build a perimeter survey with spot heights and produce contours and a TIN surface.",
      },
      {
        title: "Layout Survey Plan",
        id: "p17h9ccYNOI",
        description:
          "Subdivide a site boundary automatically, or enter a layout you have designed.",
      },
      {
        title: "Route Survey Plan",
        id: "xnksJC-E9eM",
        description:
          "Set out a route with elevation data, alignment and a longitudinal profile.",
      },
    ],
  },
];
</script>
