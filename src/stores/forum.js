import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useActivityStore } from './activity'
import { useCategoriesStore } from './categories'

export const useForumStore = defineStore('forum', () => {
  const activityStore = useActivityStore()
  const categoriesStore = useCategoriesStore()

  const categories = computed(() => categoriesStore.forumCategories.map((c) => c.name))

  const threads = ref([
    {
      id: 1,
      title: 'Tips for Landing Your First Job After Graduation',
      content:
        "Hey everyone! I wanted to share some insights from my job hunting experience. Networking is key - attend career fairs, connect with alumni, and don't be afraid to reach out on LinkedIn. Also, tailor your resume for each position!",
      category: 'Career',
      author: { id: 1, name: 'John Doe' },
      createdAt: '2024-01-15T10:30:00',
      votes: 15,
      replyCount: 8,
      imageUrl: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&h=400&fit=crop',
      reactions: {
        like: 12,
        love: 5,
        celebrate: 8,
        insightful: 15,
      },
      userReaction: null, // null, 'like', 'love', 'celebrate', 'insightful'
      replies: [
        {
          id: 101,
          content:
            'Great advice! I would also add that building a portfolio of projects really helped me stand out.',
          author: { id: 2, name: 'Jane Smith' },
          createdAt: '2024-01-15T11:00:00',
          reactions: {
            like: 5,
            love: 2,
            celebrate: 1,
            insightful: 7,
          },
          userReaction: null,
          parentReplyId: null,
          replies: [
            {
              id: 102,
              content: 'Absolutely! GitHub profile is like a second resume these days.',
              author: { id: 3, name: 'Bob Johnson' },
              createdAt: '2024-01-15T11:30:00',
              reactions: {
                like: 3,
                love: 0,
                celebrate: 0,
                insightful: 2,
              },
              userReaction: null,
              parentReplyId: 101,
            },
          ],
        },
      ],
    },
    {
      id: 2,
      title: 'Alumni Meetup - Tech Industry Insights',
      content:
        "Planning an informal meetup for alumni working in tech. We can discuss industry trends, share experiences, and network. Who's interested?",
      category: 'Events',
      author: { id: 2, name: 'Jane Smith' },
      createdAt: '2024-01-14T14:20:00',
      votes: 23,
      replyCount: 12,
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop',
      reactions: {
        like: 18,
        love: 10,
        celebrate: 15,
        insightful: 5,
      },
      userReaction: null,
      replies: [],
    },
    {
      id: 3,
      title: 'Best Resources for Learning Machine Learning',
      content:
        "I'm looking to transition into ML/AI. What are the best online courses, books, or resources you'd recommend for someone with a CS background?",
      category: 'Technology',
      author: { id: 3, name: 'Bob Johnson' },
      createdAt: '2024-01-13T09:15:00',
      votes: 31,
      replyCount: 15,
      imageUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop',
      reactions: {
        like: 20,
        love: 5,
        celebrate: 3,
        insightful: 25,
      },
      userReaction: null,
      replies: [],
    },
  ])

  const getThreadById = (id) => {
    return threads.value.find((t) => t.id === parseInt(id))
  }

  const createThread = (threadData) => {
    const newThread = {
      id: threads.value.length + 1,
      ...threadData,
      createdAt: new Date().toISOString(),
      votes: 0,
      replyCount: 0,
      imageUrl: threadData.imageUrl || null,
      reactions: {
        like: 0,
        love: 0,
        celebrate: 0,
        insightful: 0,
      },
      userReaction: null,
      replies: [],
    }
    threads.value.unshift(newThread)

    // Log Activity
    activityStore.logActivity(threadData.author.id, 'thread', newThread)

    return newThread
  }

  const addReply = (threadId, replyData) => {
    const thread = getThreadById(threadId)
    if (!thread) return

    const newReply = {
      id: Date.now(),
      content: replyData.content,
      author: replyData.author,
      createdAt: new Date().toISOString(),
      reactions: {
        like: 0,
        love: 0,
        celebrate: 0,
        insightful: 0,
      },
      userReaction: null,
      parentReplyId: replyData.parentReplyId || null,
      replies: [],
    }

    if (replyData.parentReplyId) {
      // Find parent reply and add nested reply
      const findAndAddReply = (replies) => {
        for (const reply of replies) {
          if (reply.id === replyData.parentReplyId) {
            if (!reply.replies) reply.replies = []
            reply.replies.push(newReply)
            return true
          }
          if (reply.replies && findAndAddReply(reply.replies)) {
            return true
          }
        }
        return false
      }
      findAndAddReply(thread.replies)
    } else {
      thread.replies.push(newReply)
    }

    thread.replyCount++
  }

  const voteThread = (threadId, direction) => {
    const thread = getThreadById(threadId)
    if (!thread) return

    if (direction === 'up') {
      thread.votes++
    } else if (direction === 'down' && thread.votes > 0) {
      thread.votes--
    }
  }

  const toggleReaction = (threadId, reactionType, replyId = null) => {
    const thread = getThreadById(threadId)
    if (!thread) return

    const target = replyId ? findReplyById(thread.replies, replyId) : thread

    if (!target) return

    // Remove previous reaction if exists
    if (target.userReaction) {
      target.reactions[target.userReaction]--
    }

    // Toggle reaction
    if (target.userReaction === reactionType) {
      target.userReaction = null
    } else {
      target.userReaction = reactionType
      target.reactions[reactionType]++
    }
  }

  const findReplyById = (replies, replyId) => {
    for (const reply of replies) {
      if (reply.id === replyId) return reply
      if (reply.replies) {
        const found = findReplyById(reply.replies, replyId)
        if (found) return found
      }
    }
    return null
  }

  const updateThread = (threadId, updates) => {
    const thread = getThreadById(threadId)
    if (!thread) return false

    // Update allowed fields
    if (updates.title) thread.title = updates.title
    if (updates.content) thread.content = updates.content
    if (updates.category) thread.category = updates.category

    return true
  }

  const deleteThread = (threadId) => {
    const index = threads.value.findIndex((t) => t.id === parseInt(threadId))
    if (index !== -1) {
      threads.value.splice(index, 1)
      return true
    }
    return false
  }

  return {
    categories,
    threads,
    getThreadById,
    createThread,
    addReply,
    voteThread,
    toggleReaction,
    updateThread,
    deleteThread,
  }
})
