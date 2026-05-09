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
        <!-- Company Name -->
        <div>
          <label class="label">Company Name</label>
          <div v-if="hasCompanyName" class="flex gap-2 items-center">
            <input
              :value="
                userStore.companyProfile?.CompanyName ||
                userStore.companyProfile?.company_name ||
                userStore.companyProfile?.Name ||
                userStore.companyProfile?.name ||
                authStore.user?.companyName ||
                authStore.user?.company_name
              "
              type="text"
              class="input bg-gray-50 text-gray-500 w-full"
              disabled
              readonly
            />
            <BaseButton type="button" variant="secondary" @click="showAffiliationModal = true"
              >Change</BaseButton
            >
          </div>
          <input
            v-else
            v-model="form.companyName"
            type="text"
            class="input focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g. Acme Corp"
            required
          />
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

        <!-- Company Size -->
        <div>
          <label class="label">Company Size (Employees)</label>
          <input
            v-model.number="form.companySize"
            type="number"
            class="input"
            placeholder="e.g. 150"
            min="1"
          />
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

        <!-- Actions -->
        <div class="flex items-center justify-between pt-4 border-t border-gray-200">
          <BaseButton
            type="button"
            variant="danger"
            @click="showDeleteModal = true"
            :disabled="loading"
          >
            Delete Profile
          </BaseButton>
          <div class="flex gap-3">
            <router-link to="/profile">
              <BaseButton variant="secondary">Cancel</BaseButton>
            </router-link>
            <BaseButton type="submit" variant="primary" :loading="loading">
              Save Changes
            </BaseButton>
          </div>
        </div>
      </form>
    </BaseCard>

    <!-- Delete Confirmation Modal -->
    <BaseModal v-model="showDeleteModal" @close="showDeleteModal = false">
      <template #title> Delete Company Profile </template>
      <div class="py-4">
        <p class="text-gray-600">
          Are you sure you want to delete this company profile? This action cannot be undone.
        </p>
      </div>
      <div class="flex justify-end gap-3">
        <BaseButton variant="secondary" @click="showDeleteModal = false" :disabled="loading">
          Cancel
        </BaseButton>
        <BaseButton variant="danger" @click="handleDelete" :disabled="loading">
          <template v-if="loading">Deleting...</template>
          <template v-else>Confirm Delete</template>
        </BaseButton>
      </div>
    </BaseModal>

    <!-- Change Affiliation Modal -->
    <BaseModal v-model="showAffiliationModal" @close="showAffiliationModal = false">
      <template #title> Change Company Affiliation </template>
      <form @submit.prevent="handleChangeAffiliation">
        <div class="py-4 space-y-4">
          <p class="text-gray-600 text-sm">
            Changing your affiliation links your partner account to a different company profile. If
            the target company doesn't exist, a pristine profile will be securely initialized.
          </p>
          <div>
            <label class="label">New Company Name</label>
            <input
              v-model="targetCompanyName"
              type="text"
              class="input"
              placeholder="e.g. PT Baru Nusantara"
              required
            />
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <BaseButton
            type="button"
            variant="secondary"
            @click="showAffiliationModal = false"
            :disabled="affiliationLoading"
          >
            Cancel
          </BaseButton>
          <BaseButton type="submit" variant="primary" :disabled="affiliationLoading">
            <template v-if="affiliationLoading">Switching...</template>
            <template v-else>Confirm Changes</template>
          </BaseButton>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { showAlert } from '@/utils/alert.js'

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const loading = ref(false)
const affiliationLoading = ref(false)
const showDeleteModal = ref(false)
const showAffiliationModal = ref(false)
const targetCompanyName = ref('')

const hasCompanyName = computed(() => {
  return !!(
    userStore.companyProfile?.CompanyName ||
    userStore.companyProfile?.company_name ||
    userStore.companyProfile?.Name ||
    userStore.companyProfile?.name ||
    authStore.user?.companyName ||
    authStore.user?.company_name
  )
})

const form = ref({
  companyName: '',
  description: '',
  industry: '',
  companySize: '',
  website: '',
  location: '',
})

onMounted(async () => {
  if (authStore.user?.role !== 'partner') {
    router.push('/profile')
    return
  }

  const cp = await userStore.fetchCompanyProfile()
  if (cp) {
    form.value = {
      ...form.value,
      companyName:
        cp.CompanyName ||
        cp.company_name ||
        cp.Name ||
        cp.name ||
        authStore.user?.company_name ||
        authStore.user?.companyName ||
        '',
      description: cp.Description || cp.description || '',
      industry: cp.IndustryType || cp.industry_type || '',
      companySize: cp.EmployeeSize || cp.employee_size || '',
      website: cp.WebsiteURL || cp.WebsiteUrl || cp.website_url || '',
      location: cp.Location || cp.location || '',
    }
  }
})

const handleSubmit = async () => {
  loading.value = true
  try {
    const payload = {
      description: form.value.description,
      industry_type: form.value.industry,
      location: form.value.location,
      employee_size: parseInt(form.value.companySize) || null,
      website_url: form.value.website,
    }

    if (!hasCompanyName.value && form.value.companyName) {
      payload.company_name = form.value.companyName
    }

    await userStore.updateCompanyProfile(payload)
    showAlert('Company profile updated successfully!', 'Success')
    router.push('/profile')
  } catch (error) {
    console.error(error)
    showAlert('An error occurred while updating the profile', 'Error')
  } finally {
    loading.value = false
  }
}

const handleDelete = async () => {
  loading.value = true
  try {
    await userStore.deleteCompanyProfile()
    showAlert('Company profile deleted successfully!', 'Success')
    showDeleteModal.value = false
    router.push('/profile')
  } catch (error) {
    console.error(error)
    showAlert('An error occurred while deleting the profile', 'Error')
  } finally {
    loading.value = false
  }
}

const handleChangeAffiliation = async () => {
  if (!targetCompanyName.value) return
  affiliationLoading.value = true
  try {
    const res = await userStore.changeCompanyAffiliation(targetCompanyName.value)
    showAlert(`Successfully affiliated with ${targetCompanyName.value}`, 'Success')
    showAffiliationModal.value = false
    targetCompanyName.value = ''

    // dynamically drop the updated keys locally into form bindings
    const cp = userStore.companyProfile
    if (cp) {
      form.value = {
        ...form.value,
        companyName: cp.CompanyName || cp.company_name || cp.Name || cp.name || '',
        description: cp.Description || cp.description || '',
        industry: cp.IndustryType || cp.industry_type || '',
        companySize: cp.EmployeeSize || cp.employee_size || '',
        website: cp.WebsiteURL || cp.WebsiteUrl || cp.website_url || '',
        location: cp.Location || cp.location || '',
      }
    }
  } catch (error) {
    console.error(error)
    showAlert(
      'An error occurred while attempting to completely switch company affiliations',
      'Error',
    )
  } finally {
    affiliationLoading.value = false
  }
}
</script>
