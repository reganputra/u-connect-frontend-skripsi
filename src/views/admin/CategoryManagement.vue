<template>
  <div class="max-w-6xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Category Management</h1>
      <BaseButton variant="primary" @click="openAddModal">
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

    <!-- Forum Categories -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Forum Categories</h2>
      </template>
      <div class="space-y-2">
        <div
          v-for="category in categoriesStore.forumCategories"
          :key="category.id"
          class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
        >
          <div class="flex items-center gap-4">
            <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: category.color }"></div>
            <div>
              <h3 class="font-semibold text-gray-900">{{ category.name }}</h3>
              <p class="text-sm text-gray-600">{{ category.description }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-500">{{ getCategoryUsage(category.id) }} posts</span>
            <BaseButton size="sm" variant="secondary" @click="openEditModal(category)">
              Edit
            </BaseButton>
            <BaseButton size="sm" variant="danger" @click="handleDelete(category)">
              Delete
            </BaseButton>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Job Categories -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Job Categories</h2>
      </template>
      <div class="space-y-2">
        <div
          v-for="category in categoriesStore.jobCategories"
          :key="category.id"
          class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
        >
          <div class="flex items-center gap-4">
            <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: category.color }"></div>
            <div>
              <h3 class="font-semibold text-gray-900">{{ category.name }}</h3>
              <p class="text-sm text-gray-600">{{ category.description }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-500">{{ getCategoryUsage(category.id) }} jobs</span>
            <BaseButton size="sm" variant="secondary" @click="openEditModal(category)">
              Edit
            </BaseButton>
            <BaseButton size="sm" variant="danger" @click="handleDelete(category)">
              Delete
            </BaseButton>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Event Categories -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Event Categories</h2>
      </template>
      <div class="space-y-2">
        <div
          v-for="category in categoriesStore.eventCategories"
          :key="category.id"
          class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
        >
          <div class="flex items-center gap-4">
            <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: category.color }"></div>
            <div>
              <h3 class="font-semibold text-gray-900">{{ category.name }}</h3>
              <p class="text-sm text-gray-600">{{ category.description }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-500">{{ getCategoryUsage(category.id) }} events</span>
            <BaseButton size="sm" variant="secondary" @click="openEditModal(category)">
              Edit
            </BaseButton>
            <BaseButton size="sm" variant="danger" @click="handleDelete(category)">
              Delete
            </BaseButton>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Add/Edit Modal -->
    <BaseModal :show="showModal" @close="closeModal">
      <template #title>{{ isEditing ? 'Edit Category' : 'Add Category' }}</template>
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="label">Category Name</label>
          <input v-model="form.name" type="text" class="input" required />
        </div>
        <div>
          <label class="label">Type</label>
          <select v-model="form.type" class="input" required :disabled="isEditing">
            <option value="forum">Forum</option>
            <option value="job">Job</option>
            <option value="event">Event</option>
          </select>
        </div>
        <div>
          <label class="label">Description</label>
          <textarea v-model="form.description" class="input" rows="3"></textarea>
        </div>
        <div>
          <label class="label">Color</label>
          <input v-model="form.color" type="color" class="input h-12" />
        </div>
      </form>
      <template #footer>
        <BaseButton variant="secondary" @click="closeModal">Cancel</BaseButton>
        <BaseButton variant="primary" @click="handleSubmit">
          {{ isEditing ? 'Update' : 'Create' }}
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCategoriesStore } from '@/stores/categories'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const router = useRouter()
const authStore = useAuthStore()
const categoriesStore = useCategoriesStore()

// Redirect if not admin
if (authStore.user?.role !== 'admin') {
  router.push('/')
}

const showModal = ref(false)
const isEditing = ref(false)
const editingCategory = ref(null)
const form = ref({
  name: '',
  type: 'forum',
  description: '',
  color: '#6B7280',
})

const openAddModal = () => {
  isEditing.value = false
  editingCategory.value = null
  form.value = {
    name: '',
    type: 'forum',
    description: '',
    color: '#6B7280',
  }
  showModal.value = true
}

const openEditModal = (category) => {
  isEditing.value = true
  editingCategory.value = category
  form.value = {
    name: category.name,
    type: category.type,
    description: category.description,
    color: category.color,
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  isEditing.value = false
  editingCategory.value = null
}

const handleSubmit = () => {
  if (isEditing.value) {
    categoriesStore.updateCategory(editingCategory.value.id, form.value)
    alert('Category updated successfully!')
  } else {
    categoriesStore.addCategory(form.value)
    alert('Category created successfully!')
  }
  closeModal()
}

const handleDelete = (category) => {
  const usage = getCategoryUsage(category.id)
  if (usage > 0) {
    alert(`Cannot delete category "${category.name}" because it is being used by ${usage} posts.`)
    return
  }

  if (confirm(`Are you sure you want to delete the category "${category.name}"?`)) {
    categoriesStore.deleteCategory(category.id)
    alert('Category deleted successfully!')
  }
}

const getCategoryUsage = (categoryId) => {
  return categoriesStore.getCategoryUsageCount(categoryId)
}
</script>
