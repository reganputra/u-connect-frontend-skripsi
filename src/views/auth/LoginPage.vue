<template>
  <div
    class="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4"
  >
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div
          class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl mb-4"
        >
          <span class="text-white font-bold text-2xl">AC</span>
        </div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
        <p class="text-gray-600">Sign in to your Alumni Connect account</p>
      </div>

      <BaseCard>
        <form @submit.prevent="handleLogin" class="space-y-4">
          <BaseInput
            id="email"
            v-model="form.email"
            type="email"
            label="Email"
            placeholder="your.email@example.com"
            required
            :error="errors.email"
          />

          <BaseInput
            id="password"
            v-model="form.password"
            type="password"
            label="Password"
            placeholder="••••••••"
            required
            :error="errors.password"
          />

          <!-- Form-level error (e.g. deactivated account) -->
          <div
            v-if="errors.form"
            class="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700"
          >
            <svg
              class="w-5 h-5 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            {{ errors.form }}
          </div>

          <BaseButton type="submit" variant="primary" class="w-full" :loading="loading">
            Sign In
          </BaseButton>
        </form>

        <div class="mt-6 text-center text-sm text-gray-600">
          <p class="mb-2">
            Don't have an account?
            <router-link to="/register" class="text-blue-600 hover:text-blue-700 font-medium">
              Create account
            </router-link>
          </p>
          <p>
            <router-link
              to="/forgot-password"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              Forgot your password?
            </router-link>
          </p>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  email: '',
  password: '',
})

const errors = ref({})
const loading = ref(false)

const handleLogin = async () => {
  errors.value = {}
  loading.value = true

  try {
    await authStore.login(form.value)
    router.push('/feed')
  } catch (error) {
    // Show the real error message (e.g. deactivated account), fall back to generic for auth failures
    const msg = error?.message
    if (msg && error?.status !== 401) {
      errors.value.form = msg
    } else {
      errors.value.email = 'Invalid credentials. Please check your email and password.'
    }
  } finally {
    loading.value = false
  }
}
</script>
