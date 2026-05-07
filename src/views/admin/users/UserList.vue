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
      <input
        v-model="search"
        @keyup.enter="onFilterChange"
        type="text"
        placeholder="Search name or email…"
        class="input py-2 px-3 w-64"
      />
      <BaseButton variant="secondary" @click="onFilterChange">Search</BaseButton>
    </div>

    <!-- Error -->
    <div
      v-if="adminStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
    >
      ⚠️ {{ adminStore.error }}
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
            <tr v-if="adminStore.loading" v-for="i in 5" :key="i" class="animate-pulse">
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
                    v-if="user.Profile?.ProfilePicture"
                    :src="user.Profile.ProfilePicture"
                    :alt="user.Name"
                    class="w-9 h-9 rounded-full object-cover border border-gray-200"
                  />
                  <div
                    v-else
                    class="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm"
                  >
                    {{ user.Name?.charAt(0) || '?' }}
                  </div>
                  <div>
                    <div class="font-medium text-gray-900 text-sm">{{ user.Name }}</div>
                    <div class="text-xs text-gray-500">{{ user.Email }}</div>
                  </div>
                </div>
              </td>

              <!-- Role -->
              <td class="px-6 py-4 whitespace-nowrap">
                <select
                  :value="user.Role"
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
                  :class="['badge', user.IsActive !== false ? 'badge-success' : 'badge-danger']"
                >
                  {{ user.IsActive !== false ? 'Active' : 'Inactive' }}
                </span>
              </td>

              <!-- Joined -->
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ user.CreatedAt ? new Date(user.CreatedAt).toLocaleDateString() : '—' }}
              </td>

              <!-- Actions -->
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                <router-link
                  :to="`/admin/users/${user.ID}`"
                  class="text-indigo-600 hover:text-indigo-800 font-medium"
                  >View</router-link
                >
                <button
                  v-if="user.IsActive !== false"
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const adminStore = useAdminStore()
const roleFilter = ref('')
const search = ref('')
const currentPage = ref(1)

const totalPages = computed(
  () => Math.ceil(adminStore.pagination.total / adminStore.pagination.limit) || 1,
)

const load = (page = 1) => {
  currentPage.value = page
  adminStore.fetchUsers({ page, limit: 20, role: roleFilter.value })
}

const onFilterChange = () => load(1)
const goToPage = (page) => load(page)

const handleToggleStatus = async (user, isActive) => {
  const label = isActive ? 'activate' : 'deactivate'
  if (!confirm(`Are you sure you want to ${label} ${user.Name}?`)) return
  try {
    await adminStore.updateUserStatus(user.ID, isActive)
  } catch (e) {
    alert(e.message || 'Failed to update user status')
  }
}

const handleRoleChange = async (user, newRole) => {
  if (newRole === user.Role) return
  if (!confirm(`Change ${user.Name}'s role from "${user.Role}" to "${newRole}"?`)) {
    // reset select value (let reactivity handle it)
    return
  }
  try {
    await adminStore.updateUserRole(user.ID, newRole)
  } catch (e) {
    alert(e.message || 'Failed to update role')
  }
}

const handleUnlockUser = async (user) => {
  if (
    !confirm(
      `Are you sure you want to unlock ${user.Name}'s account? This will reset their failed password attempt counter.`,
    )
  )
    return
  try {
    await adminStore.unlockUser(user.ID)
    alert(`${user.Name}'s account has been unlocked successfully.`)
  } catch (e) {
    alert(e.message || 'Failed to unlock user account')
  }
}

onMounted(() => load())
</script>
