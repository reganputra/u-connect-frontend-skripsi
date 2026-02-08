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

          <div class="mb-4">
            <label for="role" class="block text-sm font-medium text-gray-700 mb-2">
              Login as
            </label>
            <select id="role" v-model="form.role" class="input">
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
              <option value="company_employee">Company Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <BaseButton type="submit" variant="primary" class="w-full" :disabled="loading">
            <LoadingSpinner v-if="loading" class="w-5 h-5" />
            <span v-else>Sign In</span>
          </BaseButton>
        </form>

        <div class="mt-6 text-center text-sm text-gray-600">
          <p class="mb-2">
            Don't have an account?
            <router-link to="/register" class="text-blue-600 hover:text-blue-700 font-medium">
              Create account
            </router-link>
          </p>
          <p>Demo credentials: Use any email with the role selector above</p>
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
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  email: '',
  password: '',
  role: 'student',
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
    errors.value.email = 'Invalid credentials'
  } finally {
    loading.value = false
  }
}
</script>
