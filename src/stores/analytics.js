import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useAnalyticsStore = defineStore('analytics', () => {
  // State
  const overview = ref(null)
  const trends = ref([])
  const topContent = ref({
    post: [],
    group: [],
  })
  const loading = ref(false)
  const error = ref(null)

  // Actions
  const fetchOverview = async () => {
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch('/api/admin/analytics/overview')
      if (res.success) {
        overview.value = res.data
        return res.data
      }
    } catch (err) {
      error.value = err.message || 'Failed to fetch overview'
      console.error('Failed to fetch analytics overview:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchTrends = async (days = 30) => {
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch(`/api/admin/analytics/trends?days=${days}`)
      if (res.success) {
        trends.value = res.data?.data || []
        return trends.value
      }
    } catch (err) {
      error.value = err.message || 'Failed to fetch trends'
      console.error('Failed to fetch analytics trends:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchTopContent = async (type = 'post', days = 7, limit = 10) => {
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch(
        `/api/admin/analytics/top-content?type=${type}&days=${days}&limit=${limit}`,
      )
      if (res.success) {
        topContent.value[type] = res.data?.data || []
        return topContent.value[type]
      }
    } catch (err) {
      error.value = err.message || 'Failed to fetch top content'
      console.error('Failed to fetch top content:', err)
    } finally {
      loading.value = false
    }
  }

  // Load all analytics data
  const loadAllAnalytics = async () => {
    loading.value = true
    try {
      await Promise.all([
        fetchOverview(),
        fetchTrends(),
        fetchTopContent('post'),
        fetchTopContent('group'),
      ])
    } catch (err) {
      error.value = err.message || 'Failed to load analytics'
    } finally {
      loading.value = false
    }
  }

  return {
    overview,
    trends,
    topContent,
    loading,
    error,
    fetchOverview,
    fetchTrends,
    fetchTopContent,
    loadAllAnalytics,
  }
})
