<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">Reset Kata Sandi</h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Masukkan detail registrasi Anda untuk mereset kata sandi
        </p>
      </div>

      <BaseCard class="space-y-6">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">
              Alamat Email
            </label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              required
              class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="your@email.com"
            />
          </div>

          <!-- Faculty -->
          <div>
            <label for="faculty" class="block text-sm font-medium text-gray-700"> Fakultas </label>
            <input
              id="faculty"
              v-model="formData.faculty"
              type="text"
              required
              class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="contoh: Teknik"
            />
          </div>

          <!-- Major -->
          <div>
            <label for="major" class="block text-sm font-medium text-gray-700"> Jurusan </label>
            <input
              id="major"
              v-model="formData.major"
              type="text"
              required
              class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="contoh: Informatika"
            />
          </div>

          <!-- Year Enroll -->
          <div>
            <label for="yearEnroll" class="block text-sm font-medium text-gray-700">
              Tahun Masuk
            </label>
            <input
              id="yearEnroll"
              v-model.number="formData.yearEnroll"
              type="number"
              required
              min="2000"
              :max="new Date().getFullYear()"
              class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="contoh: 2020"
            />
          </div>

          <!-- New Password -->
          <div>
            <label for="newPassword" class="block text-sm font-medium text-gray-700">
              Kata Sandi Baru
            </label>
            <input
              id="newPassword"
              v-model="formData.newPassword"
              type="password"
              required
              minlength="8"
              class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Minimum 8 karakter"
            />
          </div>

          <!-- Confirm Password -->
          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="confirmPassword"
              v-model="formData.confirmPassword"
              type="password"
              required
              minlength="8"
              class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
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
            <BaseButton type="submit" :loading="loading" class="w-full">
              Reset Kata Sandi
            </BaseButton>
          </div>
        </form>

        <!-- Back to Login -->
        <div class="text-center">
          <router-link to="/login" class="font-medium text-blue-600 hover:text-blue-500">
            Kembali ke Login
          </router-link>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch } from '@/utils/api'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const formData = ref({
  email: '',
  faculty: '',
  major: '',
  yearEnroll: '',
  newPassword: '',
  confirmPassword: '',
})

const validateForm = () => {
  if (formData.value.newPassword !== formData.value.confirmPassword) {
    errorMessage.value = 'Kata sandi baru dan konfirmasi tidak cocok'
    return false
  }

  if (formData.value.newPassword.length < 8) {
    errorMessage.value = 'Kata sandi harus minimal 8 karakter'
    return false
  }

  if (formData.value.yearEnroll < 2000 || formData.value.yearEnroll > new Date().getFullYear()) {
    errorMessage.value = 'Silakan masukkan tahun masuk yang valid'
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
    const response = await apiFetch('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({
        email: formData.value.email,
        faculty: formData.value.faculty,
        major: formData.value.major,
        year_enroll: formData.value.yearEnroll,
        new_password: formData.value.newPassword,
        confirm_password: formData.value.confirmPassword,
      }),
    })

    if (response.success) {
      successMessage.value =
        'Kata sandi telah berhasil direset. Anda sekarang dapat login dengan kata sandi baru Anda.'

      // Clear form
      formData.value = {
        email: '',
        faculty: '',
        major: '',
        yearEnroll: '',
        newPassword: '',
        confirmPassword: '',
      }

      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/login')
      }, 3000)
    }
  } catch (error) {
    console.error('Reset kata sandi gagal:', error)

    if (error.status === 400) {
      if (error.message?.includes('does not match')) {
        errorMessage.value =
          'Data registrasi tidak cocok dengan catatan kami. Silakan periksa informasi Anda.'
      } else if (error.message?.includes('password')) {
        errorMessage.value = error.message
      } else {
        errorMessage.value = 'Input tidak valid. Silakan periksa semua kolom dan coba lagi.'
      }
    } else if (error.status === 429 || error.code === 'TOO_MANY_REQUESTS') {
      const minutes =
        typeof error.retryAfter === 'number' ? Math.ceil(error.retryAfter / 60) : 30
      errorMessage.value = `Terlalu banyak percobaan gagal. Coba lagi dalam sekitar ${minutes} menit atau hubungi administrator.`
    } else {
      errorMessage.value = 'Terjadi kesalahan. Silakan coba lagi nanti.'
    }
  } finally {
    loading.value = false
  }
}
</script>
