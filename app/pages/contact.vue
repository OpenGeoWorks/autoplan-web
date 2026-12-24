<template>
  <div class="wrap grid gap-x-20 gap-y-14 py-12 md:py-20 lg:grid-cols-[1.15fr_1fr]">
    <div>
      <h1 class="display">Get in touch</h1>
      <p class="lede mt-5">
        Questions, bug reports and plans that came out wrong are all useful. If
        it is about a plan, include its type and the scale you chose.
      </p>

      <form class="mt-10 max-w-xl space-y-5" @submit.prevent="compose">
        <div>
          <label for="name" class="field-label">Your name</label>
          <input id="name" v-model="form.name" class="field" autocomplete="name" required />
        </div>
        <div>
          <label for="subject" class="field-label">What is it about?</label>
          <select id="subject" v-model="form.subject" class="field" required>
            <option v-for="s in subjects" :key="s">{{ s }}</option>
          </select>
        </div>
        <div>
          <label for="message" class="field-label">Message</label>
          <textarea id="message" v-model="form.message" class="field" rows="7" required />
        </div>
        <button type="submit" class="btn btn-primary">Write the email</button>
        <p class="text-gray-600 dark:text-gray-400">
          This opens your email app with the message filled in, addressed to
          {{ SUPPORT_EMAIL }}.
        </p>
      </form>
    </div>

    <div class="lg:border-l lg:border-gray-200 lg:pl-16 lg:dark:border-slate-700">
      <h2 class="text-2xl font-semibold text-gray-900 dark:text-white">Reach someone directly</h2>
      <ul class="mt-5 space-y-5">
        <li v-for="p in people" :key="p.name">
          <p class="font-medium text-gray-900 dark:text-white">{{ p.name }}</p>
          <p class="text-gray-600 dark:text-gray-400">{{ p.role }}</p>
          <a :href="`mailto:${p.email}`" class="link">{{ p.email }}</a>
        </li>
      </ul>

      <h2 class="mt-14 text-2xl font-semibold text-gray-900 dark:text-white">Common questions</h2>
      <div class="mt-4 divide-y divide-gray-200 border-y border-gray-200 dark:divide-slate-700 dark:border-slate-700">
        <details v-for="q in questions" :key="q.q" class="group py-4">
          <summary class="flex list-none items-center justify-between gap-4 text-lg font-medium text-gray-900 dark:text-white">
            {{ q.q }}
            <RiAddLine class="h-5 w-5 shrink-0 text-gray-500 group-open:rotate-45" />
          </summary>
          <p class="mt-2 text-gray-600 dark:text-gray-400">{{ q.a }}</p>
        </details>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { RiAddLine } from "@remixicon/vue";
import { team } from "~/utils/team";

definePageMeta({ layout: "website" });

const SUPPORT_EMAIL = "support@autoplan.app";

const people = team.slice(0, 3);
const subjects = ["A question", "Something is broken", "A plan came out wrong", "An idea", "Working together"];
const form = reactive({ name: "", subject: subjects[0]!, message: "" });

/** There is no contact endpoint on the API, so hand the message to the email app. */
function compose() {
  const subject = encodeURIComponent(`AutoPlan: ${form.subject}`);
  const body = encodeURIComponent(`${form.message}\n\n${form.name}`);
  window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
}

const questions = [
  {
    q: "How do I start?",
    a: "Sign in with your email or Google account, create a project, then add a plan to it. You can import coordinates straight away.",
  },
  {
    q: "Which files can I import?",
    a: "CSV, TXT and Excel for coordinates. Cadastral plans can also pick up coordinates from a DXF or DWG drawing.",
  },
  {
    q: "Can I use the computations without drawing a plan?",
    a: "Yes. Open a project and go to its Computations tab.",
  },
];

useHead({
  title: "Contact | AutoPlan",
  meta: [{ name: "description", content: "Ask a question, report a problem or reach the AutoPlan team directly." }],
});
</script>
