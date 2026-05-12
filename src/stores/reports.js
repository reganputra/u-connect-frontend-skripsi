import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useReportsStore = defineStore('reports', () => {
  // --- State ---
  const reports = ref([])
  const reportDetail = ref(null)
  const pagination = ref({ total: 0, page: 1, limit: 10 })
  const loading = ref(false)
  const error = ref(null)

  const clearError = () => {
    error.value = null
  }
  const setError = (e) => {
    error.value = e?.message || 'Terjadi kesalahan'
  }

  // --- Admin: Fetch all reports ---
  const fetchAllReports = async ({ status = '', page = 1, limit = 10 } = {}) => {
    clearError()
    loading.value = true
    try {
      const params = new URLSearchParams({ page, limit })
      if (status) params.set('status', status)
      const res = await apiFetch(`/api/admin/reports?${params}`)
      const data = res?.data
      if (Array.isArray(data)) {
        reports.value = data
      } else {
        reports.value = data?.data || []
        pagination.value = {
          total: data?.total ?? 0,
          page: data?.page ?? page,
          limit: data?.limit ?? limit,
        }
      }
    } catch (e) {
      setError(e)
      reports.value = []
    } finally {
      loading.value = false
    }
  }

  const fetchReportDetail = async (id) => {
    clearError()
    loading.value = true
    try {
      const res = await apiFetch(`/api/admin/reports/${id}`)
      reportDetail.value = res?.data || null
    } catch (e) {
      setError(e)
      reportDetail.value = null
    } finally {
      loading.value = false
    }
  }

  const resolveReport = async (id, { adminNote = '', deleteContent = false } = {}) => {
    clearError()
    const res = await apiFetch(`/api/admin/reports/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ admin_note: adminNote, delete_content: deleteContent }),
    })
    _updateLocalReport(id, { Status: 'resolved', AdminNote: adminNote })
    return res?.data
  }

  const rejectReport = async (id, adminNote = '') => {
    clearError()
    const res = await apiFetch(`/api/admin/reports/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ admin_note: adminNote }),
    })
    _updateLocalReport(id, { Status: 'rejected', AdminNote: adminNote })
    return res?.data
  }

  // --- User: Submit own report ---
  const submitReport = async ({ target_type, target_id, report_type, description = '' }) => {
    clearError()
    const res = await apiFetch('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ target_type, target_id, report_type, description }),
    })
    return res?.data
  }

  // --- User: View own reports ---
  const fetchMyReports = async ({ page = 1, limit = 10 } = {}) => {
    clearError()
    loading.value = true
    try {
      const params = new URLSearchParams({ page, limit })
      const res = await apiFetch(`/api/reports/mine?${params}`)
      const data = res?.data
      // API returns { total, page, limit, reports: [] }
      if (data?.reports) {
        reports.value = data.reports
        pagination.value = {
          total: data.total ?? 0,
          page: data.page ?? page,
          limit: data.limit ?? limit,
        }
      } else if (Array.isArray(data)) {
        reports.value = data
      } else {
        reports.value = data?.data || []
        pagination.value = {
          total: data?.total ?? 0,
          page: data?.page ?? page,
          limit: data?.limit ?? limit,
        }
      }
    } catch (e) {
      setError(e)
      reports.value = []
    } finally {
      loading.value = false
    }
  }

  // --- Helpers ---
  const _updateLocalReport = (id, updates) => {
    const idx = reports.value.findIndex((r) => r.ID === id || r.id === id)
    if (idx !== -1) reports.value[idx] = { ...reports.value[idx], ...updates }
    if (reportDetail.value && (reportDetail.value.ID === id || reportDetail.value.id === id)) {
      reportDetail.value = { ...reportDetail.value, ...updates }
    }
  }

  // Backwards compatibility for old report_type labels used in UI
  const reportReasons = [
    { value: 'harassment', label: 'Harassment' },
    { value: 'violence', label: 'Violence' },
    { value: 'hate_speech', label: 'Hate Speech' },
    { value: 'spam', label: 'Spam' },
    { value: 'inappropriate', label: 'Inappropriate Content' },
    { value: 'misinformation', label: 'Misinformation' },
    { value: 'copyright', label: 'Copyright Violation' },
    { value: 'other', label: 'Other' },
  ]

  return {
    reports,
    reportDetail,
    pagination,
    loading,
    error,
    reportReasons,
    fetchAllReports,
    fetchReportDetail,
    resolveReport,
    rejectReport,
    submitReport,
    fetchMyReports,
  }
})
