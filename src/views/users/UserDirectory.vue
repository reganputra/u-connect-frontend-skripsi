<template>
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header/Search Section -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">User Directory</h1>
        <p class="text-gray-600 mt-1">Connect with alumni and students</p>
      </div>
      <div class="w-full md:w-auto flex flex-col sm:flex-row gap-3">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name, major, company..."
            class="input pl-10 w-full md:w-80"
          />
          <svg
            class="w-5 h-5 text-gray-400 absolute left-3 top-2.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <select v-model="filterRole" class="input w-full md:w-40">
          <option value="all">All Roles</option>
          <option value="alumni">Alumni</option>
          <option value="student">Students</option>
        </select>
      </div>
    </div>

    <!-- Active Filters -->
    <div v-if="hasActiveFilters" class="flex gap-2">
      <span
        v-if="searchQuery"
        class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
      >
        Search: {{ searchQuery }}
        <button @click="searchQuery = ''" class="ml-2 hover:text-blue-900">&times;</button>
      </span>
      <span
        v-if="filterRole !== 'all'"
        class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800"
      >
        Role: {{ filterRole }}
        <button @click="filterRole = 'all'" class="ml-2 hover:text-purple-900">&times;</button>
      </span>
    </div>

    <!-- Users Grid -->
    <div v-if="loading" class="text-center py-12">
      <LoadingSpinner class="w-8 h-8 mx-auto" />
      <p class="mt-2 text-gray-500">Loading directory...</p>
    </div>

    <div
      v-else-if="filteredUsers.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <BaseCard
        v-for="user in filteredUsers"
        :key="user.id"
        class="hover:shadow-lg transition-shadow cursor-pointer"
        @click="navigateToProfile(user.id)"
      >
        <div class="flex items-start gap-4">
          <img
            v-if="user.photo"
            :src="user.photo"
            :alt="user.name"
            class="w-16 h-16 rounded-full object-cover border border-gray-200"
          />
          <div
            v-else
            class="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold"
          >
            {{ user.name.charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <h3 class="text-lg font-semibold text-gray-900 truncate">{{ user.name }}</h3>
            <span :class="['badge inline-block mb-2', getRoleBadgeClass(user.role)]">
              {{ user.role }}
            </span>
            <p class="text-sm text-gray-600 truncate">
              {{ user.major }} • {{ user.faculty }} • {{ user.graduationYear }}
            </p>
            <p v-if="user.role === 'alumni'" class="text-sm text-gray-500 truncate mt-1">
              {{ user.jobTitle }} at {{ user.company }}
              <span
                v-if="user.salary"
                class="ml-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-medium"
              >
                {{
                  new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    maximumSignificantDigits: 3,
                  }).format(user.salary)
                }}
              </span>
            </p>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-sm">
          <span class="text-gray-500">{{ user.location }}</span>
          <span class="text-blue-600 font-medium group-hover:underline">View Profile &rarr;</span>
        </div>
      </BaseCard>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12 bg-white rounded-lg border border-gray-200 dashed">
      <svg
        class="w-12 h-12 mx-auto text-gray-400 mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      <h3 class="text-lg font-medium text-gray-900">No users found</h3>
      <p class="text-gray-500">Try adjusting your search or filters</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const searchQuery = ref('')
const filterRole = ref('all')

const users = computed(() => userStore.getAllUsers())

const filteredUsers = computed(() => {
  return users.value.filter((user) => {
    // Role Filter
    if (filterRole.value !== 'all' && user.role !== filterRole.value) return false

    // Search Filter
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      const searchableText = [
        user.name,
        user.major,
        user.company,
        user.jobTitle,
        user.skills?.join(' '),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchableText.includes(query)
    }

    return true
  })
})

const hasActiveFilters = computed(() => {
  return searchQuery.value !== '' || filterRole.value !== 'all'
})

const getRoleBadgeClass = (role) => {
  if (role === 'alumni') return 'badge-primary'
  if (role === 'student') return 'badge-secondary'
  return 'badge-gray'
}

const navigateToProfile = (userId) => {
  router.push(`/profile/${userId}`)
}

onMounted(() => {
  // Simulate network delay
  setTimeout(() => {
    loading.value = false
  }, 500)
})
</script>
