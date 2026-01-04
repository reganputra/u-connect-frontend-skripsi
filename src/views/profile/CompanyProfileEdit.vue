<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Edit Company Profile</h1>
      <router-link to="/profile">
        <BaseButton variant="secondary" size="sm">Back to Profile</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Company Name (Read-only) -->
        <div>
          <label class="label">Company Name</label>
          <input
            :value="authStore.user?.name"
            type="text"
            class="input bg-gray-50"
            disabled
            readonly
          />
          <p class="text-xs text-gray-500 mt-1">Company name cannot be changed</p>
        </div>

        <!-- Company Description -->
        <div>
          <label class="label">Company Description</label>
          <textarea
            v-model="form.description"
            rows="4"
            class="input"
            placeholder="Tell us about your company..."
          ></textarea>
        </div>

        <!-- Industry -->
        <div>
          <label class="label">Industry</label>
          <input
            v-model="form.industry"
            type="text"
            class="input"
            placeholder="e.g., Technology, Finance, Healthcare"
          />
        </div>

        <!-- Company Size & Founded Year -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">Company Size</label>
            <select v-model="form.companySize" class="input">
              <option value="">Select size</option>
              <option value="1-10">1-10 employees</option>
              <option value="11-50">11-50 employees</option>
              <option value="51-200">51-200 employees</option>
              <option value="201-500">201-500 employees</option>
              <option value="501-1000">501-1000 employees</option>
              <option value="1000+">1000+ employees</option>
            </select>
          </div>
          <div>
            <label class="label">Founded Year</label>
            <input
              v-model.number="form.foundedYear"
              type="number"
              class="input"
              placeholder="e.g., 2010"
              min="1800"
              :max="new Date().getFullYear()"
            />
          </div>
        </div>

        <!-- Website -->
        <div>
          <label class="label">Website</label>
          <input
            v-model="form.website"
            type="url"
            class="input"
            placeholder="https://www.yourcompany.com"
          />
        </div>

        <!-- Location -->
        <div>
          <label class="label">Location / Headquarters</label>
          <input
            v-model="form.location"
            type="text"
            class="input"
            placeholder="e.g., Jakarta, Indonesia"
          />
        </div>

        <!-- Company Logo -->
        <div>
          <label class="label">Company Logo</label>
          <input
            type="file"
            accept="image/*"
            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            @change="handleLogoUpload"
          />
          <div v-if="form.logo" class="mt-3">
            <img :src="form.logo" alt="Company Logo" class="w-32 h-32 object-cover rounded-lg" />
          </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <router-link to="/profile">
            <BaseButton variant="secondary">Cancel</BaseButton>
          </router-link>
          <BaseButton type="submit" variant="primary" :disabled="loading">
            <LoadingSpinner v-if="loading" class="w-5 h-5" />
            <span v-else>Save Changes</span>
          </BaseButton>
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const loading = ref(false)
const form = ref({
  description: '',
  industry: '',
  companySize: '',
  website: '',
  location: '',
  foundedYear: null,
  logo: null,
})

onMounted(() => {
  // Redirect if not company employee
  if (authStore.user?.role !== 'company_employee') {
    router.push('/profile')
    return
  }

  // Load existing company profile data
  const user = userStore.getUserById(authStore.user.id)
  if (user?.companyProfile) {
    form.value = { ...form.value, ...user.companyProfile }
  }
})

const handleLogoUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.logo = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleSubmit = async () => {
  loading.value = true

  try {
    const success = userStore.updateCompanyProfile(authStore.user.id, form.value)

    if (success) {
      alert('Company profile updated successfully!')
      router.push('/profile')
    } else {
      alert('Failed to update company profile')
    }
  } catch (error) {
    alert('An error occurred while updating the profile')
  } finally {
    loading.value = false
  }
}
</script>
