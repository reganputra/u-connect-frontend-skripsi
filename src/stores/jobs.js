import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useJobsStore = defineStore('jobs', () => {
  const jobs = ref([])
  const pagination = ref({
    total: 0,
    page: 1,
    limit: 10,
  })
  const currentJob = ref(null)
  const applicants = ref([])
  const myApplications = ref([])
  const myOwnedJobs = ref([])
  const loading = ref(false)

  const jobTypes = ['full-time', 'part-time', 'internship', 'contract', 'freelance']

  const fetchJobs = async (params = {}) => {
    loading.value = true
    try {
      const queryParams = new URLSearchParams()
      if (params.search) queryParams.append('search', params.search)
      if (params.job_type) queryParams.append('job_type', params.job_type)
      if (params.status) queryParams.append('status', params.status)
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit)

      const res = await apiFetch(`/api/jobs?${queryParams.toString()}`)
      if (res.success) {
        jobs.value = res.data.jobs || res.data.data || []
        pagination.value = {
          total: res.data.total || 0,
          page: res.data.page || 1,
          limit: res.data.limit || 10,
        }
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchJobById = async (id) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/jobs/${id}`)
      if (res.success) {
        currentJob.value = res.data
        return res.data
      }
    } catch (error) {
      console.error('Failed to fetch job detail:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const postJob = async (formData) => {
    loading.value = true
    try {
      const res = await apiFetch('/api/jobs', {
        method: 'POST',
        body: formData,
      })
      if (res.success) {
        // Optionally add to list or just return
        return res.data
      }
    } catch (error) {
      console.error('Failed to post job:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateJob = async (id, formData) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/jobs/${id}`, {
        method: 'PUT',
        body: formData,
      })
      if (res.success) {
        if (currentJob.value && currentJob.value.ID === parseInt(id)) {
          currentJob.value = res.data
        }
        return res.data
      }
    } catch (error) {
      console.error('Failed to update job:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const deleteJob = async (id) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/jobs/${id}`, {
        method: 'DELETE',
      })
      if (res.success) {
        jobs.value = jobs.value.filter((j) => j.ID !== parseInt(id))
        return true
      }
    } catch (error) {
      console.error('Failed to delete job:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const applyForJob = async (jobId, formData) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/jobs/${jobId}/apply`, {
        method: 'POST',
        body: formData,
      })
      return res
    } catch (error) {
      console.error('Failed to apply for job:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const withdrawApplication = async (jobId) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/jobs/${jobId}/apply`, {
        method: 'DELETE',
      })
      return res
    } catch (error) {
      console.error('Failed to withdraw application:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchJobApplicants = async (jobId) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/jobs/${jobId}/applicants`)
      if (res.success) {
        applicants.value = res.data || []
        return res.data
      }
    } catch (error) {
      console.error('Failed to fetch applicants:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchMyApplications = async () => {
    loading.value = true
    try {
      const res = await apiFetch('/api/jobs/applications/mine')
      if (res.success) {
        myApplications.value = res.data || []
        return res.data
      }
    } catch (error) {
      console.error('Failed to fetch my applications:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchMyOwnedJobs = async (params = {}) => {
    loading.value = true
    try {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit)

      const res = await apiFetch(`/api/jobs/mine/owned?${queryParams.toString()}`)
      if (res.success) {
        myOwnedJobs.value = res.data.jobs || res.data.data || []
      }
    } catch (error) {
      console.error('Failed to fetch owned jobs:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateApplicationStatus = async (applicationId, status) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/jobs/applications/${applicationId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      if (res.success) {
        // Update local applicants list if it exists
        const index = applicants.value.findIndex((a) => a.ID === applicationId)
        if (index !== -1) {
          applicants.value[index].Status = status
          // If the response contains a new ResumeURL (potentially signed), update it
          if (res.data && res.data.ResumeURL) {
            applicants.value[index].ResumeURL = res.data.ResumeURL
          }
        }
        return res.data
      }
    } catch (error) {
      console.error('Failed to update application status:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    jobs,
    pagination,
    currentJob,
    applicants,
    myApplications,
    myOwnedJobs,
    loading,
    jobTypes,
    fetchJobs,
    fetchJobById,
    postJob,
    updateJob,
    deleteJob,
    applyForJob,
    withdrawApplication,
    fetchJobApplicants,
    fetchMyApplications,
    fetchMyOwnedJobs,
    updateApplicationStatus,
  }
})
