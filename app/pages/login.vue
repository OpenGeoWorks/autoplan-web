<template>
  <AuthShell>
    <h1 class="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
      {{ step === "email" ? "Sign in" : "Check your email" }}
    </h1>
    <p class="mt-2 text-lg text-gray-600 dark:text-gray-400">
      <template v-if="step === 'email'">
        New here? The same steps create your account.
      </template>
      <template v-else>We sent a one-time code to {{ email }}.</template>
    </p>

    <form v-if="step === 'email'" class="mt-8" @submit.prevent="handleEmailSubmit">
      <GoogleSignInButton @success="handleGoogleSuccess" @error="handleGoogleError" />
      <div class="my-6 flex items-center gap-4 text-gray-500 dark:text-gray-400">
        <span class="h-px flex-1 bg-gray-300 dark:bg-slate-600" />
        or use your email
        <span class="h-px flex-1 bg-gray-300 dark:bg-slate-600" />
      </div>
      <label for="email" class="field-label">Email</label>
      <input
        id="email"
        v-model="email"
        type="email"
        autocomplete="email"
        class="field"
        :aria-invalid="Boolean(error)"
      />
      <p v-if="error" role="alert" class="mt-2 font-medium text-red-700 dark:text-red-400">{{ error }}</p>
      <button type="submit" class="btn btn-primary mt-6 w-full" :disabled="loading" :aria-busy="loading">
        {{ loading ? "Sending code" : "Email me a code" }}
      </button>
    </form>

    <form v-else class="mt-8" @submit.prevent="handleOtpSubmit">
      <label for="otp" class="field-label">One-time code</label>
      <input
        id="otp"
        v-model="otp"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        class="field text-lg tracking-widest tabular-nums"
        :aria-invalid="Boolean(error)"
      />
      <p v-if="error" role="alert" class="mt-2 font-medium text-red-700 dark:text-red-400">{{ error }}</p>
      <button type="submit" class="btn btn-primary mt-6 w-full" :disabled="loading" :aria-busy="loading">
        {{ loading ? "Signing in" : "Sign in" }}
      </button>
      <div class="mt-5 flex justify-between">
        <button type="button" class="link" @click="step = 'email'">Use another email</button>
        <button
          type="button"
          class="link disabled:no-underline disabled:opacity-60"
          :disabled="resendLoading || resendCooldown > 0"
          @click="handleResendOtp"
        >
          {{ resendLoading ? "Sending" : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code" }}
        </button>
      </div>
    </form>
  </AuthShell>
</template>

<script lang="ts" setup>
definePageMeta({
  middleware: ["auth"],
});

import { ref, onMounted } from "vue";
import axios from "axios";
import { navigateTo } from "nuxt/app";
import GoogleSignInButton from "~/components/GoogleSignInButton.vue";

const config = useRuntimeConfig();

const toast = useToast();
const email = ref("");
const otp = ref("");
const step = ref<"email" | "otp">("email");
const loading = ref(false);
const resendLoading = ref(false);
const resendCooldown = ref(0);
const error = ref("");
const apiToken = useCookie("api_token");
const refreshToken = useCookie("refresh_token");
const token = useCookie("token");
const user = useCookie("user");

// Check if user is already logged in and redirect to dashboard
onMounted(() => {
  if (apiToken.value && user.value) {
    try {
      const userObj = user.value as any;
      if (userObj && userObj.profile_set === false) {
        navigateTo("/set-profile");
      } else {
        navigateTo("/dashboard");
      }
    } catch (e) {
      apiToken.value = null;
      refreshToken.value = null;
      token.value = null;
      user.value = null;
    }
  }
});

const handleGoogleSuccess = async (credential: string) => {
  loading.value = true;
  error.value = "";

  try {
    const response = await axios.post(
      `${config.public.BASE_URL}/auth/login/google`,
      {
        token: credential,
      }
    );

    apiToken.value = response.data.data.api_token;
    refreshToken.value = response.data.data.refresh_token;
    token.value = response.data.data.token;
    user.value = JSON.stringify(response.data.data.user);

    const userObj = response.data.data.user;
    if (userObj && userObj.profile_set === false) {
      navigateTo("/set-profile");
    } else {
      navigateTo("/dashboard");
    }
  } catch (e: any) {
    error.value = e?.response?.data?.message || "Google sign-in failed.";
    toast.add({
      title: "Google sign-in failed.",
      color: "error",
    });
  } finally {
    loading.value = false;
  }
};

const handleGoogleError = (errorMessage: string) => {
  error.value = errorMessage;
  toast.add({
    title: "Google sign-in error",
    description: errorMessage,
    color: "error",
  });
};

const startResendCooldown = () => {
  resendCooldown.value = 60;
  const timer = setInterval(() => {
    resendCooldown.value--;
    if (resendCooldown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
};

const handleEmailSubmit = async () => {
  error.value = "";
  if (!email.value) {
    error.value = "Enter your email address.";
    return;
  }
  loading.value = true;
  try {
    await axios.post(`${config.public.BASE_URL}/auth/login/otp`, {
      email: email.value,
    });
    step.value = "otp";
    startResendCooldown();
    toast.add({
      title: "Code sent to your email.",
      color: "success",
    });
  } catch (e: any) {
    error.value = e?.response?.data?.message || "The code could not be sent. Try again.";
    toast.add({
      title: "The code could not be sent. Try again.",
      color: "error",
    });
  } finally {
    loading.value = false;
  }
};

const handleOtpSubmit = async () => {
  error.value = "";
  if (!otp.value) {
    error.value = "Enter the code from your email.";
    return;
  }
  loading.value = true;
  try {
    const response = await axios.post(`${config.public.BASE_URL}/auth/login`, {
      email: email.value,
      token: otp.value,
    });

    apiToken.value = response.data.data.api_token;
    refreshToken.value = response.data.data.refresh_token;
    token.value = response.data.data.token;
    user.value = JSON.stringify(response.data.data.user);

    const userObj = response.data.data.user;
    if (userObj && userObj.profile_set === false) {
      navigateTo("/set-profile");
    } else {
      navigateTo("/dashboard");
    }
  } catch (e: any) {
    error.value = e?.response?.data?.message || "Login failed.";
    toast.add({
      title: "Login failed.",
      color: "error",
    });
  } finally {
    loading.value = false;
  }
};

const handleResendOtp = async () => {
  if (resendLoading.value || resendCooldown.value > 0) return;

  error.value = "";
  resendLoading.value = true;
  try {
    await axios.post(`${config.public.BASE_URL}/auth/login/otp`, {
      email: email.value,
    });
    startResendCooldown();
    toast.add({
      title: "New code sent to your email.",
      color: "success",
    });
    // Clear the current OTP input
    otp.value = "";
  } catch (e: any) {
    error.value = e?.response?.data?.message || "The code could not be sent. Try again.";
    toast.add({
      title: "The code could not be sent. Try again.",
      color: "error",
    });
  } finally {
    resendLoading.value = false;
  }
};
</script>

