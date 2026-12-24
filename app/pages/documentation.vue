<template>
  <div>
  <PageHead title="Documentation">
    How to get from field data to a finished plan, and what each step expects
    from you.
  </PageHead>
  <div class="wrap grid gap-x-16 py-12 md:py-20 lg:grid-cols-[14rem_minmax(0,1fr)]">
    <aside class="hidden lg:block">
      <nav class="sticky top-8" aria-label="On this page">
        <ul class="space-y-2.5">
          <li v-for="s in sections" :key="s.id">
            <a :href="`#${s.id}`" class="text-gray-600 hover:text-gray-900 hover:underline dark:text-gray-400 dark:hover:text-white" @click.prevent="go(s.id)">
              {{ s.title }}
            </a>
          </li>
        </ul>
      </nav>
    </aside>

    <article class="docs">

      <section id="start">
        <h2>Getting started</h2>
        <p>
          Sign in with Google, or with your email and the one-time code we send
          you. The first time, you will be asked for your name. After that you
          land on your projects.
        </p>
        <p>
          A <strong>project</strong> holds everything for one job. Inside it you
          can create any number of <strong>plans</strong>, and run
          <strong>computations</strong> that you want to keep without drawing
          anything.
        </p>
        <h3>Project status</h3>
        <p>Status is for your own tracking. You can filter the project list by it.</p>
        <table>
          <tbody>
            <tr v-for="s in statuses" :key="s[0]"><th scope="row">{{ s[0] }}</th><td>{{ s[1] }}</td></tr>
          </tbody>
        </table>
      </section>

      <section id="files">
        <h2>Preparing your data</h2>
        <p>
          Import CSV, TXT or Excel files, or type the values in. Coordinates need
          a point name, an easting and a northing in metres. If your columns are
          in a different order, you can match them up after choosing the file.
        </p>
        <table>
          <thead><tr><th>GCP_Name</th><th>Easting</th><th>Northing</th></tr></thead>
          <tbody>
            <tr><td>SBD 1201</td><td>538420.000</td><td>729310.000</td></tr>
            <tr><td>SBD 1202</td><td>538462.315</td><td>729316.842</td></tr>
            <tr><td>SBD 1203</td><td>538508.774</td><td>729321.235</td></tr>
          </tbody>
        </table>
        <p>
          For cadastral plans you can also import a DXF or DWG and choose which
          outlines to bring in.
        </p>
        <p>
          The origin you pick, such as a UTM zone, is printed on the plan. It does
          not convert your coordinates, so import them in the system you want the
          plan to use.
        </p>
      </section>

      <section id="plans">
        <h2>Creating a plan</h2>
        <p>
          Choose the plan type first, because it decides the steps. Your progress
          is saved as you complete each one.
        </p>
        <div v-for="p in planSteps" :key="p.type">
          <h3>{{ p.type }}</h3>
          <ol><li v-for="s in p.steps" :key="s">{{ s }}</li></ol>
        </div>
        <h3>Scale and paper</h3>
        <p>
          Cadastral, topographic and layout plans are plotted at the scale you
          choose, with text sized to read properly at that scale. If the survey
          does not fit the sheet, AutoPlan moves to the next standard scale and
          states the one it used in the title block. A route profile is fitted to
          its sheet, because it has separate horizontal and vertical scales.
        </p>
        <h3>Tables on the plan</h3>
        <p>
          You can print a bearing and distance table, a coordinate table, or both,
          on any plan except a route.
        </p>
      </section>

      <section id="computations">
        <h2>Computations</h2>
        <p>Open a project and go to its Computations tab. Results can be saved to the project, or turned into a plan.</p>
        <dl>
          <template v-for="c in computations" :key="c[0]"><dt>{{ c[0] }}</dt><dd>{{ c[1] }}</dd></template>
        </dl>
      </section>

      <section id="questions">
        <h2>Questions</h2>
        <template v-for="q in questions" :key="q[0]"><h3>{{ q[0] }}</h3><p>{{ q[1] }}</p></template>
        <p>
          Anything else? <NuxtLink to="/contact" class="link">Get in touch</NuxtLink>, or
          <NuxtLink to="/demo" class="link">watch the demos</NuxtLink>.
        </p>
      </section>
    </article>
  </div>
  </div>
</template>

<script lang="ts" setup>
definePageMeta({ layout: "website" });

const sections = [
  { id: "start", title: "Getting started" },
  { id: "files", title: "Preparing your data" },
  { id: "plans", title: "Creating a plan" },
  { id: "computations", title: "Computations" },
  { id: "questions", title: "Questions" },
];

const statuses = [
  ["Draft", "Set up, no work yet"],
  ["In Progress", "Work has started"],
  ["Field Work Completed", "All the data has been collected"],
  ["Computed", "Calculations are done"],
  ["Plan Prepared", "The drawing is ready"],
  ["Completed", "Nothing left to do"],
];

const planSteps = [
  { type: "Cadastral", steps: ["Coordinate table", "Parcel table: list the beacons of each parcel in order", "Computations", "Drawing: check the parcels on the map", "Plan embellishment: title, scale, beacon type and page size", "Report"] },
  { type: "Topographic", steps: ["Perimeter survey", "Spot heights", "Topo settings: contour interval and what to show", "Drawing", "Plan embellishment", "Report"] },
  { type: "Layout", steps: ["Site boundary", "Layout design: generate the subdivision or enter your own", "Drawing", "Plan embellishment", "Report"] },
  { type: "Route", steps: ["Elevation data", "Route alignment", "Drawing", "Longitudinal profile", "Plan embellishment", "Report"] },
];

const computations = [
  ["Forward computation", "Coordinates from bearings and distances, with optional misclosure correction."],
  ["Back computation", "Bearings and distances from known coordinates."],
  ["Traverse computation", "Closes a traverse from observed angles and distances and distributes the angular misclosure."],
  ["Differential levelling", "Reduces levels by height of instrument or rise and fall, with the arithmetic check and misclosure adjustment."],
];

const questions = [
  ["Who can see my projects?", "Only you. Projects and plans belong to your account."],
  ["Can I share a project with a colleague?", "Not yet. Each account keeps its own projects, but you can send the exported PDF, DXF or DWG to anyone."],
];

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

useHead({
  title: "Documentation | AutoPlan",
  meta: [{ name: "description", content: "How to prepare survey data, create cadastral, topographic, layout and route plans, and run computations in AutoPlan." }],
});
</script>

<style scoped>
.docs {
  font-size: 1.125rem;
  line-height: 1.65;
  color: var(--ink-soft);
}
.docs section {
  margin-top: 4rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--hairline);
}
.docs section:first-child {
  margin-top: 0;
  padding-top: 0;
  border-top: 0;
}
.docs section > :not(table),
.docs section > div > * {
  max-width: 42rem;
}
.docs h2 {
  font-family: var(--font-display);
  font-size: 2.75rem;
  font-weight: 600;
  line-height: 1;
  color: var(--ink);
}
.docs h3 {
  margin-top: 2rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--ink);
}
.docs section p {
  margin-top: 1rem;
}
.docs h3 + p {
  margin-top: 0.375rem;
}
.docs strong,
.docs dt {
  font-weight: 600;
  color: var(--ink);
}
.docs ol {
  margin-top: 0.5rem;
  padding-left: 1.4rem;
  list-style: decimal;
}
.docs ol li {
  padding-block: 0.2rem;
}
.docs dt {
  margin-top: 1.25rem;
}
.docs table {
  margin-top: 1.25rem;
  width: 100%;
  max-width: 42rem;
  font-size: 1rem;
}
.docs tr {
  border-bottom: 1px solid var(--hairline);
}
.docs th {
  padding: 0.6rem 1rem 0.6rem 0;
  font-weight: 600;
  text-align: left;
  color: var(--ink);
}
.docs td {
  padding: 0.6rem 1rem 0.6rem 0;
}
</style>
