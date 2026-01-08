import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useJobsStore = defineStore('jobs', () => {
  const jobs = ref([
    {
      id: 1,
      title: 'Senior Frontend Developer',
      company: 'Tech Corp',
      description:
        'We are looking for an experienced Frontend Developer to join our team. You will be responsible for building responsive web applications using modern frameworks.',
      requirements:
        '5+ years of experience with React/Vue, Strong understanding of JavaScript/TypeScript, Experience with REST APIs and state management.',
      location: 'Jakarta, Indonesia',
      jobType: 'Full-time',
      salary: 120000000,
      imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=400&fit=crop',
      postedBy: { id: 1, name: 'John Doe' },
      postedAt: '2024-01-10T09:00:00',
      status: 'active',
      applicants: [],
    },
    {
      id: 2,
      title: 'Data Scientist',
      company: 'Analytics Inc',
      description:
        'Join our data science team to work on cutting-edge machine learning projects. You will analyze large datasets and build predictive models.',
      requirements:
        'Masters in Computer Science or related field, Experience with Python, TensorFlow, and SQL, Strong statistical analysis skills.',
      location: 'Remote',
      jobType: 'Full-time',
      salary: 150000000,
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
      postedBy: { id: 2, name: 'Jane Smith' },
      postedAt: '2024-01-12T14:30:00',
      status: 'active',
      applicants: [],
    },
    {
      id: 3,
      title: 'UX/UI Designer',
      company: 'Design Studio',
      description:
        'We need a creative UX/UI Designer to create beautiful and intuitive user interfaces for our clients.',
      requirements:
        'Portfolio demonstrating UX/UI skills, Proficiency in Figma and Adobe Creative Suite, Understanding of user-centered design principles.',
      location: 'Bandung, Indonesia',
      jobType: 'Contract',
      salary: 80000000,
      imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop',
      postedBy: { id: 3, name: 'Bob Johnson' },
      postedAt: '2024-01-08T10:15:00',
      status: 'pending',
      applicants: [],
    },
  ])

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship']

  const getJobById = (id) => {
    return jobs.value.find((j) => j.id === parseInt(id))
  }

  const postJob = (jobData) => {
    // Check if user is authorized (alumni or company_employee)
    if (jobData.postedBy?.role === 'student') {
      throw new Error('Students cannot post job listings')
    }

    const newJob = {
      id: jobs.value.length + 1,
      ...jobData,
      postedAt: new Date().toISOString(),
      status: 'active',
      applicants: [],
    }
    jobs.value.unshift(newJob)
    return newJob
  }

  const applyForJob = (jobId, applicationData) => {
    const job = getJobById(jobId)
    if (!job) return null

    const application = {
      id: Date.now(),
      ...applicationData,
      appliedAt: new Date().toISOString(),
      status: 'pending',
    }
    job.applicants.push(application)
    return application
  }

  const approveJob = (jobId) => {
    const job = getJobById(jobId)
    if (job) {
      job.status = 'active'
    }
  }

  const updateJob = (jobId, updates) => {
    const job = getJobById(jobId)
    if (!job) return false

    // Update allowed fields
    if (updates.title) job.title = updates.title
    if (updates.company) job.company = updates.company
    if (updates.description) job.description = updates.description
    if (updates.requirements) job.requirements = updates.requirements
    if (updates.location) job.location = updates.location
    if (updates.jobType) job.jobType = updates.jobType
    if (updates.salary) job.salary = updates.salary
    if (updates.imageUrl) job.imageUrl = updates.imageUrl

    return true
  }

  const updateApplicationStatus = (jobId, applicationId, newStatus) => {
    const job = getJobById(jobId)
    if (job) {
      const application = job.applicants.find((a) => a.id === applicationId)
      if (application) {
        application.status = newStatus
        return true
      }
    }
    return false
  }

  const toggleJobStatus = (jobId) => {
    const job = getJobById(jobId)
    if (job) {
      // Toggle between 'active' and 'closed'
      job.status = job.status === 'active' ? 'closed' : 'active'
      return job.status
    }
    return null
  }

  const deleteJob = (jobId) => {
    const index = jobs.value.findIndex((j) => j.id === jobId)
    if (index !== -1) {
      jobs.value.splice(index, 1)
    }
  }

  return {
    jobs,
    jobTypes,
    getJobById,
    postJob,
    applyForJob,
    approveJob,
    updateJob,
    deleteJob,
    toggleJobStatus,
    updateApplicationStatus,
  }
})
