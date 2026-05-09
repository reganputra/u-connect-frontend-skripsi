<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">User Management</h1>
        <p class="text-gray-500 text-sm mt-1">{{ adminStore.pagination.total }} total users</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex gap-3 flex-wrap">
      <select v-model="roleFilter" @change="onFilterChange" class="input py-2 px-3 w-40">
        <option value="">All Roles</option>
        <option value="student">Student</option>
        <option value="alumni">Alumni</option>
        <option value="partner">Partner</option>
        <option value="admin">Admin</option>
      </select>
      <div class="flex gap-2 flex-1 max-w-md">
        <input
          v-model="search"
          @keyup.enter="onFilterChange"
          @input="handleSearchInput"
          type="text"
          placeholder="Search by name, email, skills, company…"
          class="input py-2 px-3 flex-1"
          :class="{
            'border-amber-300 bg-amber-50':
              adminStore.error && adminStore.error.includes('column up.name does not exist'),
          }"
        />
        <BaseButton variant="secondary" @click="onFilterChange">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </BaseButton>
        <BaseButton variant="outline" @click="clearSearch" v-if="search">Clear</BaseButton>
      </div>
    </div>

    <!-- Error -->
    <div
      v-if="adminStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
    >
      ⚠️ {{ adminStore.error }}
    </div>

    <!-- Search Warning -->
    <div
      v-if="adminStore.error && adminStore.error.includes('column up.name does not exist')"
      class="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm"
    >
      ⚠️ Search functionality is temporarily unavailable due to a backend issue. You can still
      filter users by role using the dropdown above.
    </div>

    <!-- Table -->
    <BaseCard>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                User
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Role
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Joined
              </th>
              <th
                class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <!-- Skeleton loading -->
            <template v-if="adminStore.loading">
              <tr v-for="i in 5" :key="i" class="animate-pulse">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 bg-gray-200 rounded-full"></div>
                    <div class="space-y-1">
                      <div class="h-4 bg-gray-200 rounded w-32"></div>
                      <div class="h-3 bg-gray-200 rounded w-40"></div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4"><div class="h-5 bg-gray-200 rounded w-16"></div></td>
                <td class="px-6 py-4"><div class="h-5 bg-gray-200 rounded w-16"></div></td>
                <td class="px-6 py-4"><div class="h-4 bg-gray-200 rounded w-24"></div></td>
                <td class="px-6 py-4"><div class="h-4 bg-gray-200 rounded w-20 ml-auto"></div></td>
              </tr>
            </template>

            <tr v-else-if="adminStore.users.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-gray-400">No users found.</td>
            </tr>

            <tr
              v-else
              v-for="user in adminStore.users"
              :key="user.ID"
              class="hover:bg-gray-50 transition-colors"
            >
              <!-- User cell -->
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center gap-3">
                  <img
                    v-if="user.profile_picture"
                    :src="user.profile_picture"
                    :alt="user.name"
                    class="w-9 h-9 rounded-full object-cover border border-gray-200"
                  />
                  <div
                    v-else
                    class="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm"
                  >
                    {{ user.name?.charAt(0) || '?' }}
                  </div>
                  <div>
                    <div class="font-medium text-gray-900 text-sm">{{ user.name }}</div>
                    <div class="text-xs text-gray-500">{{ user.email }}</div>
                  </div>
                </div>
              </td>

              <!-- Role -->
              <td class="px-6 py-4 whitespace-nowrap">
                <select
                  :value="user.role"
                  @change="handleRoleChange(user, $event.target.value)"
                  class="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  <option value="student">student</option>
                  <option value="alumni">alumni</option>
                  <option value="partner">partner</option>
                  <option value="admin">admin</option>
                </select>
              </td>

              <!-- Status -->
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="['badge', user.is_active !== false ? 'badge-success' : 'badge-danger']"
                >
                  {{ user.is_active !== false ? 'Active' : 'Inactive' }}
                </span>
              </td>

              <!-- Joined -->
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ user.created_at ? new Date(user.created_at).toLocaleDateString() : '—' }}
              </td>

              <!-- Actions -->
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                <a
                  :href="`/admin/users/${user.id}`"
                  @click="handleUserClick($event, user.id)"
                  class="text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                  >View</a
                >
                <button
                  @click="handleQuickEdit(user)"
                  class="text-purple-600 hover:text-purple-800 font-medium"
                  title="Quick edit profile"
                >
                  Quick Edit
                </button>
                <button
                  v-if="user.is_active !== false"
                  @click="handleToggleStatus(user, false)"
                  class="text-red-600 hover:text-red-800 font-medium"
                >
                  Deactivate
                </button>
                <button
                  v-else
                  @click="handleToggleStatus(user, true)"
                  class="text-green-600 hover:text-green-800 font-medium"
                >
                  Activate
                </button>
                <button
                  @click="handleUnlockUser(user)"
                  class="text-amber-600 hover:text-amber-800 font-medium"
                  title="Unlock account (reset failed password attempts)"
                >
                  Unlock
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="adminStore.pagination.total > adminStore.pagination.limit"
        class="flex items-center justify-between px-6 py-4 border-t border-gray-100"
      >
        <p class="text-sm text-gray-500">Page {{ currentPage }} of {{ totalPages }}</p>
        <div class="flex gap-2">
          <BaseButton
            size="sm"
            variant="secondary"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
            >Previous</BaseButton
          >
          <BaseButton
            size="sm"
            variant="secondary"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
            >Next</BaseButton
          >
        </div>
      </div>
    </BaseCard>

    <!-- Enhanced Quick Edit Modal -->
    <div
      v-if="showQuickEdit"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click="closeQuickEdit"
    >
      <div
        class="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4"
        @click.stop
      >
        <!-- Modal Header -->
        <div class="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <div>
            <h3 class="text-xl font-semibold text-gray-900">Quick Edit: {{ editingUser?.name }}</h3>
            <p class="text-sm text-gray-600">{{ editingUser?.email }}</p>
          </div>
          <button
            @click="closeQuickEdit"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="px-6 py-6">
          <form @submit.prevent="saveQuickEdit" class="space-y-6">
            <!-- Profile Information Section -->
            <div>
              <h4 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <svg
                  class="w-5 h-5 mr-2 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Profile Information
              </h4>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Bio -->
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                  <textarea
                    v-model="quickEditData.bio"
                    rows="3"
                    class="input w-full"
                    placeholder="Add a brief bio..."
                  />
                </div>

                <!-- Location -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    v-model="quickEditData.location"
                    type="text"
                    class="input w-full"
                    placeholder="City, Country"
                  />
                </div>

                <!-- Position -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Position</label>
                  <input
                    v-model="quickEditData.position"
                    type="text"
                    class="input w-full"
                    placeholder="Job title"
                  />
                </div>

                <!-- Company -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Company</label>
                  <input
                    v-model="quickEditData.company_name"
                    type="text"
                    class="input w-full"
                    placeholder="Company name"
                  />
                </div>

                <!-- Industry -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                  <input
                    v-model="quickEditData.industry_name"
                    type="text"
                    class="input w-full"
                    placeholder="Industry name"
                  />
                </div>

                <!-- Skills -->
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-2">Skills</label>
                  <input
                    v-model="quickEditData.skills"
                    type="text"
                    class="input w-full"
                    placeholder="Comma-separated skills (e.g., JavaScript, Python, Leadership)"
                  />
                  <p class="text-xs text-gray-500 mt-1">Separate multiple skills with commas</p>
                </div>

                <!-- Interests -->
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-2">Interests</label>
                  <input
                    v-model="quickEditData.interests"
                    type="text"
                    class="input w-full"
                    placeholder="Comma-separated interests (e.g., Web Development, AI, Mentoring)"
                  />
                  <p class="text-xs text-gray-500 mt-1">Separate multiple interests with commas</p>
                </div>

                <!-- Mentor Quota -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Mentor Quota</label>
                  <input
                    v-model.number="quickEditData.mentor_quota"
                    type="number"
                    min="0"
                    class="input w-full"
                    placeholder="Number of mentees"
                  />
                </div>

                <!-- Mentor Description -->
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-2">Mentor Bio</label>
                  <textarea
                    v-model="quickEditData.mentor_description"
                    rows="3"
                    class="input w-full"
                    placeholder="Describe your mentoring approach..."
                  />
                </div>
              </div>
            </div>

            <!-- Experience Section -->
            <div class="border-t pt-6">
              <h4 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <svg
                  class="w-5 h-5 mr-2 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                Add Professional Experience
              </h4>

              <div class="bg-gray-50 p-4 rounded-lg">
                <p class="text-sm text-gray-600 mb-4">
                  Optional: Add a new professional experience (all fields are optional)
                </p>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                    <input
                      v-model="quickEditData.exp_company"
                      type="text"
                      class="input w-full"
                      placeholder="e.g., Google"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Position</label>
                    <input
                      v-model="quickEditData.exp_position"
                      type="text"
                      class="input w-full"
                      placeholder="e.g., Software Engineer"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Start Year</label>
                    <input
                      v-model.number="quickEditData.exp_start_year"
                      type="number"
                      min="1950"
                      :max="new Date().getFullYear()"
                      class="input w-full"
                      placeholder="e.g., 2020"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">End Year</label>
                    <input
                      v-model.number="quickEditData.exp_end_year"
                      type="number"
                      :min="quickEditData.exp_start_year || 1950"
                      :max="new Date().getFullYear()"
                      class="input w-full"
                      placeholder="Leave empty if currently working here"
                    />
                    <p class="text-xs text-gray-500 mt-1">Leave empty if currently working here</p>
                  </div>
                </div>
                <div class="mt-4">
                  <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    v-model="quickEditData.exp_description"
                    rows="3"
                    class="input w-full"
                    placeholder="Brief description of role and responsibilities..."
                  />
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex justify-end gap-3 pt-6 border-t">
              <BaseButton type="button" variant="outline" @click="closeQuickEdit">
                Cancel
              </BaseButton>
              <BaseButton
                type="submit"
                variant="primary"
                :disabled="quickEditLoading"
                :loading="quickEditLoading"
              >
                Save Changes
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { showAlert } from '@/utils/alert.js'

const adminStore = useAdminStore()
const router = useRouter()
const roleFilter = ref('')
const search = ref('')
const currentPage = ref(1)

// Quick edit modal state
const showQuickEdit = ref(false)
const editingUser = ref(null)
const quickEditData = ref({})
const quickEditLoading = ref(false)

const totalPages = computed(
  () => Math.ceil(adminStore.pagination.total / adminStore.pagination.limit) || 1,
)

const load = (page = 1) => {
  currentPage.value = page
  adminStore.fetchUsers({ page, limit: 20, role: roleFilter.value, search: search.value })

  // Check if search caused an error and show warning
  if (
    adminStore.error &&
    adminStore.error.includes('column up.name does not exist') &&
    search.value
  ) {
    showAlert(
      'Search functionality is temporarily unavailable. Please try filtering by role instead.',
      'Warning',
    )
  }
}

const onFilterChange = () => {
  // If there's a search and previous error was about column up.name, show warning
  if (
    search.value &&
    adminStore.error &&
    adminStore.error.includes('column up.name does not exist')
  ) {
    showAlert(
      'Search functionality is temporarily unavailable. Please try filtering by role instead.',
      'Warning',
    )
    return
  }
  load(1)
}

const goToPage = (page) => load(page)

const clearSearch = () => {
  search.value = ''
  load(1)
}

// Watch for search input and prevent search if there was a previous SQL error
const handleSearchInput = () => {
  if (
    search.value &&
    adminStore.error &&
    adminStore.error.includes('column up.name does not exist')
  ) {
    showAlert(
      'Search functionality is temporarily unavailable. Please try filtering by role instead.',
      'Warning',
    )
    search.value = '' // Clear the search
  }
}

const handleToggleStatus = async (user, isActive) => {
  const label = isActive ? 'activate' : 'deactivate'
  if (!confirm(`Are you sure you want to ${label} ${user.name}?`)) return
  try {
    await adminStore.updateUserStatus(user.id, isActive)
  } catch (e) {
    showAlert(e.message || 'Failed to update user status', 'Error')
  }
}

const handleRoleChange = async (user, newRole) => {
  if (newRole === user.role) return
  if (!confirm(`Change ${user.name}'s role to ${newRole}?`)) return
  try {
    await adminStore.updateUserRole(user.id, newRole)
  } catch (e) {
    showAlert(e.message || 'Failed to update role', 'Error')
  }
}

const handleUnlockUser = async (user) => {
  if (!confirm(`Unlock ${user.name}'s account?`)) return
  try {
    await adminStore.unlockUser(user.id)
    showAlert(`${user.name}'s account has been unlocked successfully.`, 'Success')
  } catch (e) {
    showAlert(e.message || 'Failed to unlock user account', 'Error')
  }
}

const handleUserClick = (event, userId) => {
  // Check if middle mouse button (button 1) is clicked
  if (event.button === 1) {
    // Middle mouse click - open in new tab without forcing focus
    event.preventDefault()
    const newTab = window.open(`/admin/users/${userId}`, '_blank')
    if (newTab) {
      newTab.blur()
      window.focus()
    }
  } else if (event.button === 0) {
    // Left mouse click - use Vue Router
    event.preventDefault()
    router.push(`/admin/users/${userId}`)
  }
}

const handleQuickEdit = (user) => {
  editingUser.value = user
  quickEditData.value = {
    bio: user.bio || '',
    location: user.location || '',
    position: user.position || '',
    company_name: user.company_name || '',
    industry_name: user.industry_name || '',
    skills: user.skills || '',
    interests: user.interests || '',
    mentor_quota: user.mentor_quota || null,
    mentor_description: user.mentor_description || '',
    exp_company: '',
    exp_position: '',
    exp_start_year: null,
    exp_end_year: null,
    exp_description: '',
  }
  showQuickEdit.value = true
}

const closeQuickEdit = () => {
  showQuickEdit.value = false
  editingUser.value = null
  quickEditData.value = {}
}

const saveQuickEdit = async () => {
  if (!editingUser.value) return

  quickEditLoading.value = true
  try {
    let hasProfileChanges = false
    let hasExperienceChanges = false
    const messages = []

    // Handle profile changes
    const profileChanges = {}
    const profileFields = [
      'bio',
      'location',
      'position',
      'company_name',
      'industry_name',
      'skills',
      'interests',
      'mentor_quota',
      'mentor_description',
    ]
    profileFields.forEach((key) => {
      if (quickEditData.value[key] && quickEditData.value[key].toString().trim()) {
        profileChanges[key] = quickEditData.value[key]
        hasProfileChanges = true
      }
    })

    // Handle experience addition (only if at least company name is provided)
    if (quickEditData.value.exp_company && quickEditData.value.exp_company.trim()) {
      const experienceData = {
        company_name: quickEditData.value.exp_company,
        position: quickEditData.value.exp_position || '',
        start_year: quickEditData.value.exp_start_year || null,
        end_year: quickEditData.value.exp_end_year || null,
        description: quickEditData.value.exp_description || '',
      }

      await adminStore.addUserExperience(editingUser.value.id, experienceData)
      messages.push('Experience added')
      hasExperienceChanges = true
    }

    // Execute changes
    if (hasProfileChanges) {
      await adminStore.updateUserProfile(editingUser.value.id, profileChanges)
      messages.push('Profile updated')
    }

    if (hasProfileChanges || hasExperienceChanges) {
      showAlert(`${messages.join(' and ')} successfully.`, 'Success')
      closeQuickEdit()
    } else {
      showAlert('No changes to save.', 'Info')
    }
  } catch (e) {
    showAlert(e.message || 'Failed to save changes', 'Error')
  } finally {
    quickEditLoading.value = false
  }
}

onMounted(() => load())
</script>
