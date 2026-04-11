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
            placeholder="Search by name, skills, company..."
            class="input pl-10 w-full md:w-80"
            @input="onSearchInput"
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
        <select v-model="filterRole" class="input w-full md:w-40" @change="onRoleChange">
          <option value="all">All Roles</option>
          <option value="alumni">Alumni</option>
          <option value="student">Students</option>
        </select>
      </div>
    </div>

    <!-- Active Filters -->
    <div v-if="hasActiveFilters" class="flex gap-2 flex-wrap">
      <span
        v-if="searchQuery"
        class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
      >
        Search: {{ searchQuery }}
        <button @click="clearSearch" class="ml-2 hover:text-blue-900">&times;</button>
      </span>
      <span
        v-if="filterRole !== 'all'"
        class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800"
      >
        Role: {{ filterRole }}
        <button @click="clearRole" class="ml-2 hover:text-purple-900">&times;</button>
      </span>
    </div>

    <!-- Users Grid -->
    <div v-if="directoryStore.loading" class="text-center py-12">
      <LoadingSpinner class="w-8 h-8 mx-auto" />
      <p class="mt-2 text-gray-500">Loading directory...</p>
    </div>

    <div
      v-else-if="directoryStore.profiles.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <BaseCard
        v-for="user in directoryStore.profiles"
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
            class="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
          >
            {{ user.name?.charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <h3 class="text-lg font-semibold text-gray-900 truncate">{{ user.name }}</h3>
            <span :class="['badge inline-block mb-2', getRoleBadgeClass(user.role)]">
              {{ user.role }}
            </span>
            <p v-if="user.position || user.company" class="text-sm text-gray-600 truncate">
              <span v-if="user.position">{{ user.position }}</span>
              <span v-if="user.position && user.company"> at </span>
              <span v-if="user.company">{{ user.company }}</span>
            </p>
            <p v-if="user.skills?.length" class="text-sm text-gray-500 truncate mt-1">
              {{ user.skills.slice(0, 3).join(' · ') }}
            </p>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-sm">
          <span class="text-gray-500">{{ user.location || '—' }}</span>
          <span class="text-blue-600 font-medium">View Profile &rarr;</span>
        </div>
      </BaseCard>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12 bg-white rounded-lg border border-gray-200">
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

    <!-- Pagination -->
    <div
      v-if="directoryStore.total > 0 && !directoryStore.loading"
      class="flex justify-center gap-2 pt-4"
    >
      <button
        :disabled="directoryStore.currentPage <= 1"
        @click="changePage(directoryStore.currentPage - 1)"
        class="px-4 py-2 rounded border text-sm disabled:opacity-40 hover:bg-gray-50"
      >
        Previous
      </button>
      <span class="px-4 py-2 text-sm text-gray-600">
        Page {{ directoryStore.currentPage }}
        ({{ directoryStore.profiles.length }} of {{ directoryStore.total }})
      </span>
      <button
        :disabled="directoryStore.profiles.length < 20"
        @click="changePage(directoryStore.currentPage + 1)"
        class="px-4 py-2 rounded border text-sm disabled:opacity-40 hover:bg-gray-50"
      >
        Next
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDirectoryStore } from '@/stores/directory'
import BaseCard from '@/components/ui/BaseCard.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const router = useRouter()
const directoryStore = useDirectoryStore()

const searchQuery = ref('')
const filterRole = ref('all')
let searchTimeout = null

const hasActiveFilters = computed(() => searchQuery.value !== '' || filterRole.value !== 'all')

// Debounce search — calls /api/directory/search or /api/directory/role/:role
const onSearchInput = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    reload()
  }, 400)
}

const onRoleChange = () => {
  reload()
}

const reload = (page = 1) => {
  if (searchQuery.value) {
    directoryStore.searchDirectory(searchQuery.value, page)
  } else if (filterRole.value !== 'all') {
    directoryStore.fetchByRole(filterRole.value, page)
  } else {
    directoryStore.fetchDirectory(page)
  }
}

const clearSearch = () => {
  searchQuery.value = ''
  reload()
}

const clearRole = () => {
  filterRole.value = 'all'
  reload()
}

const changePage = (page) => {
  reload(page)
}

const getRoleBadgeClass = (role) => {
  if (role === 'alumni') return 'badge-primary'
  if (role === 'student') return 'badge-secondary'
  return 'badge-gray'
}

const navigateToProfile = (userId) => {
  router.push(`/profile/${userId}`)
}

onMounted(() => {
  directoryStore.fetchDirectory()
})
</script>
