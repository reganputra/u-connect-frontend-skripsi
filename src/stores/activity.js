import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useActivityStore = defineStore('activity', () => {
  // Mock Data
  const activities = ref([
    {
      id: 1,
      userId: 2, // Jane Smith
      type: 'thread',
      contentId: 101,
      title: 'Tips for Technical Interviews',
      timestamp: '2024-01-02T14:30:00',
    },
    {
      id: 2,
      userId: 4, // Alice Williams
      type: 'job',
      contentId: 202,
      title: 'Product Manager at Startup Hub',
      timestamp: '2024-01-03T09:15:00',
    },
    {
      id: 3,
      userId: 2, // Jane Smith
      type: 'event',
      contentId: 303,
      title: 'Data Science Workshop',
      timestamp: '2024-01-01T10:00:00',
    },
  ])

  const logActivity = (userId, type, content) => {
    const newActivity = {
      id: Date.now(),
      userId,
      type,
      contentId: content.id,
      title: content.title || content.content?.substring(0, 50) || 'New Activity',
      timestamp: new Date().toISOString(),
    }
    activities.value.unshift(newActivity)
  }

  const getFeedForUser = (userId, followingIds = []) => {
    // Return activities from users that the current user follows
    // Sort by newest first
    return activities.value
      .filter((a) => followingIds.includes(a.userId))
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  }

  const getAllActivities = () => {
    // For global feed or testing
    return activities.value.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  }

  const addActivity = (activityData) => {
    const newActivity = {
      id: Date.now(),
      userId: activityData.userId,
      type: activityData.type,
      description: activityData.description,
      relatedId: activityData.relatedId,
      timestamp: new Date().toISOString(),
    }
    activities.value.unshift(newActivity)
  }

  return {
    activities,
    logActivity,
    addActivity,
    getFeedForUser,
    getAllActivities,
  }
})
