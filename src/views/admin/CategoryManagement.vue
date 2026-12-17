<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Manajemen Kategori</h1>
        <p class="text-sm text-gray-500 mt-1">
          Kategori digunakan bersama di postingan, thread forum, dan grup. Mengubah nama akan
          berdampak ke semua konten; menghapus akan mengalihkan konten ke <strong>Umum</strong>.
        </p>
      </div>
      <BaseButton variant="primary" @click="openCreate">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        Tambah Kategori
      </BaseButton>
    </div>

    <!-- Error -->
    <div
      v-if="categoriesStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
    >
      <PhWarning class="w-4 h-4 shrink-0" weight="bold" />
      <span>{{ categoriesStore.error }}</span>
    </div>

    <!-- Skeleton -->
    <BaseCard v-if="categoriesStore.loading">
      <div class="divide-y divide-gray-100">
        <div v-for="i in 5" :key="i" class="flex items-center justify-between py-4 animate-pulse">
          <div class="space-y-2">
            <div class="h-4 bg-gray-200 rounded w-32"></div>
            <div class="h-3 bg-gray-200 rounded w-48"></div>
          </div>
          <div class="flex gap-2">
            <div class="h-8 bg-gray-200 rounded w-16"></div>
            <div class="h-8 bg-gray-200 rounded w-16"></div>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Category List -->
    <BaseCard v-else-if="categoriesStore.categories.length">
      <div class="divide-y divide-gray-100">
        <div
          v-for="cat in categoriesStore.categories"
          :key="cat.ID || cat.id"
          class="flex items-center justify-between py-4"
        >
          <div class="flex items-center gap-3">
            <!-- Deterministic color dot -->
            <span
              class="w-3 h-3 rounded-full flex-shrink-0"
              :style="{ background: categoryColor(cat.Name || cat.name) }"
            ></span>
            <div>
              <p class="font-medium text-gray-900 flex items-center gap-2">
                {{ cat.Name || cat.name }}
                <!-- Lock icon for General -->
                <svg
                  v-if="(cat.Name || cat.name).toLowerCase() === 'general'"
                  class="w-3.5 h-3.5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  title="Tidak dapat dihapus"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </p>
              <p v-if="cat.Description || cat.description" class="text-sm text-gray-500">
                {{ cat.Description || cat.description }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <BaseButton size="sm" variant="secondary" @click="openEdit(cat)">Edit</BaseButton>
            <BaseButton
              size="sm"
              variant="danger"
              :disabled="(cat.Name || cat.name).toLowerCase() === 'general'"
              @click="handleDelete(cat)"
            >
              Hapus
            </BaseButton>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Empty -->
    <BaseCard v-else>
      <div class="py-12 text-center text-gray-400">
        <p class="text-sm">Belum ada kategori. Tambah satu untuk memulai.</p>
      </div>
    </BaseCard>

    <!-- Create / Edit Modal -->
    <BaseModal v-model="showModal" @close="closeModal">
      <template #title>{{ isEditing ? 'Edit Kategori' : 'Tambah Kategori' }}</template>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Error in modal -->
        <div
          v-if="formError"
          class="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
        >
          {{ formError }}
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Nama <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.name"
            type="text"
            class="input w-full"
            placeholder="contoh: Teknologi"
            required
            maxlength="64"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
          <textarea
            v-model="form.description"
            class="input w-full"
            rows="3"
            placeholder="Deskripsi singkat (opsional)"
            maxlength="255"
          ></textarea>
        </div>
      </form>

      <template #actions>
        <BaseButton variant="secondary" @click="closeModal" :disabled="submitting"
          >Batal</BaseButton
        >
        <BaseButton variant="primary" @click="handleSubmit" :loading="submitting">
          {{ isEditing ? 'Perbarui' : 'Buat' }}
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Delete Confirm Modal -->
    <BaseModal v-model="showDeleteConfirm" @close="showDeleteConfirm = false">
      <template #title>Hapus Kategori</template>
      <div class="space-y-3">
        <p class="text-gray-700">
          Apakah Anda yakin ingin menghapus
          <strong>{{ deletingCat?.Name || deletingCat?.name }}</strong
          >?
        </p>
        <div class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm flex items-start gap-2">
          <PhWarning class="w-4 h-4 shrink-0 mt-0.5" weight="bold" />
          <span>Semua konten dalam kategori ini akan dialihkan ke <strong>Umum</strong>.</span>
        </div>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showDeleteConfirm = false" :disabled="submitting"
          >Batal</BaseButton
        >
        <BaseButton variant="danger" @click="confirmDelete" :loading="submitting">Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useCategoriesStore } from '@/stores/categories'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { showAlert } from '@/utils/alert.js'
import { PhWarning } from '@phosphor-icons/vue'

const categoriesStore = useCategoriesStore()

// --- Modal state ---
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const submitting = ref(false)
const formError = ref('')

const form = ref({ name: '', description: '' })

// --- Delete state ---
const showDeleteConfirm = ref(false)
const deletingCat = ref(null)

// --- Helpers ---
const categoryColor = (name = '') => {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff
  const hue = hash % 360
  return `hsl(${hue}, 65%, 50%)`
}

// --- Open/close ---
const openCreate = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', description: '' }
  formError.value = ''
  showModal.value = true
}

const openEdit = (cat) => {
  isEditing.value = true
  editingId.value = cat.ID || cat.id
  form.value = {
    name: cat.Name || cat.name || '',
    description: cat.Description || cat.description || '',
  }
  formError.value = ''
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

// --- Submit ---
const handleSubmit = async () => {
  if (!form.value.name.trim()) {
    formError.value = 'Nama wajib diisi.'
    return
  }
  submitting.value = true
  formError.value = ''
  try {
    if (isEditing.value) {
      await categoriesStore.updateCategory(editingId.value, form.value)
    } else {
      await categoriesStore.createCategory(form.value)
    }
    closeModal()
  } catch (e) {
    formError.value = e?.message || 'Gagal menyimpan kategori.'
  } finally {
    submitting.value = false
  }
}

// --- Delete ---
const handleDelete = (cat) => {
  if ((cat.Name || cat.name).toLowerCase() === 'general') return
  deletingCat.value = cat
  showDeleteConfirm.value = true
}

const confirmDelete = async () => {
  submitting.value = true
  try {
    await categoriesStore.deleteCategory(deletingCat.value.ID || deletingCat.value.id)
    showDeleteConfirm.value = false
    deletingCat.value = null
  } catch (e) {
    showAlert(e?.message || 'Gagal menghapus kategori.', 'Error')
  } finally {
    submitting.value = false
  }
}

onMounted(() => categoriesStore.forceRefresh())
</script>
