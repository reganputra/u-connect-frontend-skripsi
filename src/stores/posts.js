import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './auth'
import { useUserStore } from './user'

export const usePostsStore = defineStore('posts', () => {
  // State
  const posts = ref([
    {
      id: 1,
      authorId: 200,
      content:
        "Excited to share that I just started my new role as Senior Software Engineer at TechVision Inc! 🎉 Looking forward to working on innovative projects and contributing to the team's success.",
      category: 'Career',
      images: [],
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: null,
      reactions: [
        { userId: 100, emoji: '👍' },
        { userId: 201, emoji: '❤️' },
        { userId: 202, emoji: '🎉' },
      ],
      upvotes: [100, 201, 202, 203],
      downvotes: [],
      commentCount: 3,
    },
    {
      id: 2,
      authorId: 201,
      content:
        'Just defended my thesis on Machine Learning applications in Healthcare! 🎓 Grateful for all the support from my professors and peers. On to the next chapter!',
      category: 'Education',
      images: [],
      createdAt: '2024-01-14T15:20:00Z',
      updatedAt: null,
      reactions: [
        { userId: 200, emoji: '👍' },
        { userId: 100, emoji: '🎉' },
      ],
      upvotes: [200, 100, 202],
      downvotes: [],
      commentCount: 5,
    },
    {
      id: 3,
      authorId: 100,
      content:
        'Looking for recommendations on the best online courses for Data Science. Any suggestions from the community? 📊',
      category: 'Technology',
      images: [],
      createdAt: '2024-01-13T09:15:00Z',
      updatedAt: null,
      reactions: [{ userId: 201, emoji: '👍' }],
      upvotes: [201, 202],
      downvotes: [],
      commentCount: 8,
    },
    {
      id: 4,
      authorId: 203,
      content:
        'Had an amazing time at the Alumni Networking Event last night! Great conversations and reconnecting with old friends. 🤝',
      category: 'Events',
      images: [],
      createdAt: '2024-01-12T20:45:00Z',
      updatedAt: null,
      reactions: [
        { userId: 100, emoji: '❤️' },
        { userId: 200, emoji: '👍' },
      ],
      upvotes: [100, 200],
      downvotes: [],
      commentCount: 2,
    },
    {
      id: 5,
      authorId: 200,
      content:
        "Sharing some thoughts on work-life balance in the tech industry. It's important to set boundaries and prioritize mental health. What strategies work for you?",
      category: null,
      images: [],
      createdAt: '2024-01-11T14:30:00Z',
      updatedAt: null,
      reactions: [
        { userId: 100, emoji: '👍' },
        { userId: 201, emoji: '❤️' },
        { userId: 203, emoji: '🙏' },
      ],
      upvotes: [100, 201, 203],
      downvotes: [],
      commentCount: 12,
    },
  ])

  const comments = ref([
    {
      id: 1,
      postId: 1,
      authorId: 100,
      content: 'Congratulations! Well deserved! 🎉',
      parentCommentId: null,
      createdAt: '2024-01-15T11:00:00Z',
      reactions: [{ userId: 200, emoji: '👍' }],
      upvotes: [200, 201],
      downvotes: [],
    },
    {
      id: 2,
      postId: 1,
      authorId: 201,
      content: 'So happy for you! TechVision is a great company.',
      parentCommentId: null,
      createdAt: '2024-01-15T11:30:00Z',
      reactions: [],
      upvotes: [200],
      downvotes: [],
    },
    {
      id: 3,
      postId: 1,
      authorId: 200,
      content: 'Thank you both! Really appreciate the support! 🙏',
      parentCommentId: 1,
      createdAt: '2024-01-15T12:00:00Z',
      reactions: [{ userId: 100, emoji: '❤️' }],
      upvotes: [100],
      downvotes: [],
    },
  ])

  const categories = ref([
    'Career',
    'Education',
    'Technology',
    'Events',
    'General',
    'Networking',
    'Opportunities',
  ])

  // Getters
  const allPosts = computed(() => {
    const userStore = useUserStore()
    return posts.value
      .map((post) => ({
        ...post,
        author: userStore.getUserById(post.authorId),
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  })

  const getPostById = (postId) => {
    const userStore = useUserStore()
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return null
    return {
      ...post,
      author: userStore.getUserById(post.authorId),
    }
  }

  const getPostsByCategory = (category) => {
    return allPosts.value.filter((post) => post.category === category)
  }

  const getCommentsByPostId = (postId) => {
    const userStore = useUserStore()
    return comments.value
      .filter((c) => c.postId === postId)
      .map((comment) => ({
        ...comment,
        author: userStore.getUserById(comment.authorId),
      }))
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  }

  const getReactionCount = (postId, emoji) => {
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return 0
    return post.reactions.filter((r) => r.emoji === emoji).length
  }

  const getUserReaction = (postId, userId) => {
    const post = posts.value.find((p) => p.id === postId)
    if (!post) return null
    const reaction = post.reactions.find((r) => r.userId === userId)
    return reaction ? reaction.emoji : null
  }

  const hasUserUpvoted = (postId, userId) => {
    const post = posts.value.find((p) => p.id === postId)
    return post ? post.upvotes.includes(userId) : false
  }

  const hasUserDownvoted = (postId, userId) => {
    const post = posts.value.find((p) => p.id === postId)
    return post ? post.downvotes.includes(userId) : false
  }

  // Actions
  const createPost = (content, images = [], category = null) => {
    const authStore = useAuthStore()
    if (!authStore.user) return null

    const newPost = {
      id: Math.max(...posts.value.map((p) => p.id), 0) + 1,
      authorId: authStore.user.id,
      content,
      category,
      images,
      createdAt: new Date().toISOString(),
      updatedAt: null,
      reactions: [],
      upvotes: [],
      downvotes: [],
      commentCount: 0,
    }

    posts.value.unshift(newPost)
    return newPost
  }

  const updatePost = (postId, content, images = [], category = null) => {
    const authStore = useAuthStore()
    const post = posts.value.find((p) => p.id === postId)

    if (!post || post.authorId !== authStore.user?.id) return false

    post.content = content
    post.images = images
    post.category = category
    post.updatedAt = new Date().toISOString()
    return true
  }

  const deletePost = (postId) => {
    const authStore = useAuthStore()
    const postIndex = posts.value.findIndex((p) => p.id === postId)

    if (postIndex === -1) return false

    const post = posts.value[postIndex]
    if (post.authorId !== authStore.user?.id) return false

    posts.value.splice(postIndex, 1)
    // Also delete all comments for this post
    comments.value = comments.value.filter((c) => c.postId !== postId)
    return true
  }

  const addReaction = (postId, emoji) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const post = posts.value.find((p) => p.id === postId)
    if (!post) return false

    // Remove existing reaction if any
    post.reactions = post.reactions.filter((r) => r.userId !== authStore.user.id)

    // Add new reaction
    post.reactions.push({
      userId: authStore.user.id,
      emoji,
    })

    return true
  }

  const removeReaction = (postId) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const post = posts.value.find((p) => p.id === postId)
    if (!post) return false

    post.reactions = post.reactions.filter((r) => r.userId !== authStore.user.id)
    return true
  }

  const upvotePost = (postId) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const post = posts.value.find((p) => p.id === postId)
    if (!post) return false

    // Remove from downvotes if present
    post.downvotes = post.downvotes.filter((id) => id !== authStore.user.id)

    // Toggle upvote
    if (post.upvotes.includes(authStore.user.id)) {
      post.upvotes = post.upvotes.filter((id) => id !== authStore.user.id)
    } else {
      post.upvotes.push(authStore.user.id)
    }

    return true
  }

  const downvotePost = (postId) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const post = posts.value.find((p) => p.id === postId)
    if (!post) return false

    // Remove from upvotes if present
    post.upvotes = post.upvotes.filter((id) => id !== authStore.user.id)

    // Toggle downvote
    if (post.downvotes.includes(authStore.user.id)) {
      post.downvotes = post.downvotes.filter((id) => id !== authStore.user.id)
    } else {
      post.downvotes.push(authStore.user.id)
    }

    return true
  }

  const addComment = (postId, content, parentCommentId = null) => {
    const authStore = useAuthStore()
    if (!authStore.user) return null

    const post = posts.value.find((p) => p.id === postId)
    if (!post) return null

    const newComment = {
      id: Math.max(...comments.value.map((c) => c.id), 0) + 1,
      postId,
      authorId: authStore.user.id,
      content,
      parentCommentId,
      createdAt: new Date().toISOString(),
      reactions: [],
      upvotes: [],
      downvotes: [],
    }

    comments.value.push(newComment)
    post.commentCount++

    return newComment
  }

  const addCommentReaction = (commentId, emoji) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const comment = comments.value.find((c) => c.id === commentId)
    if (!comment) return false

    // Remove existing reaction if any
    comment.reactions = comment.reactions.filter((r) => r.userId !== authStore.user.id)

    // Add new reaction
    comment.reactions.push({
      userId: authStore.user.id,
      emoji,
    })

    return true
  }

  const removeCommentReaction = (commentId) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const comment = comments.value.find((c) => c.id === commentId)
    if (!comment) return false

    comment.reactions = comment.reactions.filter((r) => r.userId !== authStore.user.id)
    return true
  }

  const upvoteComment = (commentId) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const comment = comments.value.find((c) => c.id === commentId)
    if (!comment) return false

    // Remove from downvotes if present
    comment.downvotes = comment.downvotes.filter((id) => id !== authStore.user.id)

    // Toggle upvote
    if (comment.upvotes.includes(authStore.user.id)) {
      comment.upvotes = comment.upvotes.filter((id) => id !== authStore.user.id)
    } else {
      comment.upvotes.push(authStore.user.id)
    }

    return true
  }

  const downvoteComment = (commentId) => {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const comment = comments.value.find((c) => c.id === commentId)
    if (!comment) return false

    // Remove from upvotes if present
    comment.upvotes = comment.upvotes.filter((id) => id !== authStore.user.id)

    // Toggle downvote
    if (comment.downvotes.includes(authStore.user.id)) {
      comment.downvotes = comment.downvotes.filter((id) => id !== authStore.user.id)
    } else {
      comment.downvotes.push(authStore.user.id)
    }

    return true
  }

  return {
    // State
    posts,
    comments,
    categories,
    // Getters
    allPosts,
    getPostById,
    getPostsByCategory,
    getCommentsByPostId,
    getReactionCount,
    getUserReaction,
    hasUserUpvoted,
    hasUserDownvoted,
    // Actions
    createPost,
    updatePost,
    deletePost,
    addReaction,
    removeReaction,
    upvotePost,
    downvotePost,
    addComment,
    addCommentReaction,
    removeCommentReaction,
    upvoteComment,
    downvoteComment,
  }
})
