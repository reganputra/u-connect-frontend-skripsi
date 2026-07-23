<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Log Aktivitas Admin</h1>
        <p class="text-sm text-gray-500 mt-1">
          Riwayat audit tindakan administratif dan moderasi platform
        </p>
      </div>
      <button
        @click="loadLogs"
        class="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-xs transition-colors"
      >
        <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        Muat Ulang
      </button>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-wrap gap-4 items-center">
      <div class="flex items-center gap-2">
        <label class="text-xs font-semibold uppercase text-gray-500">Jenis Aksi:</label>
        <select
          v-model="filterAction"
          @change="onFilterChange"
          class="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
        >
          <option value="">Semua Aksi</option>
          <option value="UPDATE_USER_STATUS">Update Status User (Ban/Unban)</option>
          <option value="UPDATE_USER_ROLE">Update Role User</option>
          <option value="RESOLVE_REPORT">Tindak Lanjut Laporan</option>
          <option value="REJECT_REPORT">Tolak Laporan</option>
          <option value="DELETE_CONTENT">Hapus Konten</option>
        </select>
      </div>

      <div class="flex items-center gap-2">
        <label class="text-xs font-semibold uppercase text-gray-500">Tipe Target:</label>
        <select
          v-model="filterTargetType"
          @change="onFilterChange"
          class="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
        >
          <option value="">Semua Target</option>
          <option value="user">User</option>
          <option value="post">Postingan Feed</option>
          <option value="group">Grup</option>
          <option value="event">Acara (Event)</option>
          <option value="job">Lowongan (Job)</option>
          <option value="report">Laporan</option>
        </select>
      </div>

      <button
        v-if="filterAction || filterTargetType"
        @click="resetFilters"
        class="text-xs text-purple-600 hover:text-purple-800 font-medium ml-auto"
      >
        Reset Filter
      </button>
    </div>

    <!-- Table Container -->
    <div class="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
      <div v-if="adminStore.loading" class="p-12 text-center text-gray-500">
        <LoadingSpinner class="w-8 h-8 mx-auto mb-2" />
        Memuat data log aktivitas...
      </div>

      <div v-else-if="adminStore.logs.length === 0" class="p-12 text-center">
        <svg class="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p class="text-gray-600 font-medium">Belum ada riwayat aktivitas admin ditemukan</p>
        <p class="text-sm text-gray-400 mt-1">
          Aktivitas administratif akan tercatat secara otomatis ketika admin melakukan tindakan.
        </p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-600">
          <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <tr>
              <th class="px-6 py-3.5">Waktu</th>
              <th class="px-6 py-3.5">Admin</th>
              <th class="px-6 py-3.5">Aksi</th>
              <th class="px-6 py-3.5">Target</th>
              <th class="px-6 py-3.5">Detail Aktivitas</th>
              <th class="px-6 py-3.5">Konteks Jaringan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="log in adminStore.logs" :key="log.id" class="hover:bg-gray-50/50 transition-colors">
              <!-- Waktu -->
              <td class="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-mono">
                {{ formatDate(log.created_at) }}
              </td>

              <!-- Admin -->
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center gap-2.5">
                  <img
                    v-if="log.admin?.picture_url"
                    :src="log.admin?.picture_url"
                    class="w-7 h-7 rounded-full object-cover border border-gray-200"
                  />
                  <div
                    v-else
                    class="w-7 h-7 rounded-full bg-purple-600 text-white font-bold text-xs flex items-center justify-center"
                  >
                    {{ log.admin?.name?.charAt(0) || 'A' }}
                  </div>
                  <div>
                    <span class="font-semibold text-gray-900 block text-xs leading-tight">
                      {{ log.admin?.name || `Admin #${log.admin_id}` }}
                    </span>
                    <span class="text-[10px] text-gray-400">ID: {{ log.admin_id }}</span>
                  </div>
                </div>
              </td>

              <!-- Aksi Badge -->
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase', getActionBadgeClass(log.action)]">
                  {{ formatActionText(log.action) }}
                </span>
              </td>

              <!-- Target -->
              <td class="px-6 py-4 whitespace-nowrap text-xs font-medium text-gray-800">
                <span class="capitalize font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                  {{ log.target_type }} #{{ log.target_id }}
                </span>
              </td>

              <!-- Detail -->
              <td class="px-6 py-4 text-xs text-gray-700 max-w-md leading-relaxed">
                {{ log.details || '-' }}
              </td>

              <!-- Konteks Jaringan (IP & Device) -->
              <td class="px-6 py-4 whitespace-nowrap text-[11px] text-gray-500 font-mono">
                <div>🌐 {{ log.ip_address || 'Local' }}</div>
                <div v-if="log.user_agent" class="text-[10px] text-gray-400 truncate max-w-[150px]" :title="log.user_agent">
                  💻 {{ log.user_agent }}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="adminStore.logsPagination.total > 0"
        class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between"
      >
        <span class="text-xs text-gray-500">
          Menampilkan Halaman {{ adminStore.logsPagination.page }} dari
          {{ Math.ceil(adminStore.logsPagination.total / adminStore.logsPagination.limit) }}
          ({{ adminStore.logsPagination.total }} total log)
        </span>
        <div class="flex gap-2">
          <button
            :disabled="adminStore.logsPagination.page <= 1"
            @click="changePage(adminStore.logsPagination.page - 1)"
            class="px-3 py-1.5 border border-gray-300 rounded text-xs font-medium text-gray-700 disabled:opacity-40 hover:bg-gray-100 transition-colors"
          >
            Sebelumnya
          </button>
          <button
            :disabled="adminStore.logs.length < adminStore.logsPagination.limit"
            @click="changePage(adminStore.logsPagination.page + 1)"
            class="px-3 py-1.5 border border-gray-300 rounded text-xs font-medium text-gray-700 disabled:opacity-40 hover:bg-gray-100 transition-colors"
          >
            Selanjutnya
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const adminStore = useAdminStore()

const filterAction = ref('')
const filterTargetType = ref('')

const loadLogs = (page = 1) => {
  adminStore.fetchAdminLogs({
    page,
    limit: 20,
    action: filterAction.value,
    targetType: filterTargetType.value,
  })
}

const onFilterChange = () => {
  loadLogs(1)
}

const resetFilters = () => {
  filterAction.value = ''
  filterTargetType.value = ''
  loadLogs(1)
}

const changePage = (page) => {
  loadLogs(page)
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

const getActionBadgeClass = (action) => {
  switch (action) {
    case 'UPDATE_USER_STATUS':
      return 'bg-amber-100 text-amber-800 border border-amber-300'
    case 'UPDATE_USER_ROLE':
      return 'bg-purple-100 text-purple-800 border border-purple-300'
    case 'RESOLVE_REPORT':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300'
    case 'REJECT_REPORT':
      return 'bg-gray-100 text-gray-700 border border-gray-300'
    case 'DELETE_CONTENT':
      return 'bg-red-100 text-red-800 border border-red-300'
    default:
      return 'bg-blue-100 text-blue-800 border border-blue-300'
  }
}

const formatActionText = (action) => {
  switch (action) {
    case 'UPDATE_USER_STATUS':
      return 'Update Status'
    case 'UPDATE_USER_ROLE':
      return 'Update Role'
    case 'RESOLVE_REPORT':
      return 'Tindak Laporan'
    case 'REJECT_REPORT':
      return 'Tolak Laporan'
    case 'DELETE_CONTENT':
      return 'Hapus Konten'
    default:
      return action
  }
}

onMounted(() => {
  loadLogs(1)
})
</script>
