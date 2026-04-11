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
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
        <p class="text-gray-600">Join the Alumni Connect community</p>
      </div>

      <BaseCard>
        <form @submit.prevent="handleRegister" class="space-y-4">
          <BaseInput
            id="name"
            v-model="form.name"
            type="text"
            label="Full Name"
            placeholder="John Doe"
            required
            :error="errors.name"
          />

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

          <BaseInput
            id="confirmPassword"
            v-model="form.confirmPassword"
            type="password"
            label="Confirm Password"
            placeholder="••••••••"
            required
            :error="errors.confirmPassword"
          />

          <div class="mb-4">
            <label for="role" class="block text-sm font-medium text-gray-700 mb-2"> Join as </label>
            <select id="role" v-model="form.role" class="input">
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
              <option value="partner">Company Recruiter / Partner</option>
            </select>
          </div>

          <!-- Academic Info (Student/Alumni) -->
          <div v-if="form.role !== 'partner'" class="space-y-4">
            <BaseInput
              id="faculty"
              v-model="form.faculty"
              type="text"
              label="Faculty"
              placeholder="Engineering"
            />
            <div class="grid grid-cols-2 gap-4">
              <BaseInput
                id="major"
                v-model="form.major"
                type="text"
                label="Major"
                placeholder="Computer Science"
              />
              <BaseInput
                id="year_enroll"
                v-model="form.year_enroll"
                type="number"
                label="Year Enrolled"
                placeholder="2020"
              />
            </div>
          </div>

          <!-- Company Info (Partner) -->
          <div v-if="form.role === 'partner'">
            <BaseInput
              id="company_name"
              v-model="form.company_name"
              type="text"
              label="Company Name (Optional)"
              placeholder="Tech Corp"
            />
          </div>

          <BaseButton type="submit" variant="primary" class="w-full" :disabled="loading">
            <LoadingSpinner v-if="loading" class="w-5 h-5" />
            <span v-else>Register</span>
          </BaseButton>
        </form>

        <div class="mt-6 text-center text-sm text-gray-600">
          <p>
            Already have an account?
            <router-link to="/login" class="text-blue-600 hover:text-blue-700 font-medium">
              Sign in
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
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'student',
  faculty: '',
  major: '',
  year_enroll: '',
  company_name: '',
})

const errors = ref({})
const loading = ref(false)

const handleRegister = async () => {
  errors.value = {}

  if (form.value.password !== form.value.confirmPassword) {
    errors.value.confirmPassword = 'Passwords do not match'
    return
  }

  loading.value = true

  try {
    await authStore.register({
      name: form.value.name,
      email: form.value.email,
      password: form.value.password,
      role: form.value.role,
      faculty: form.value.role !== 'partner' ? form.value.faculty : undefined,
      major: form.value.role !== 'partner' ? form.value.major : undefined,
      year_enroll: form.value.role !== 'partner' ? parseInt(form.value.year_enroll) : undefined,
      company_name: form.value.role === 'partner' ? form.value.company_name : undefined,
    })
    // After successful registration, usually redirect to login to sign in
    router.push('/login')
  } catch (error) {
    errors.value.email = 'Registration failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
