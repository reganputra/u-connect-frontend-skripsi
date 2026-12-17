<template>
  <div class="max-w-md mx-auto">
    <BaseCard>
      <template #header>
        <h3 class="text-lg font-semibold text-slate-900">Ubah Kata Sandi</h3>
      </template>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Current Password -->
        <div>
          <label for="currentPassword" class="block text-sm font-medium text-slate-700">
            Kata Sandi Saat Ini
          </label>
          <input
            id="currentPassword"
            v-model="formData.oldPassword"
            type="password"
            required
            class="mt-1 block w-full border border-slate-300 rounded-lg shadow-xs py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Masukkan kata sandi saat ini"
          />
        </div>

        <!-- New Password -->
        <div>
          <label for="newPassword" class="block text-sm font-medium text-slate-700">
            Kata Sandi Baru
          </label>
          <input
            id="newPassword"
            v-model="formData.newPassword"
            type="password"
            required
            minlength="8"
            class="mt-1 block w-full border border-slate-300 rounded-lg shadow-xs py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Minimal 8 karakter"
          />
        </div>

        <!-- Confirm New Password -->
        <div>
          <label for="confirmPassword" class="block text-sm font-medium text-slate-700">
            Konfirmasi Kata Sandi Baru
          </label>
          <input
            id="confirmPassword"
            v-model="formData.confirmPassword"
            type="password"
            required
            minlength="8"
            class="mt-1 block w-full border border-slate-300 rounded-lg shadow-xs py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Masukkan ulang kata sandi baru"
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
            Ubah Kata Sandi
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
    errorMessage.value = 'Kata sandi baru dan konfirmasi tidak cocok'
    return false
  }

  if (formData.value.newPassword.length < 8) {
    errorMessage.value = 'Kata sandi minimal harus 8 karakter'
    return false
  }

  if (formData.value.oldPassword === formData.value.newPassword) {
    errorMessage.value = 'Kata sandi baru harus berbeda dari kata sandi saat ini'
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
        'Kata sandi berhasil diubah. Semua sesi telah diakhiri — mengalihkan ke halaman masuk...'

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
        error.message || 'Input tidak valid. Periksa kembali kata sandi saat ini.'
    } else if (error.status === 401) {
      errorMessage.value = 'Sesi Anda telah berakhir. Silakan masuk kembali.'
    } else if (error.status === 429 || error.code === 'TOO_MANY_REQUESTS') {
      errorMessage.value = 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
    } else {
      errorMessage.value = 'Terjadi kesalahan. Silakan coba lagi nanti.'
    }
  } finally {
    loading.value = false
  }
}
</script>
