<template>
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header/Search Section -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Direktori Pengguna</h1>
        <p class="text-gray-600 mt-1">Terhubung dengan alumni, mahasiswa, dan mitra</p>
      </div>
      <div class="w-full md:w-auto flex flex-col sm:flex-row gap-3">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari berdasarkan nama, keahlian, perusahaan..."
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
          <option value="all">Semua Peran</option>
          <option value="alumni">Alumni</option>
          <option value="student">Mahasiswa</option>
          <option value="partner">Mitra</option>
        </select>
      </div>
    </div>

    <!-- Active Filters -->
    <div v-if="hasActiveFilters" class="flex gap-2 flex-wrap">
      <span
        v-if="searchQuery"
        class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
      >
        Pencarian: {{ searchQuery }}
        <button @click="clearSearch" class="ml-2 hover:text-blue-900">&times;</button>
      </span>
      <span
        v-if="filterRole !== 'all'"
        class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800"
      >
        Peran: {{ filterRole }}
        <button @click="clearRole" class="ml-2 hover:text-purple-900">&times;</button>
      </span>
    </div>

    <!-- Users Grid -->
    <div v-if="directoryStore.loading" class="text-center py-12">
      <LoadingSpinner class="w-8 h-8 mx-auto" />
      <p class="mt-2 text-gray-500">Memuat direktori...</p>
    </div>

    <div
      v-else-if="directoryStore.profiles.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <div
        v-for="user in directoryStore.profiles"
        :key="user.id"
        class="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col cursor-pointer shadow-sm hover:shadow-lg hover:scale-[1.015] transition-all duration-200 ease-out group"
        @click="handleCardClick($event, user.id)"
        @mousedown="handleCardMouseDown($event, user.id)"
      >
        <!-- Header: Avatar + Name + Badge inline -->
        <div class="flex items-center gap-3 px-5 pt-5 pb-4">
          <img
            v-if="user.photo"
            :src="user.photo"
            :alt="user.name"
            class="w-10 h-10 rounded-full object-cover border-2 border-white ring-2 ring-gray-100 shrink-0"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0 ring-2 ring-gray-100"
          >
            {{ user.name?.charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-semibold text-gray-900 text-sm leading-tight truncate">{{
                user.name
              }}</span>
              <span :class="['badge text-xs shrink-0', getRoleBadgeClass(user.role)]">
                {{
                  user.role === 'alumni'
                    ? 'Alumni'
                    : user.role === 'partner'
                      ? 'Mitra'
                      : 'Mahasiswa'
                }}
              </span>
            </div>
          </div>
        </div>

        <!-- Body -->
        <div class="px-5 pb-4 space-y-2.5 flex-1">
          <!-- Position @ Company (alumni/student) -->
          <p
            v-if="user.role !== 'partner' && (user.position || user.company)"
            class="text-sm font-medium text-gray-800 truncate"
          >
            <span v-if="user.position">{{ user.position }}</span>
            <span v-if="user.position && user.company" class="text-gray-400 font-normal"> @ </span>
            <span v-if="user.company" class="text-gray-600">{{ user.company }}</span>
          </p>

          <!-- Company (partner) -->
          <p
            v-if="user.role === 'partner' && user.company"
            class="text-sm font-medium text-gray-800 truncate flex items-center gap-1.5"
          >
            <span>🏢</span>
            <span>{{ user.company }}</span>
          </p>

          <!-- Location -->
          <p v-if="user.location" class="text-xs text-gray-500 flex items-center gap-1.5">
            <span>📍</span>
            <span>{{ user.location }}</span>
          </p>

          <!-- Bio -->
          <p v-if="user.bio?.trim()" class="text-xs text-gray-500 line-clamp-2 leading-relaxed">
            {{ user.bio.trim() }}
          </p>

          <!-- Skill Tags -->
          <div v-if="user.skills?.length" class="flex flex-wrap gap-1.5 pt-0.5">
            <span
              v-for="skill in user.skills.slice(0, 3)"
              :key="skill"
              class="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-medium"
              >{{ skill }}</span
            >
            <span
              v-if="user.skills.length > 3"
              class="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium"
              >+{{ user.skills.length - 3 }}</span
            >
          </div>
        </div>

        <!-- Footer: Button-style CTA -->
        <div class="border-t border-gray-100 mt-1">
          <button
            class="w-full py-3 text-xs font-semibold text-blue-600 bg-white group-hover:bg-blue-600 group-hover:text-white transition-all duration-200 ease-out tracking-wide uppercase"
          >
            Lihat Profil →
          </button>
        </div>
      </div>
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
      <h3 class="text-lg font-medium text-gray-900">Tidak ada pengguna ditemukan</h3>
      <p class="text-gray-500">Coba sesuaikan pencarian atau filter Anda</p>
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
        Sebelumnya
      </button>
      <span class="px-4 py-2 text-sm text-gray-600">
        Halaman {{ directoryStore.currentPage }} ({{ directoryStore.profiles.length }} dari
        {{ directoryStore.total }})
      </span>
      <button
        :disabled="directoryStore.profiles.length < 20"
        @click="changePage(directoryStore.currentPage + 1)"
        class="px-4 py-2 rounded border text-sm disabled:opacity-40 hover:bg-gray-50"
      >
        Selanjutnya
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
  if (role === 'student') return 'badge-success'
  if (role === 'partner') return 'badge-warning'
  return 'badge-gray'
}

const navigateToProfile = (userId) => {
  router.push(`/profile/${userId}`)
}

const handleCardClick = (event, userId) => {
  // Only handle left clicks (button 0)
  if (event.button === 0) {
    navigateToProfile(userId)
  }
}

const handleCardMouseDown = (event, userId) => {
  // Handle middle mouse click (button 1)
  if (event.button === 1) {
    event.preventDefault()
    // Open in new tab without forcing focus change
    const newTab = window.open(`/profile/${userId}`, '_blank')
    if (newTab) {
      newTab.blur()
      window.focus()
    }
  }
}

onMounted(() => {
  directoryStore.fetchDirectory()
})
</script>
