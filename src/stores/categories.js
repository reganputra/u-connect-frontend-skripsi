import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref([
    // Forum Categories
    {
      id: 1,
      name: 'General',
      type: 'forum',
      description: 'General discussions',
      color: '#6B7280',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 2,
      name: 'Career',
      type: 'forum',
      description: 'Career advice and job hunting',
      color: '#3B82F6',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 3,
      name: 'Academic',
      type: 'forum',
      description: 'Academic discussions and study tips',
      color: '#8B5CF6',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 4,
      name: 'Technology',
      type: 'forum',
      description: 'Tech discussions and programming',
      color: '#10B981',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 5,
      name: 'Events',
      type: 'forum',
      description: 'Event announcements and discussions',
      color: '#F59E0B',
      createdAt: '2024-01-01T00:00:00',
    },

    // Job Categories
    {
      id: 6,
      name: 'Full-time',
      type: 'job',
      description: 'Full-time positions',
      color: '#3B82F6',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 7,
      name: 'Internship',
      type: 'job',
      description: 'Internship opportunities',
      color: '#8B5CF6',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 8,
      name: 'Part-time',
      type: 'job',
      description: 'Part-time positions',
      color: '#10B981',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 9,
      name: 'Contract',
      type: 'job',
      description: 'Contract-based work',
      color: '#F59E0B',
      createdAt: '2024-01-01T00:00:00',
    },

    // Event Categories
    {
      id: 10,
      name: 'Networking',
      type: 'event',
      description: 'Networking events',
      color: '#3B82F6',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 11,
      name: 'Workshop',
      type: 'event',
      description: 'Workshops and training',
      color: '#8B5CF6',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 12,
      name: 'Career Fair',
      type: 'event',
      description: 'Career fairs and job expos',
      color: '#10B981',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 13,
      name: 'Seminar',
      type: 'event',
      description: 'Seminars and talks',
      color: '#F59E0B',
      createdAt: '2024-01-01T00:00:00',
    },
    {
      id: 14,
      name: 'Social',
      type: 'event',
      description: 'Social gatherings',
      color: '#EC4899',
      createdAt: '2024-01-01T00:00:00',
    },
  ])

  const getCategoriesByType = (type) => {
    return categories.value.filter((cat) => cat.type === type)
  }

  const getCategoryById = (id) => {
    return categories.value.find((cat) => cat.id === parseInt(id))
  }

  const forumCategories = computed(() => getCategoriesByType('forum'))
  const jobCategories = computed(() => getCategoriesByType('job'))
  const eventCategories = computed(() => getCategoriesByType('event'))

  const addCategory = (categoryData) => {
    const newCategory = {
      id: Math.max(...categories.value.map((c) => c.id), 0) + 1,
      name: categoryData.name,
      type: categoryData.type,
      description: categoryData.description || '',
      color: categoryData.color || '#6B7280',
      createdAt: new Date().toISOString(),
    }
    categories.value.push(newCategory)
    return newCategory
  }

  const updateCategory = (id, updates) => {
    const category = getCategoryById(id)
    if (category) {
      Object.assign(category, updates)
      return true
    }
    return false
  }

  const deleteCategory = (id) => {
    const index = categories.value.findIndex((cat) => cat.id === parseInt(id))
    if (index !== -1) {
      categories.value.splice(index, 1)
      return true
    }
    return false
  }

  const getCategoryUsageCount = (categoryId) => {
    // This would check usage across forum, jobs, events
    // For now, return mock data
    return Math.floor(Math.random() * 20)
  }

  return {
    categories,
    forumCategories,
    jobCategories,
    eventCategories,
    getCategoriesByType,
    getCategoryById,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoryUsageCount,
  }
})
