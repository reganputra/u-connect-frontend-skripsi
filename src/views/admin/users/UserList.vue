<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Manajemen Pengguna</h1>
        <p class="text-gray-500 text-sm mt-1">{{ adminStore.pagination.total }} total pengguna</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex gap-3 flex-wrap">
      <select v-model="roleFilter" @change="onFilterChange" class="input py-2 px-3 w-40">
        <option value="">Semua Peran</option>
        <option value="student">Mahasiswa</option>
        <option value="alumni">Alumni</option>
        <option value="partner">Mitra</option>
        <option value="admin">Admin</option>
      </select>
      <div class="flex gap-2 flex-1 max-w-md">
        <input
          v-model="search"
          @keyup.enter="onFilterChange"
          @input="handleSearchInput"
          type="text"
          placeholder="Cari berdasarkan nama, email, keahlian, perusahaan…"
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
        <BaseButton variant="outline" @click="clearSearch" v-if="search">Hapus</BaseButton>
      </div>
    </div>

    <!-- Error -->
    <div
      v-if="adminStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
    >
      <PhWarning class="w-4 h-4 shrink-0" weight="bold" />
      <span>{{ adminStore.error }}</span>
    </div>

    <!-- Search Warning -->
    <div
      v-if="adminStore.error && adminStore.error.includes('column up.name does not exist')"
      class="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm flex items-start gap-2"
    >
      <PhWarning class="w-4 h-4 shrink-0 mt-0.5" weight="bold" />
      <span>
        Fungsi pencarian sementara tidak tersedia karena masalah backend. Anda masih dapat memfilter
        pengguna berdasarkan peran menggunakan dropdown di atas.
      </span>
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
                Pengguna
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Peran
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Bergabung
              </th>
              <th
                class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Aksi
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
              <td colspan="5" class="px-6 py-12 text-center text-gray-400">
                Tidak ada pengguna ditemukan.
              </td>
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
                  <option value="student">mahasiswa</option>
                  <option value="alumni">alumni</option>
                  <option value="partner">mitra</option>
                  <option value="admin">admin</option>
                </select>
              </td>

              <!-- Status -->
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="['badge', user.is_active !== false ? 'badge-success' : 'badge-danger']"
                >
                  {{ user.is_active !== false ? 'Aktif' : 'Nonaktif' }}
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
                  >Lihat</a
                >
                >
                <!-- Quick Edit hidden for now -->
                <!-- <button
                  @click="handleQuickEdit(user)"
                  class="text-purple-600 hover:text-purple-800 font-medium"
                  title="Quick edit profile"
                >
                  Quick Edit
                </button> -->
                <button
                  v-if="user.is_active !== false"
                  @click="handleToggleStatus(user, false)"
                  class="text-red-600 hover:text-red-800 font-medium"
                >
                  Nonaktifkan
                </button>
                <button
                  v-else
                  @click="handleToggleStatus(user, true)"
                  class="text-green-600 hover:text-green-800 font-medium"
                >
                  Aktifkan
                </button>
                <button
                  @click="handleUnlockUser(user)"
                  class="text-amber-600 hover:text-amber-800 font-medium"
                  title="Buka kunci akun (reset percobaan password gagal)"
                >
                  Buka Kunci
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
        <p class="text-sm text-gray-500">Halaman {{ currentPage }} dari {{ totalPages }}</p>
        <div class="flex gap-2">
          <BaseButton
            size="sm"
            variant="secondary"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
            >Sebelumnya</BaseButton
          >
          <BaseButton
            size="sm"
            variant="secondary"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
            >Berikutnya</BaseButton
          >
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { showAlert } from '@/utils/alert.js'
import { PhWarning } from '@phosphor-icons/vue'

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
      'Fungsi pencarian sementara tidak tersedia. Silakan coba filter berdasarkan peran.',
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
      'Fungsi pencarian sementara tidak tersedia. Silakan coba filter berdasarkan peran.',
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
      'Fungsi pencarian sementara tidak tersedia. Silakan coba filter berdasarkan peran.',
      'Warning',
    )
    search.value = '' // Clear the search
  }
}

const handleToggleStatus = async (user, isActive) => {
  const label = isActive ? 'aktifkan' : 'nonaktifkan'
  if (!confirm(`Apakah Anda yakin ingin ${label} ${user.name}?`)) return
  try {
    await adminStore.updateUserStatus(user.id, isActive)
  } catch (e) {
    showAlert(e.message || 'Gagal memperbarui status pengguna', 'Error')
  }
}

const handleRoleChange = async (user, newRole) => {
  if (newRole === user.role) return
  if (!confirm(`Ubah peran ${user.name} menjadi ${newRole}?`)) return
  try {
    await adminStore.updateUserRole(user.id, newRole)
  } catch (e) {
    showAlert(e.message || 'Gagal memperbarui peran', 'Error')
  }
}

const handleUnlockUser = async (user) => {
  if (!confirm(`Buka kunci akun ${user.name}?`)) return
  try {
    await adminStore.unlockUser(user.id)
    showAlert(`Akun ${user.name} berhasil dibuka kuncinya.`, 'Sukses')
  } catch (e) {
    showAlert(e.message || 'Gagal membuka kunci akun pengguna', 'Error')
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
      messages.push('Pengalaman ditambahkan')
      hasExperienceChanges = true
    }

    // Execute changes
    if (hasProfileChanges) {
      await adminStore.updateUserProfile(editingUser.value.id, profileChanges)
      messages.push('Profil diperbarui')
    }

    if (hasProfileChanges || hasExperienceChanges) {
      showAlert(`${messages.join(' dan ')} berhasil.`, 'Sukses')
      closeQuickEdit()
    } else {
      showAlert('Tidak ada perubahan untuk disimpan.', 'Info')
    }
  } catch (e) {
    showAlert(e.message || 'Gagal menyimpan perubahan', 'Error')
  } finally {
    quickEditLoading.value = false
  }
}

onMounted(() => load())
</script>
