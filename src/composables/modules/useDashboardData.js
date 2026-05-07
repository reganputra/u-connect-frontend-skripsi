/**
 * Dashboard Data Composable
 *
 * Manages dashboard activity data fetching and tab switching.
 *
 * @example
 * const {
 *   activeTab,
 *   tabs,
 *   myJobApplications,
 *   myEvents,
 *   myGroups,
 *   loading,
 *   fetchDashboardData,
 *   withdrawApplication
 * } = useDashboardData()
 */

import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useJobsStore } from '@/stores/jobs'
import { useEventsStore } from '@/stores/events'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { showAlert } from '@/utils/alert.js'
import { useForumStore } from '@/stores/forum'
import { usePostsStore } from '@/stores/posts'

export function useDashboardData() {
  // Stores
  const authStore = useAuthStore()
  const jobsStore = useJobsStore()
  const eventsStore = useEventsStore()
  const groupsStore = useDiscussionGroupsStore()
  const forumStore = useForumStore()
  const postsStore = usePostsStore()

  // Local state
  const loading = ref(false)
  const activeTab = ref('')
  const withdrawingId = ref(null)

  // User role
  const userRole = computed(() => authStore.user?.role)

  // Data getters
  const myJobApplications = computed(() => jobsStore.myApplications)
  const myJobPostings = computed(() => jobsStore.myOwnedJobs)
  const myThreads = computed(() => {
    if (!authStore.user) return []
    return forumStore.threads.filter((thread) => thread.author?.id === authStore.user.id)
  })
  const myEvents = computed(() => eventsStore.myOwnedEvents)
  const myRegisteredEvents = computed(() => eventsStore.myRegisteredEvents)
  const myJoinedGroups = computed(() => groupsStore.joinedGroups)
  const myOwnedGroups = computed(() => groupsStore.ownedGroups)

  // Tab configuration based on role
  const tabs = computed(() => {
    const t = []
    const role = userRole.value

    if (role === 'student' || role === 'alumni') {
      t.push({
        id: 'applications',
        label: 'My Applications',
        count: myJobApplications.value?.length || 0,
      })
      t.push({
        id: 'registered_events',
        label: 'Registered Events',
        count: myRegisteredEvents.value?.length || 0,
      })
      t.push({
        id: 'joined_groups',
        label: 'Joined Groups',
        count: myJoinedGroups.value?.length || 0,
      })
    }

    if (role === 'alumni' || role === 'partner') {
      t.push({
        id: 'jobs',
        label: 'My Job Postings',
        count: myJobPostings.value?.length || 0,
      })
      t.push({
        id: 'events',
        label: 'Owned Events',
        count: myEvents.value?.length || 0,
      })
    }

    if (role === 'alumni') {
      t.push({
        id: 'owned_groups',
        label: 'Owned Groups',
        count: myOwnedGroups.value?.length || 0,
      })
    }

    t.push({
      id: 'threads',
      label: 'My Threads',
      count: myThreads.value?.length || 0,
    })

    return t
  })

  // Set default tab when tabs change
  const setDefaultTab = () => {
    const availableTabs = tabs.value
    if (availableTabs.length > 0 && !availableTabs.find((t) => t.id === activeTab.value)) {
      activeTab.value = availableTabs[0].id
    }
  }

  // Fetch all dashboard data
  const fetchDashboardData = async () => {
    loading.value = true

    try {
      const role = userRole.value

      // Global fetches for recent activity feed
      await Promise.all([
        jobsStore.fetchJobs({ limit: 5, status: 'open' }),
        postsStore.fetchFeed(1, 5),
        eventsStore.fetchEvents({ limit: 5 }),
      ])

      // Role-specific fetches
      if (['alumni', 'student'].includes(role)) {
        await Promise.all([
          jobsStore.fetchMyApplications(),
          eventsStore.fetchMyRegisteredEvents(),
          groupsStore.fetchJoinedGroups(),
        ])
      }

      if (['alumni', 'partner'].includes(role)) {
        await Promise.all([jobsStore.fetchMyOwnedJobs(), eventsStore.fetchMyOwnedEvents()])
      }

      if (role === 'alumni') {
        await groupsStore.fetchOwnedGroups()
      }

      setDefaultTab()
    } finally {
      loading.value = false
    }
  }

  // Withdraw job application
  const withdrawApplication = async (application) => {
    if (
      !confirm(
        `Withdraw your application for "${application.Job?.Title || 'this job'}"? This cannot be undone.`,
      )
    ) {
      return
    }

    withdrawingId.value = application.ID || application.id

    try {
      await jobsStore.withdrawApplication(application.JobID || application.jobId)
      await jobsStore.fetchMyApplications()
    } catch (error) {
      showAlert(error.message || 'Failed to withdraw application.', 'Error')
    } finally {
      withdrawingId.value = null
    }
  }

  // Initialize on mount
  onMounted(() => {
    fetchDashboardData()
  })

  return {
    // State
    activeTab,
    loading,
    withdrawingId,

    // Data
    tabs,
    myJobApplications,
    myJobPostings,
    myThreads,
    myEvents,
    myRegisteredEvents,
    myJoinedGroups,
    myOwnedGroups,

    // User
    userRole,

    // Actions
    fetchDashboardData,
    withdrawApplication,
    setDefaultTab,
  }
}

export default useDashboardData
