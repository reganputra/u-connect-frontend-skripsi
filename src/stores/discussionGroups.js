import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useActivityStore } from './activity'
import { useAuthStore } from './auth'

export const useDiscussionGroupsStore = defineStore('discussionGroups', () => {
  const activityStore = useActivityStore()

  // Groups
  const groups = ref([
    {
      id: 1,
      name: 'Career Development',
      description: 'Share career tips, job opportunities, and professional growth strategies',
      coverImage:
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=400&fit=crop',
      creatorId: 1,
      createdAt: '2024-01-10T10:00:00',
      memberIds: [1, 2, 3, 4, 5],
      category: 'Career',
      isPublic: true,
      rules: 'Be respectful, share valuable insights, no spam',
      articleCount: 3,
    },
    {
      id: 2,
      name: 'Tech Innovations',
      description: 'Discuss latest technologies, programming trends, and tech news',
      coverImage:
        'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=400&fit=crop',
      creatorId: 2,
      createdAt: '2024-01-12T14:30:00',
      memberIds: [1, 2, 3, 6],
      category: 'Technology',
      isPublic: true,
      rules: 'Stay on topic, cite sources, be constructive',
      articleCount: 2,
    },
  ])

  // Articles
  const articles = ref([
    {
      id: 1,
      groupId: 1,
      title: 'How to Ace Your Technical Interview',
      content:
        'Technical interviews can be challenging, but with proper preparation, you can succeed. Here are my top tips:\n\n1. Practice coding problems daily\n2. Understand data structures deeply\n3. Communicate your thought process\n4. Ask clarifying questions\n\nRemember, interviewers want to see how you think!',
      authorId: 1,
      createdAt: '2024-01-15T10:30:00',
      updatedAt: '2024-01-15T10:30:00',
      images: ['https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=600&fit=crop'],
      reactions: { '👍': 12, '❤️': 5, '💡': 8 },
      commentCount: 5,
      isPinned: true,
    },
    {
      id: 2,
      groupId: 1,
      title: 'Networking Tips for Recent Graduates',
      content:
        "Building your professional network is crucial. Attend industry events, connect on LinkedIn, and don't be afraid to reach out to alumni. Your network is your net worth!",
      authorId: 3,
      createdAt: '2024-01-16T14:20:00',
      updatedAt: '2024-01-16T14:20:00',
      images: [],
      reactions: { '👍': 8, '🎉': 3 },
      commentCount: 3,
      isPinned: false,
    },
    {
      id: 3,
      groupId: 2,
      title: 'The Rise of AI in 2024',
      content:
        'AI is transforming every industry. From healthcare to finance, machine learning models are becoming more sophisticated. What are your thoughts on AI ethics?',
      authorId: 2,
      createdAt: '2024-01-17T09:00:00',
      updatedAt: '2024-01-17T09:00:00',
      images: ['https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop'],
      reactions: { '💡': 15, '😮': 6 },
      commentCount: 8,
      isPinned: true,
    },
  ])

  // Comments
  const comments = ref([
    {
      id: 1,
      articleId: 1,
      content: 'Great tips! I would also add: practice explaining your solutions out loud.',
      authorId: 2,
      createdAt: '2024-01-15T11:00:00',
      reactions: { '👍': 5 },
      parentCommentId: null,
    },
    {
      id: 2,
      articleId: 1,
      content: 'Absolutely! Mock interviews helped me a lot.',
      authorId: 3,
      createdAt: '2024-01-15T11:30:00',
      reactions: { '👍': 3 },
      parentCommentId: 1,
    },
  ])

  // Computed
  const allGroups = computed(() => groups.value)
  const publicGroups = computed(() => groups.value.filter((g) => g.isPublic))

  // Group Methods
  const getGroupById = (groupId) => {
    return groups.value.find((g) => g.id === groupId)
  }

  const createGroup = (name, description, creatorId, category, coverImage = null, rules = '') => {
    const newGroup = {
      id: Date.now(),
      name,
      description,
      coverImage,
      creatorId,
      createdAt: new Date().toISOString(),
      memberIds: [creatorId], // Creator is automatically a member
      category,
      isPublic: true,
      rules,
      articleCount: 0,
    }
    groups.value.unshift(newGroup)

    activityStore.addActivity({
      userId: creatorId,
      type: 'group_created',
      description: `created group "${name}"`,
      relatedId: newGroup.id,
    })

    return newGroup
  }

  const updateGroup = (groupId, updates) => {
    const group = getGroupById(groupId)
    if (group) {
      Object.assign(group, updates)
      return true
    }
    return false
  }

  const deleteGroup = (groupId, userId) => {
    const group = getGroupById(groupId)
    if (group && group.creatorId === userId) {
      const index = groups.value.findIndex((g) => g.id === groupId)
      if (index !== -1) {
        groups.value.splice(index, 1)
        // Also delete all articles in this group
        articles.value = articles.value.filter((a) => a.groupId !== groupId)
        return true
      }
    }
    return false
  }

  const joinGroup = (groupId, userId) => {
    const group = getGroupById(groupId)
    if (group && !group.memberIds.includes(userId)) {
      group.memberIds.push(userId)

      activityStore.addActivity({
        userId,
        type: 'group_joined',
        description: `joined group "${group.name}"`,
        relatedId: groupId,
      })

      return true
    }
    return false
  }

  const leaveGroup = (groupId, userId) => {
    const group = getGroupById(groupId)
    if (group && group.creatorId !== userId) {
      // Creator cannot leave their own group
      const index = group.memberIds.indexOf(userId)
      if (index !== -1) {
        group.memberIds.splice(index, 1)
        return true
      }
    }
    return false
  }

  const removeMember = (groupId, creatorId, memberId) => {
    const group = getGroupById(groupId)
    if (group && group.creatorId === creatorId && memberId !== creatorId) {
      const index = group.memberIds.indexOf(memberId)
      if (index !== -1) {
        group.memberIds.splice(index, 1)
        return true
      }
    }
    return false
  }

  const isMember = (groupId, userId) => {
    const group = getGroupById(groupId)
    return group ? group.memberIds.includes(userId) : false
  }

  const isCreator = (groupId, userId) => {
    const group = getGroupById(groupId)
    return group ? group.creatorId === userId : false
  }

  // Article Methods
  const getArticleById = (articleId) => {
    return articles.value.find((a) => a.id === articleId)
  }

  const getArticlesByGroup = (groupId) => {
    return articles.value
      .filter((a) => a.groupId === groupId)
      .sort((a, b) => {
        // Pinned articles first
        if (a.isPinned && !b.isPinned) return -1
        if (!a.isPinned && b.isPinned) return 1
        // Then by date
        return new Date(b.createdAt) - new Date(a.createdAt)
      })
  }

  const createArticle = (groupId, title, content, authorId, images = []) => {
    const group = getGroupById(groupId)
    if (!group || !group.memberIds.includes(authorId)) {
      return null // Only members can create articles
    }

    const newArticle = {
      id: Date.now(),
      groupId,
      title,
      content,
      authorId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      images,
      reactions: {},
      commentCount: 0,
      isPinned: false,
    }
    articles.value.unshift(newArticle)
    group.articleCount++

    activityStore.addActivity({
      userId: authorId,
      type: 'article_created',
      description: `published article "${title}" in ${group.name}`,
      relatedId: newArticle.id,
    })

    return newArticle
  }

  const updateArticle = (articleId, userId, updates) => {
    const article = getArticleById(articleId)
    if (article && article.authorId === userId) {
      Object.assign(article, { ...updates, updatedAt: new Date().toISOString() })
      return true
    }
    return false
  }

  const deleteArticle = (articleId, userId) => {
    const article = getArticleById(articleId)
    if (article) {
      const group = getGroupById(article.groupId)
      // Author or group creator can delete
      if (article.authorId === userId || group?.creatorId === userId) {
        const index = articles.value.findIndex((a) => a.id === articleId)
        if (index !== -1) {
          articles.value.splice(index, 1)
          if (group) group.articleCount--
          // Delete associated comments
          comments.value = comments.value.filter((c) => c.articleId !== articleId)
          return true
        }
      }
    }
    return false
  }

  const togglePinArticle = (articleId, userId) => {
    const article = getArticleById(articleId)
    if (article) {
      const group = getGroupById(article.groupId)
      if (group?.creatorId === userId) {
        article.isPinned = !article.isPinned
        return true
      }
    }
    return false
  }

  // Comment Methods
  const getCommentsByArticle = (articleId) => {
    return comments.value.filter((c) => c.articleId === articleId)
  }

  const addComment = (articleId, content, authorId, parentCommentId = null) => {
    const article = getArticleById(articleId)
    if (!article) return null

    const newComment = {
      id: Date.now(),
      articleId,
      content,
      authorId,
      createdAt: new Date().toISOString(),
      reactions: {},
      parentCommentId,
    }
    comments.value.push(newComment)
    article.commentCount++
    return newComment
  }

  // Reaction Methods
  const addReaction = (targetId, targetType, emoji, userId) => {
    // targetType: 'article' or 'comment'
    const target =
      targetType === 'article'
        ? getArticleById(targetId)
        : comments.value.find((c) => c.id === targetId)

    if (target) {
      if (!target.reactions) target.reactions = {}
      if (!target.reactions[emoji]) target.reactions[emoji] = 0
      target.reactions[emoji]++
      return true
    }
    return false
  }

  const removeReaction = (targetId, targetType, emoji, userId) => {
    const target =
      targetType === 'article'
        ? getArticleById(targetId)
        : comments.value.find((c) => c.id === targetId)

    if (target && target.reactions && target.reactions[emoji] > 0) {
      target.reactions[emoji]--
      if (target.reactions[emoji] === 0) {
        delete target.reactions[emoji]
      }
      return true
    }
    return false
  }

  return {
    // State
    groups,
    articles,
    comments,

    // Computed
    allGroups,
    publicGroups,

    // Group Methods
    getGroupById,
    createGroup,
    updateGroup,
    deleteGroup,
    joinGroup,
    leaveGroup,
    removeMember,
    isMember,
    isCreator,

    // Article Methods
    getArticleById,
    getArticlesByGroup,
    createArticle,
    updateArticle,
    deleteArticle,
    togglePinArticle,

    // Comment Methods
    getCommentsByArticle,
    addComment,

    // Reaction Methods
    addReaction,
    removeReaction,
  }
})
