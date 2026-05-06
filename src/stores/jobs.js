import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import { extractArray, extractField, normalizeJob, normalizeApplication } from '@/utils/normalizers'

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
        const jobList = extractArray(res?.data, 'jobs', 'Jobs', 'data', 'Data')
        jobs.value = jobList.map(normalizeJob)
        pagination.value = {
          total: extractField(res?.data, ['total', 'Total'], 0),
          page: extractField(res?.data, ['page', 'Page'], 1),
          limit: extractField(res?.data, ['limit', 'Limit', 'per_page'], 10),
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
        currentJob.value = normalizeJob(res?.data)
        return currentJob.value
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
        return normalizeJob(res?.data)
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
        const updatedJob = normalizeJob(res?.data)
        if (currentJob.value && currentJob.value.id === parseInt(id)) {
          currentJob.value = updatedJob
        }
        return updatedJob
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
        jobs.value = jobs.value.filter((j) => j.id !== parseInt(id))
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
        applicants.value = extractArray(res?.data, 'applicants', 'Applicants', 'data', 'Data').map(
          normalizeApplication,
        )
        return applicants.value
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
        myApplications.value = extractArray(
          res?.data,
          'applications',
          'Applications',
          'data',
          'Data',
        ).map(normalizeApplication)
        return myApplications.value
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
        const ownedList = extractArray(res?.data, 'jobs', 'Jobs', 'data', 'Data')
        myOwnedJobs.value = ownedList.map(normalizeJob)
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
        const index = applicants.value.findIndex((a) => a.id === applicationId)
        if (index !== -1) {
          applicants.value[index].status = status
          // If the response contains a new resumeUrl (potentially signed), update it
          const newResumeUrl = extractField(
            res?.data,
            ['ResumeURL', 'resume_url', 'resumeUrl'],
            null,
          )
          if (newResumeUrl) {
            applicants.value[index].resumeUrl = newResumeUrl
          }
        }
        return normalizeApplication(res?.data)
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
