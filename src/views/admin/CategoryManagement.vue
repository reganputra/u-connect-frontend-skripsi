<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Category Management</h1>
        <p class="text-sm text-gray-500 mt-1">
          Categories are shared across posts, forum threads, and groups. Renaming cascades to all
          content; deleting reassigns content to <strong>General</strong>.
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
        Add Category
      </BaseButton>
    </div>

    <!-- Error -->
    <div
      v-if="categoriesStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
    >
      ⚠️ {{ categoriesStore.error }}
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
                  title="Cannot be deleted"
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
              Delete
            </BaseButton>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Empty -->
    <BaseCard v-else>
      <div class="py-12 text-center text-gray-400">
        <p class="text-sm">No categories yet. Add one to get started.</p>
      </div>
    </BaseCard>

    <!-- Create / Edit Modal -->
    <BaseModal v-model="showModal" @close="closeModal">
      <template #title>{{ isEditing ? 'Edit Category' : 'Add Category' }}</template>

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
            Name <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.name"
            type="text"
            class="input w-full"
            placeholder="e.g. Technology"
            required
            maxlength="64"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            v-model="form.description"
            class="input w-full"
            rows="3"
            placeholder="Brief description (optional)"
            maxlength="255"
          ></textarea>
        </div>
      </form>

      <template #actions>
        <BaseButton variant="secondary" @click="closeModal" :disabled="submitting"
          >Cancel</BaseButton
        >
        <BaseButton variant="primary" @click="handleSubmit" :loading="submitting">
          {{ isEditing ? 'Update' : 'Create' }}
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Delete Confirm Modal -->
    <BaseModal v-model="showDeleteConfirm" @close="showDeleteConfirm = false">
      <template #title>Delete Category</template>
      <div class="space-y-3">
        <p class="text-gray-700">
          Are you sure you want to delete
          <strong>{{ deletingCat?.Name || deletingCat?.name }}</strong
          >?
        </p>
        <div class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
          ⚠️ All content in this category will be reassigned to <strong>General</strong>.
        </div>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showDeleteConfirm = false" :disabled="submitting"
          >Cancel</BaseButton
        >
        <BaseButton variant="danger" @click="confirmDelete" :loading="submitting"
          >Delete</BaseButton
        >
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
    formError.value = 'Name is required.'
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
    formError.value = e?.message || 'Failed to save category.'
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
    showAlert(e?.message || 'Failed to delete category.', 'Error')
  } finally {
    submitting.value = false
  }
}

onMounted(() => categoriesStore.forceRefresh())
</script>
