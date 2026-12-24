<template>
  <AuthShell>
    <h1 class="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">Your name</h1>
    <p class="mt-2 text-lg text-gray-600 dark:text-gray-400">Shown on your account.</p>
    <form class="mt-8 space-y-5" :aria-busy="isFetching" @submit.prevent="handleProfileSubmit">
      <div>
        <label for="first" class="field-label">First name</label>
        <input id="first" v-model="firstName" class="field" autocomplete="given-name" :disabled="isFetching" />
      </div>
      <div>
        <label for="last" class="field-label">Last name</label>
        <input id="last" v-model="lastName" class="field" autocomplete="family-name" :disabled="isFetching" />
      </div>
      <p v-if="error" role="alert" class="font-medium text-red-700 dark:text-red-400">{{ error }}</p>
      <button type="submit" class="btn btn-primary w-full" :disabled="loading || isFetching">
        {{ loading ? "Saving" : "Save" }}
      </button>
    </form>
  </AuthShell>
</template>

<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
});

import { onMounted, ref } from "vue";
import axios from "axios";
const config = useRuntimeConfig();

const toast = useToast();
const firstName = ref("");
const lastName = ref("");
const loading = ref(false);
const error = ref("");
const isFetching = ref(true);
const user = useCookie("user");

// Fetch the user profile on mount and prefill if profile_set is true
onMounted(async () => {
  isFetching.value = true;
  try {
    const resp = await axios.get(
      `${config.public.BASE_URL}/user/profile/fetch`
    );
    const profile = resp?.data?.data;
    if (profile && profile.profile_set) {
      firstName.value = profile.first_name || "";
      lastName.value = profile.last_name || "";
    }
  } catch (err: any) {
    // non-blocking: show a small toast but leave the form usable
    toast.add({ title: "Could not fetch profile.", color: "warning" });
  } finally {
    isFetching.value = false;
  }
});

const handleProfileSubmit = async () => {
  error.value = "";
  if (!firstName.value) {
    error.value = "Enter your first name.";
    return;
  }
  if (!lastName.value) {
    error.value = "Enter your last name.";
    return;
  }

  loading.value = true;
  try {
    const response = await axios.post(
      `${config.public.BASE_URL}/user/profile/set`,
      {
        first_name: firstName.value,
        last_name: lastName.value,
      }
    );
    toast.add({
      title: "Profile saved successfully.",
      color: "success",
    });

    user.value = JSON.stringify(response.data.data);
    navigateTo("/dashboard");
  } catch (e: any) {
    error.value = e?.response?.data?.message || "Failed to save profile.";
    toast.add({
      title: "Failed to save profile.",
      color: "error",
    });
  } finally {
    loading.value = false;
  }
};
</script>

