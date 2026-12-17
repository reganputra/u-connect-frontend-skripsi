<template>
  <div class="max-w-md mx-auto">
    <BaseCard>
      <template #header>
        <h3 class="text-lg font-semibold text-gray-900">Change Password</h3>
      </template>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Current Password -->
        <div>
          <label for="currentPassword" class="block text-sm font-medium text-gray-700">
            Current Password
          </label>
          <input
            id="currentPassword"
            v-model="formData.oldPassword"
            type="password"
            required
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your current password"
          />
        </div>

        <!-- New Password -->
        <div>
          <label for="newPassword" class="block text-sm font-medium text-gray-700">
            New Password
          </label>
          <input
            id="newPassword"
            v-model="formData.newPassword"
            type="password"
            required
            minlength="8"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Minimum 8 characters"
          />
        </div>

        <!-- Confirm New Password -->
        <div>
          <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            v-model="formData.confirmPassword"
            type="password"
            required
            minlength="8"
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Re-enter new password"
          />
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="rounded-md bg-red-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-red-800">
                {{ errorMessage }}
              </h3>
            </div>
          </div>
        </div>

        <!-- Success Message -->
        <div v-if="successMessage" class="rounded-md bg-green-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-green-800">
                {{ successMessage }}
              </h3>
            </div>
          </div>
        </div>

        <!-- Submit Button -->
        <div>
          <BaseButton type="submit" :loading="loading" variant="primary" class="w-full">
            Change Password
          </BaseButton>
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const emit = defineEmits(['success'])

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const formData = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const validateForm = () => {
  if (formData.value.newPassword !== formData.value.confirmPassword) {
    errorMessage.value = 'New password and confirmation do not match'
    return false
  }

  if (formData.value.newPassword.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters long'
    return false
  }

  if (formData.value.oldPassword === formData.value.newPassword) {
    errorMessage.value = 'New password must be different from current password'
    return false
  }

  return true
}

const handleSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) {
    return
  }

  loading.value = true

  try {
    const response = await apiFetch('/api/auth/change-password', {
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify({
        old_password: formData.value.oldPassword,
        new_password: formData.value.newPassword,
        confirm_password: formData.value.confirmPassword,
      }),
    })

    if (response.success) {
      successMessage.value =
        'Password changed successfully! All sessions were revoked — redirecting to login...'

      // Clear form
      formData.value = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      }

      setTimeout(() => {
        emit('success')
      }, 1500)
    }
  } catch (error) {
    console.error('Password change failed:', error)

    if (error.status === 400) {
      errorMessage.value =
        error.message || 'Invalid input. Please check your current password and try again.'
    } else if (error.status === 401) {
      errorMessage.value = 'Your session has expired. Please log in again.'
    } else if (error.status === 429 || error.code === 'TOO_MANY_REQUESTS') {
      errorMessage.value = 'Too many attempts. Please wait a moment and try again.'
    } else {
      errorMessage.value = 'An error occurred. Please try again later.'
    }
  } finally {
    loading.value = false
  }
}
</script>
