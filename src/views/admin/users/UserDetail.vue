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
          <div class="flex-shrink-0">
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
              <div class="flex flex-col gap-2 min-w-[160px]">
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
        <template #header><h2 class="text-lg font-semibold">Profile Details</h2></template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div v-if="user.Profile.Bio">
            <p class="font-medium text-gray-700 mb-1">Bio</p>
            <p class="text-gray-600">{{ user.Profile.Bio }}</p>
          </div>
          <div v-if="user.Profile.Location">
            <p class="font-medium text-gray-700 mb-1">Location</p>
            <p class="text-gray-600">{{ user.Profile.Location }}</p>
          </div>
          <div v-if="user.Profile.Skills">
            <p class="font-medium text-gray-700 mb-1">Skills</p>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="s in user.Profile.Skills.split(',')"
                :key="s"
                class="badge badge-primary text-xs"
                >{{ s.trim() }}</span
              >
            </div>
          </div>
          <div v-if="user.Profile.Interests">
            <p class="font-medium text-gray-700 mb-1">Interests</p>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="i in user.Profile.Interests.split(',')"
                :key="i"
                class="badge bg-gray-100 text-gray-700 text-xs"
                >{{ i.trim() }}</span
              >
            </div>
          </div>
          <div v-if="user.Profile.MentorDescription">
            <p class="font-medium text-gray-700 mb-1">Mentor Bio</p>
            <p class="text-gray-600">{{ user.Profile.MentorDescription }}</p>
          </div>
          <div v-if="user.Profile.MentorQuota">
            <p class="font-medium text-gray-700 mb-1">Mentor Quota</p>
            <p class="text-gray-600">{{ user.Profile.MentorQuota }}</p>
          </div>
        </div>
      </BaseCard>

      <div v-else class="p-4 bg-gray-50 rounded-lg text-gray-400 text-sm text-center">
        This user has not set up a profile yet.
      </div>
    </template>

    <div v-else class="text-center py-16 text-gray-400">User not found.</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { showAlert } from '@/utils/alert.js'

const route = useRoute()
const adminStore = useAdminStore()
const actionLoading = ref(false)

const user = computed(() => adminStore.userDetail)
const newRole = ref('')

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
</script>
