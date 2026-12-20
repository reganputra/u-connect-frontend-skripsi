<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Pengumuman Global (Broadcast)</h1>
        <p class="text-sm text-gray-500 mt-1">
          Publikasikan pengumuman platform ke seluruh pengguna via notifikasi in-app & banner utama
        </p>
      </div>
      <button
        @click="openCreateModal"
        class="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-xs transition-colors"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Buat Pengumuman Baru
      </button>
    </div>

    <!-- Create / Edit Broadcast Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
    >
      <div class="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-gray-100 my-8">
        <div class="flex justify-between items-center pb-4 border-b border-gray-100 mb-5">
          <div>
            <h3 class="text-lg font-bold text-gray-900">
              {{ editingId ? 'Edit Pengumuman' : 'Publikasikan Pengumuman Broadcast' }}
            </h3>
            <p v-if="editingId" class="text-xs text-slate-500 mt-0.5">
              Perubahan tidak akan mengirim ulang notifikasi ke pengguna.
            </p>
          </div>
          <button type="button" aria-label="Tutup modal" @click="closeModal" class="text-gray-400 hover:text-gray-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Judul -->
          <div>
            <label class="block text-xs font-semibold text-gray-700 uppercase mb-1">Judul Pengumuman *</label>
            <input
              v-model="form.title"
              type="text"
              required
              maxlength="150"
              placeholder="Contoh: Pemeliharaan Server / Job Fair 2026"
              class="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          <!-- Pesan -->
          <div>
            <label class="block text-xs font-semibold text-gray-700 uppercase mb-1">Pesan Pengumuman *</label>
            <textarea
              v-model="form.message"
              rows="3"
              required
              placeholder="Tuliskan isi pengumuman lengkap di sini..."
              class="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            ></textarea>
          </div>

          <!-- Target Peran & Prioritas Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-gray-700 uppercase mb-1">Target Peran Pengguna</label>
              <select
                v-model="form.target_role"
                class="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="all">Semua Pengguna (All)</option>
                <option value="student">Mahasiswa (Student)</option>
                <option value="alumni">Alumni</option>
                <option value="partner">Mitra (Partner)</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-gray-700 uppercase mb-1">Tingkat Prioritas</label>
              <select
                v-model="form.priority"
                class="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="info">Info (Informasi Umum)</option>
                <option value="warning">Warning (Peringatan)</option>
                <option value="urgent">Urgent (Penting / Darurat)</option>
              </select>
            </div>
          </div>

          <!-- Action URL & Action Text (Rich format) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label class="block text-xs font-semibold text-gray-700 uppercase mb-1">Tautan / Action URL (Opsional)</label>
              <input
                v-model="form.action_url"
                type="text"
                maxlength="255"
                placeholder="/events/42 atau https://..."
                class="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-700 uppercase mb-1">Teks Tombol (Opsional)</label>
              <input
                v-model="form.action_text"
                type="text"
                maxlength="50"
                placeholder="Contoh: Lihat Detail / Daftar Sekarang"
                class="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          <!-- Options: Banner Toggle & ExpiresAt -->
          <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
            <label class="flex items-center gap-3 cursor-pointer">
              <input
                v-model="form.is_banner"
                type="checkbox"
                class="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span class="text-sm font-semibold text-gray-900 block">Tampilkan Banner Atas (Sticky Banner)</span>
                <span class="text-xs text-gray-500 block">
                  Pengumuman akan muncul sebagai banner di bagian paling atas situs pengguna.
                </span>
              </div>
            </label>

            <div v-if="form.is_banner || editingId" class="pt-2 border-t border-gray-200">
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-semibold text-gray-700 uppercase">Batas Waktu Kedaluwarsa Banner (Opsional)</label>
                <button
                  v-if="form.expires_at"
                  type="button"
                  @click="form.expires_at = ''"
                  class="text-xs text-red-600 hover:underline"
                >
                  Hapus batas waktu
                </button>
              </div>
              <input
                v-model="form.expires_at"
                type="datetime-local"
                class="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          <!-- Buttons -->
          <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="announcementStore.loading"
              class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
            >
              <LoadingSpinner v-if="announcementStore.loading" class="w-4 h-4" />
              {{ editingId ? 'Simpan Perubahan' : 'Kirim Broadcast' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Table Container -->
    <div class="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
      <div v-if="announcementStore.loading && announcementStore.adminAnnouncements.length === 0" class="p-12 text-center text-gray-500">
        <LoadingSpinner class="w-8 h-8 mx-auto mb-2" />
        Memuat riwayat pengumuman...
      </div>

      <div v-else-if="announcementStore.adminAnnouncements.length === 0" class="p-12 text-center">
        <svg class="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A2.501 2.501 0 013 11.2V8.8C3 7.475 4.075 6.4 5.4 6.4h.6" />
        </svg>
        <p class="text-gray-600 font-medium">Belum ada pengumuman broadcast yang dibuat</p>
        <p class="text-sm text-gray-400 mt-1">
          Klik "Buat Pengumuman Baru" untuk mempublikasikan pengumuman ke pengguna.
        </p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm text-gray-600">
          <thead class="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <tr>
              <th class="px-6 py-3.5">Pengumuman</th>
              <th class="px-6 py-3.5">Target</th>
              <th class="px-6 py-3.5">Prioritas</th>
              <th class="px-6 py-3.5">Banner Status</th>
              <th class="px-6 py-3.5">Waktu Rilis</th>
              <th class="px-6 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="item in announcementStore.adminAnnouncements" :key="item.id" class="hover:bg-gray-50/50 transition-colors">
              <!-- Detail Pengumuman -->
              <td class="px-6 py-4 max-w-xs">
                <span class="font-bold text-gray-900 block text-sm mb-0.5">
                  {{ item.title }}
                </span>
                <p class="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                  {{ item.message }}
                </p>
                <router-link
                  v-if="item.action_url && item.action_url.startsWith('/')"
                  :to="item.action_url"
                  class="text-[11px] text-blue-600 hover:underline font-semibold mt-1 inline-block"
                >
                  {{ item.action_text || item.action_url }} →
                </router-link>
                <a
                  v-else-if="item.action_url"
                  :href="item.action_url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-[11px] text-blue-600 hover:underline font-semibold mt-1 inline-block"
                >
                  {{ item.action_text || item.action_url }} ↗
                </a>
              </td>

              <!-- Target -->
              <td class="px-6 py-4 whitespace-nowrap text-xs font-medium">
                <span class="capitalize px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-mono">
                  {{ item.target_role === 'all' ? 'Semua User' : item.target_role }}
                </span>
              </td>

              <!-- Prioritas -->
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider', getPriorityBadge(item.priority)]">
                  {{ item.priority }}
                </span>
              </td>

              <!-- Banner -->
              <td class="px-6 py-4 whitespace-nowrap text-xs">
                <span v-if="item.is_banner" class="inline-flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Banner Aktif
                </span>
                <span v-else class="text-gray-400">Tidak</span>
              </td>

              <!-- Waktu -->
              <td class="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-mono">
                <div>{{ formatDate(item.created_at) }}</div>
                <div v-if="item.expires_at" class="text-[10px] text-amber-600 mt-0.5">
                  Expires: {{ formatDate(item.expires_at) }}
                </div>
              </td>

              <!-- Aksi -->
              <td class="px-6 py-4 whitespace-nowrap text-right space-x-1">
                <button
                  type="button"
                  @click="openEditModal(item)"
                  class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit Pengumuman"
                  aria-label="Edit Pengumuman"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  type="button"
                  @click="confirmDelete(item.id)"
                  class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Hapus Pengumuman"
                  aria-label="Hapus Pengumuman"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div
          v-if="totalPages > 1"
          class="flex items-center justify-between px-6 py-3 border-t border-gray-200 bg-gray-50/50 text-xs text-gray-600"
        >
          <span>
            Halaman {{ announcementStore.adminPagination.page }} dari {{ totalPages }} (Total
            {{ announcementStore.adminPagination.total }})
          </span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="announcementStore.adminPagination.page <= 1 || announcementStore.loading"
              @click="goToPage(announcementStore.adminPagination.page - 1)"
              class="px-3 py-1.5 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              :disabled="announcementStore.adminPagination.page >= totalPages || announcementStore.loading"
              @click="goToPage(announcementStore.adminPagination.page + 1)"
              class="px-3 py-1.5 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAnnouncementStore } from '@/stores/announcements'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const announcementStore = useAnnouncementStore()
const showModal = ref(false)
const editingId = ref(null)
const hadOriginalExpiry = ref(false)

const totalPages = computed(() => {
  const { total, limit } = announcementStore.adminPagination
  return Math.max(1, Math.ceil((total || 0) / (limit || 20)))
})

const form = ref({
  title: '',
  message: '',
  action_url: '',
  action_text: '',
  target_role: 'all',
  priority: 'info',
  is_banner: false,
  expires_at: '',
})

const toDatetimeLocal = (isoStr) => {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const openCreateModal = () => {
  editingId.value = null
  hadOriginalExpiry.value = false
  resetForm()
  showModal.value = true
}

const openEditModal = (item) => {
  editingId.value = item.id
  hadOriginalExpiry.value = !!item.expires_at
  form.value = {
    title: item.title || '',
    message: item.message || '',
    action_url: item.action_url || '',
    action_text: item.action_text || '',
    target_role: item.target_role || 'all',
    priority: item.priority || 'info',
    is_banner: !!item.is_banner,
    expires_at: toDatetimeLocal(item.expires_at),
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingId.value = null
  hadOriginalExpiry.value = false
}

const handleSubmit = async () => {
  const actionUrl = form.value.action_url.trim()
  if (
    actionUrl &&
    !actionUrl.startsWith('/') &&
    !actionUrl.startsWith('http://') &&
    !actionUrl.startsWith('https://')
  ) {
    alert('Action URL harus diawali dengan /, http://, atau https://')
    return
  }

  try {
    const payload = {
      title: form.value.title.trim(),
      message: form.value.message.trim(),
      target_role: form.value.target_role,
      priority: form.value.priority,
      is_banner: form.value.is_banner,
      action_url: actionUrl || '',
      action_text: form.value.action_text.trim() || '',
    }

    if (form.value.expires_at) {
      payload.expires_at = new Date(form.value.expires_at).toISOString()
    } else if (editingId.value && hadOriginalExpiry.value) {
      payload.clear_expires_at = true
    } else if (!editingId.value) {
      payload.expires_at = null
    }

    if (editingId.value) {
      await announcementStore.updateAnnouncement(editingId.value, payload)
    } else {
      await announcementStore.createBroadcast(payload)
    }
    closeModal()
    resetForm()
  } catch (e) {
    alert(e?.message || 'Gagal menyimpan pengumuman')
  }
}

const goToPage = (page) => {
  announcementStore.fetchAdminAnnouncements({ page })
}

const confirmDelete = async (id) => {
  if (confirm('Apakah Anda yakin ingin menghapus pengumuman ini?')) {
    try {
      await announcementStore.deleteAnnouncement(id)
    } catch (e) {
      alert(e?.message || 'Gagal menghapus pengumuman')
    }
  }
}

const resetForm = () => {
  form.value = {
    title: '',
    message: '',
    action_url: '',
    action_text: '',
    target_role: 'all',
    priority: 'info',
    is_banner: false,
    expires_at: '',
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getPriorityBadge = (priority) => {
  switch (priority) {
    case 'urgent':
      return 'bg-red-100 text-red-800 border border-red-300'
    case 'warning':
      return 'bg-amber-100 text-amber-800 border border-amber-300'
    case 'info':
    default:
      return 'bg-blue-100 text-blue-800 border border-blue-300'
  }
}

onMounted(() => {
  announcementStore.fetchAdminAnnouncements({ page: 1 })
})
</script>
