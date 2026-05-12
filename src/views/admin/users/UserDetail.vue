<template>
  <div class="space-y-6">
    <!-- Back -->
    <router-link
      to="/admin/users"
      class="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-800 gap-1"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
      Back to Users
    </router-link>

    <!-- Skeleton -->
    <div v-if="adminStore.loading" class="space-y-4 animate-pulse">
      <div class="h-8 bg-gray-200 rounded w-48"></div>
      <div class="h-48 bg-gray-100 rounded-xl"></div>
    </div>

    <!-- Error -->
    <div
      v-else-if="adminStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700"
    >
      ⚠️ {{ adminStore.error }}
    </div>

    <!-- Content -->
    <template v-else-if="user">
      <!-- Profile Card -->
      <BaseCard>
        <div class="flex flex-col md:flex-row gap-6 items-start">
          <!-- Avatar -->
          <div class="shrink-0">
            <img
              v-if="user.Profile?.ProfilePicture"
              :src="user.Profile.ProfilePicture"
              :alt="user.Name"
              class="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
            />
            <div
              v-else
              class="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-3xl font-bold shadow-md"
            >
              {{ user.Name?.charAt(0) || '?' }}
            </div>
          </div>

          <!-- Info -->
          <div class="flex-1">
            <div class="flex flex-wrap justify-between items-start gap-4">
              <div>
                <h1 class="text-2xl font-bold text-gray-900">{{ user.Name }}</h1>
                <p class="text-gray-500">{{ user.Email }}</p>
                <div class="flex items-center gap-2 mt-2">
                  <span class="badge badge-primary capitalize">{{ user.Role }}</span>
                  <span
                    :class="['badge', user.IsActive !== false ? 'badge-success' : 'badge-danger']"
                  >
                    {{ user.IsActive !== false ? 'Active' : 'Inactive' }}
                  </span>
                </div>
                <p class="text-xs text-gray-400 mt-2">
                  Joined
                  {{
                    user.CreatedAt
                      ? new Date(user.CreatedAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : '—'
                  }}
                </p>
              </div>

              <!-- Actions -->
              <div class="flex flex-col gap-2 min-w-40">
                <!-- Role Change -->
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Change Role</label>
                  <select v-model="newRole" class="input py-1.5 px-2 text-sm w-full">
                    <option value="student">student</option>
                    <option value="alumni">alumni</option>
                    <option value="partner">partner</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
                <BaseButton
                  size="sm"
                  variant="primary"
                  :disabled="newRole === user.Role || actionLoading"
                  @click="handleRoleChange"
                  :loading="actionLoading"
                >
                  Update Role
                </BaseButton>
                <BaseButton
                  v-if="user.IsActive !== false"
                  size="sm"
                  variant="danger"
                  :disabled="actionLoading"
                  @click="handleToggleStatus(false)"
                  >Deactivate User</BaseButton
                >
                <BaseButton
                  v-else
                  size="sm"
                  variant="success"
                  :disabled="actionLoading"
                  @click="handleToggleStatus(true)"
                  >Activate User</BaseButton
                >
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Profile Details -->
      <BaseCard v-if="user.Profile">
        <template #header>
          <div class="flex justify-between items-center">
            <h2 class="text-lg font-semibold">Profile Details</h2>
            <BaseButton
              size="sm"
              :variant="editMode ? 'primary' : 'secondary'"
              @click="toggleEditMode"
            >
              {{ editMode ? 'Save Changes' : 'Edit Profile' }}
            </BaseButton>
          </div>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <!-- Bio -->
          <div class="md:col-span-2">
            <p class="font-medium text-gray-700 mb-1">Bio</p>
            <textarea
              v-if="editMode"
              v-model="editableProfile.bio"
              class="input w-full h-20 resize-none"
              placeholder="Add a bio..."
            />
            <p v-else class="text-gray-600">{{ user.Profile.Bio || 'No bio provided' }}</p>
          </div>

          <!-- Location -->
          <div>
            <p class="font-medium text-gray-700 mb-1">Location</p>
            <input
              v-if="editMode"
              v-model="editableProfile.location"
              type="text"
              class="input w-full"
              placeholder="City, Country"
            />
            <p v-else class="text-gray-600">
              {{ user.Profile.Location || 'No location provided' }}
            </p>
          </div>

          <!-- Position -->
          <div>
            <p class="font-medium text-gray-700 mb-1">Position</p>
            <input
              v-if="editMode"
              v-model="editableProfile.position"
              type="text"
              class="input w-full"
              placeholder="Job title"
            />
            <p v-else class="text-gray-600">
              {{ user.Profile.Position || 'No position provided' }}
            </p>
          </div>

          <!-- Company -->
          <div>
            <p class="font-medium text-gray-700 mb-1">Company</p>
            <input
              v-if="editMode"
              v-model="editableProfile.company_name"
              type="text"
              class="input w-full"
              placeholder="Company name"
            />
            <p v-else class="text-gray-600">
              {{ user.Profile.CompanyName || 'No company provided' }}
            </p>
          </div>

          <!-- Industry -->
          <div>
            <p class="font-medium text-gray-700 mb-1">Industry</p>
            <input
              v-if="editMode"
              v-model="editableProfile.industry_name"
              type="text"
              class="input w-full"
              placeholder="Industry name"
            />
            <p v-else class="text-gray-600">
              {{ user.Profile.IndustryName || 'No industry provided' }}
            </p>
          </div>

          <!-- Industry Type -->
          <div>
            <p class="font-medium text-gray-700 mb-1">Industry Type</p>
            <input
              v-if="editMode"
              v-model="editableProfile.industry_type"
              type="text"
              class="input w-full"
              placeholder="e.g., B2B, B2C, SaaS"
            />
            <p v-else class="text-gray-600">
              {{ user.Profile.IndustryType || 'Not specified' }}
            </p>
          </div>

          <!-- Skills -->
          <div class="md:col-span-2">
            <p class="font-medium text-gray-700 mb-1">Skills</p>
            <input
              v-if="editMode"
              v-model="editableProfile.skills"
              type="text"
              class="input w-full"
              placeholder="Comma-separated skills (e.g., JavaScript, Python, Leadership)"
            />
            <div v-else class="flex flex-wrap gap-1">
              <span
                v-for="s in (user.Profile.Skills || '').split(',').filter((s) => s.trim())"
                :key="s"
                class="badge badge-primary text-xs"
                >{{ s.trim() }}</span
              >
              <span v-if="!user.Profile.Skills" class="text-gray-400">No skills listed</span>
            </div>
          </div>

          <!-- Interests -->
          <div class="md:col-span-2">
            <p class="font-medium text-gray-700 mb-1">Interests</p>
            <input
              v-if="editMode"
              v-model="editableProfile.interests"
              type="text"
              class="input w-full"
              placeholder="Comma-separated interests (e.g., Web Development, AI, Mentoring)"
            />
            <div v-else class="flex flex-wrap gap-1">
              <span
                v-for="i in (user.Profile.Interests || '').split(',').filter((i) => i.trim())"
                :key="i"
                class="badge bg-gray-100 text-gray-700 text-xs"
                >{{ i.trim() }}</span
              >
              <span v-if="!user.Profile.Interests" class="text-gray-400">No interests listed</span>
            </div>
          </div>

          <!-- Career Interests (students only) -->
          <div v-if="user.Role === 'student'" class="md:col-span-2">
            <p class="font-medium text-gray-700 mb-1">Career Interests</p>
            <input
              v-if="editMode"
              v-model="editableProfile.career_interests"
              type="text"
              class="input w-full"
              placeholder="Comma-separated career interests (e.g., Data Scientist, Backend Developer)"
            />
            <div v-else class="flex flex-wrap gap-1">
              <span
                v-for="c in (user.Profile.CareerInterests || '').split(',').filter((c) => c.trim())"
                :key="c"
                class="badge bg-purple-100 text-purple-700 text-xs"
                >{{ c.trim() }}</span
              >
            </div>
          </div>

          <!-- Mentor Quota -->
          <div>
            <p class="font-medium text-gray-700 mb-1">Mentor Quota</p>
            <input
              v-if="editMode"
              v-model.number="editableProfile.mentor_quota"
              type="number"
              min="0"
              class="input w-full"
              placeholder="Number of mentees"
            />
            <p v-else class="text-gray-600">{{ user.Profile.MentorQuota || 'Not set' }}</p>
          </div>

          <!-- Mentor Description -->
          <div class="md:col-span-2">
            <p class="font-medium text-gray-700 mb-1">Mentor Bio</p>
            <textarea
              v-if="editMode"
              v-model="editableProfile.mentor_description"
              class="input w-full h-20 resize-none"
              placeholder="Describe your mentoring approach..."
            />
            <p v-else class="text-gray-600">
              {{ user.Profile.MentorDescription || 'No mentor bio provided' }}
            </p>
          </div>
        </div>
      </BaseCard>

      <!-- Professional Experience -->
      <BaseCard v-if="user.Profile">
        <template #header>
          <div class="flex justify-between items-center">
            <h2 class="text-lg font-semibold">Professional Experience</h2>
            <BaseButton size="sm" variant="primary" @click="showAddExperienceModal = true">
              Add Experience
            </BaseButton>
          </div>
        </template>

        <div
          v-if="user.Profile.Experiences && user.Profile.Experiences.length > 0"
          class="space-y-4"
        >
          <div
            v-for="exp in user.Profile.Experiences"
            :key="exp.ID"
            class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div class="flex justify-between items-start">
              <div class="flex-1">
                <h3 class="font-semibold text-gray-900">{{ exp.Position }}</h3>
                <p class="text-gray-700 font-medium">{{ exp.CompanyName }}</p>
                <p class="text-sm text-gray-600">
                  {{ exp.StartYear }} - {{ exp.EndYear || 'Present' }}
                </p>
                <p v-if="exp.Description" class="text-gray-600 mt-2">{{ exp.Description }}</p>
              </div>
              <div class="flex gap-2 ml-4">
                <BaseButton size="sm" variant="outline" @click="editExperience(exp)">
                  Edit
                </BaseButton>
                <BaseButton size="sm" variant="danger" @click="deleteExperience(exp.ID)">
                  Delete
                </BaseButton>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-8 text-gray-400">
          No professional experience added yet.
        </div>
      </BaseCard>

      <div v-else class="p-4 bg-gray-50 rounded-lg text-gray-400 text-sm text-center">
        This user has not set up a profile yet.
      </div>
    </template>

    <div v-else class="text-center py-16 text-gray-400">User not found.</div>

    <!-- Experience Modal -->
    <div
      v-if="showAddExperienceModal || showEditExperienceModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closeExperienceModal"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4" @click.stop>
        <h3 class="text-lg font-semibold mb-4">
          {{ showEditExperienceModal ? 'Edit Experience' : 'Add Experience' }}
        </h3>

        <div class="space-y-4">
          <!-- Company Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input
              v-model="experienceForm.company_name"
              type="text"
              class="input w-full"
              placeholder="e.g., Google"
              required
            />
          </div>

          <!-- Position -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Position</label>
            <input
              v-model="experienceForm.position"
              type="text"
              class="input w-full"
              placeholder="e.g., Software Engineer"
              required
            />
          </div>

          <!-- Start Year -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Start Year</label>
            <input
              v-model.number="experienceForm.start_year"
              type="number"
              min="1950"
              :max="new Date().getFullYear()"
              class="input w-full"
              placeholder="e.g., 2020"
              required
            />
          </div>

          <!-- End Year -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">End Year</label>
            <input
              v-model.number="experienceForm.end_year"
              type="number"
              :min="experienceForm.start_year || 1950"
              :max="new Date().getFullYear()"
              class="input w-full"
              placeholder="Leave empty if currently working here"
            />
            <p class="text-xs text-gray-500 mt-1">Leave empty if currently working here</p>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              v-model="experienceForm.description"
              class="input w-full h-20 resize-none"
              placeholder="Brief description of role and responsibilities..."
            />
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-6">
          <BaseButton variant="outline" @click="closeExperienceModal">Cancel</BaseButton>
          <BaseButton
            variant="primary"
            @click="saveExperience"
            :disabled="experienceLoading"
            :loading="experienceLoading"
          >
            {{ showEditExperienceModal ? 'Update' : 'Add' }} Experience
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { showAlert } from '@/utils/alert.js'

const route = useRoute()
const adminStore = useAdminStore()
const actionLoading = ref(false)
const editMode = ref(false)
const editableProfile = ref({})

// Experience management state
const showAddExperienceModal = ref(false)
const showEditExperienceModal = ref(false)
const experienceLoading = ref(false)
const experienceForm = ref({})
const editingExperienceId = ref(null)

const user = computed(() => adminStore.userDetail)
const newRole = ref('')

// Initialize editable profile when user data loads
const initializeEditableProfile = () => {
  if (user.value?.Profile) {
    editableProfile.value = {
      bio: user.value.Profile.Bio || '',
      location: user.value.Profile.Location || '',
      position: user.value.Profile.Position || '',
      company_name: user.value.Profile.CompanyName || '',
      industry_name: user.value.Profile.IndustryName || '',
      industry_type: user.value.Profile.IndustryType || '',
      skills: user.value.Profile.Skills || '',
      interests: user.value.Profile.Interests || '',
      career_interests: user.value.Profile.CareerInterests || '',
      mentor_quota: user.value.Profile.MentorQuota || null,
      mentor_description: user.value.Profile.MentorDescription || '',
    }
  }
}

// Watch for user changes and reinitialize editable profile
watch(user, initializeEditableProfile, { immediate: true })

onMounted(async () => {
  await adminStore.fetchUserDetail(route.params.id)
  if (adminStore.userDetail) newRole.value = adminStore.userDetail.Role || ''
})

const handleToggleStatus = async (isActive) => {
  const label = isActive ? 'activate' : 'deactivate'
  if (!confirm(`Are you sure you want to ${label} this user?`)) return
  actionLoading.value = true
  try {
    await adminStore.updateUserStatus(adminStore.userDetail.ID, isActive)
  } catch (e) {
    showAlert(e.message || 'Failed to update status', 'Error')
  } finally {
    actionLoading.value = false
  }
}

const handleRoleChange = async () => {
  if (!newRole.value || newRole.value === user.value.Role) return
  actionLoading.value = true
  try {
    await adminStore.updateUserRole(adminStore.userDetail.ID, newRole.value)
    showAlert('Role updated successfully.', 'Success')
  } catch (e) {
    showAlert(e.message || 'Failed to update role', 'Error')
  } finally {
    actionLoading.value = false
  }
}

const toggleEditMode = async () => {
  if (editMode.value) {
    // Save changes
    actionLoading.value = true
    try {
      // Filter out empty values and only send changed fields
      const changes = {}
      Object.keys(editableProfile.value).forEach((key) => {
        // Skip career_interests for non-students
        if (key === 'career_interests' && user.value.Role !== 'student') {
          return
        }

        const currentValue = editableProfile.value[key]
        const originalValue = user.value.Profile?.[key.charAt(0).toUpperCase() + key.slice(1)] || ''

        // Handle different field name mappings
        let originalField = key.charAt(0).toUpperCase() + key.slice(1)
        if (key === 'company_name') originalField = 'CompanyName'
        if (key === 'industry_name') originalField = 'IndustryName'
        if (key === 'industry_type') originalField = 'IndustryType'
        if (key === 'career_interests') originalField = 'CareerInterests'
        if (key === 'mentor_quota') originalField = 'MentorQuota'
        if (key === 'mentor_description') originalField = 'MentorDescription'

        const original = user.value.Profile?.[originalField] || ''

        if (currentValue !== original && currentValue !== '') {
          changes[key] = currentValue
        }
      })

      if (Object.keys(changes).length > 0) {
        await adminStore.updateUserProfile(user.value.ID, changes)
        showAlert('Profile updated successfully.', 'Success')
      } else {
        showAlert('No changes to save.', 'Info')
      }
      editMode.value = false
    } catch (e) {
      showAlert(e.message || 'Failed to update profile', 'Error')
    } finally {
      actionLoading.value = false
    }
  } else {
    // Enter edit mode
    editMode.value = true
  }
}

// Experience management functions
const editExperience = (experience) => {
  editingExperienceId.value = experience.ID
  experienceForm.value = {
    company_name: experience.CompanyName,
    position: experience.Position,
    start_year: experience.StartYear,
    end_year: experience.EndYear,
    description: experience.Description,
  }
  showEditExperienceModal.value = true
}

const deleteExperience = async (experienceId) => {
  if (!confirm('Are you sure you want to delete this experience?')) return

  experienceLoading.value = true
  try {
    await adminStore.deleteUserExperience(user.value.ID, experienceId)
    showAlert('Experience deleted successfully.', 'Success')
  } catch (e) {
    showAlert(e.message || 'Failed to delete experience', 'Error')
  } finally {
    experienceLoading.value = false
  }
}

const closeExperienceModal = () => {
  showAddExperienceModal.value = false
  showEditExperienceModal.value = false
  experienceForm.value = {}
  editingExperienceId.value = null
}

const saveExperience = async () => {
  // Validate required fields
  if (
    !experienceForm.value.company_name ||
    !experienceForm.value.position ||
    !experienceForm.value.start_year
  ) {
    showAlert('Please fill in all required fields.', 'Error')
    return
  }

  experienceLoading.value = true
  try {
    const experienceData = {
      company_name: experienceForm.value.company_name,
      position: experienceForm.value.position,
      start_year: experienceForm.value.start_year,
      end_year: experienceForm.value.end_year || null,
      description: experienceForm.value.description || '',
    }

    if (showEditExperienceModal.value) {
      await adminStore.updateUserExperience(
        user.value.ID,
        editingExperienceId.value,
        experienceData,
      )
      showAlert('Experience updated successfully.', 'Success')
    } else {
      await adminStore.addUserExperience(user.value.ID, experienceData)
      showAlert('Experience added successfully.', 'Success')
    }

    closeExperienceModal()
  } catch (e) {
    showAlert(e.message || 'Failed to save experience', 'Error')
  } finally {
    experienceLoading.value = false
  }
}
</script>
