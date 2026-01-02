import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useReportsStore = defineStore('reports', () => {
  const reports = ref([
    {
      id: 1,
      type: 'thread',
      contentId: 1,
      contentTitle: 'Tips for Landing Your First Job',
      reason: 'Spam',
      description: 'This post is just advertising a paid service.',
      reporterId: 2,
      reporterName: 'Jane Smith',
      status: 'pending',
      timestamp: '2024-01-20T10:30:00',
    },
    {
      id: 2,
      type: 'comment',
      contentId: 101, // ID of the comment/reply
      contentTitle: 'Reply to: Career Advice',
      reason: 'Harassment',
      description: 'The language used here is inappropriate.',
      reporterId: 3,
      reporterName: 'Bob Johnson',
      status: 'resolved',
      timestamp: '2024-01-21T14:15:00',
    },
  ])

  const reportReasons = [
    'Spam',
    'Harassment',
    'Inappropriate Content',
    'False Information',
    'Other',
  ]

  const submitReport = (reportData) => {
    const newReport = {
      id: Date.now(),
      ...reportData,
      status: 'pending',
      timestamp: new Date().toISOString(),
    }
    reports.value.unshift(newReport)
    return true
  }

  const resolveReport = (reportId) => {
    const report = reports.value.find((r) => r.id === reportId)
    if (report) {
      report.status = 'resolved'
    }
  }

  const rejectReport = (reportId, rejectionReason) => {
    const report = reports.value.find((r) => r.id === reportId)
    if (report) {
      report.status = 'rejected'
      report.rejectionReason = rejectionReason
    }
  }

  const deleteContent = (type, id) => {
    // In a real app, this would call the respective API
    // For prototype, we might need to cross-call other stores or just simulate success
    console.log(`Deleting ${type} with ID ${id}`)
    return true
  }

  const getPendingReports = () => {
    return reports.value.filter((r) => r.status === 'pending')
  }

  return {
    reports,
    reportReasons,
    submitReport,
    resolveReport,
    rejectReport,
    deleteContent,
    getPendingReports,
  }
})
