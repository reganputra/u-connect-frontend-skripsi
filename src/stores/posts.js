import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'

export const usePostsStore = defineStore('posts', () => {
  const posts = ref([])

  // Internal mapper to convert API PascalCase format to frontend camelCase
  const mapComment = (c) => {
    if (!c) return null
    const authStore = useAuthStore()
    const authorId = c.UserID || c.user_id || c.User?.ID || c.User?.id || c.author_id

    let authorData = null
    if (c.User || c.user) {
      const u = c.User || c.user
      const pic =
        u.PictureURL ||
        u.picture_url ||
        u.ProfilePicture ||
        u.profile_picture ||
        u.picture ||
        u.photo ||
        null
      authorData = {
        id: u.ID || u.id,
        name: u.Name || u.name,
        role: u.Role || u.role,
        picture: pic,
        photo: pic,
      }
    } else if (authorId === authStore.user?.id) {
      const pic = authStore.user.picture || authStore.user.photo || null
      authorData = {
        id: authStore.user.id,
        name: authStore.user.name,
        role: authStore.user.role,
        picture: pic,
        photo: pic,
      }
    }

    return {
      id: c.ID || c.id,
      postId: c.PostID || c.post_id,
      authorId: authorId,
      author: authorData,
      content: c.Content || c.content || '',
      parentCommentId: c.ParentCommentID || c.parent_comment_id || null,
      reactions: (c.Reactions || c.reactions || []).map((r) => ({
        userId: r.UserID || r.user_id,
        emoji: r.Type || r.type,
      })),
      upvotes: (c.Votes || c.votes || [])
        .filter((v) => (v.Value || v.value) === 1)
        .map((v) => v.UserID || v.user_id),
      downvotes: (c.Votes || c.votes || [])
        .filter((v) => (v.Value || v.value) === -1)
        .map((v) => v.UserID || v.user_id),
      replies: (c.Replies || c.replies || []).map(mapComment),
      createdAt: c.CreatedAt || c.created_at || new Date().toISOString(),
    }
  }

  const mapPost = (p) => {
    if (!p) return null
    const authStore = useAuthStore()

    // Fallbacks since endpoint casing can vary
    const authorId = p.UserID || p.user_id || p.User?.ID || p.User?.id || p.author_id

    // Setup author object
    let authorData = null
    if (p.User || p.user) {
      const u = p.User || p.user
      authorData = {
        id: u.ID || u.id,
        name: u.Name || u.name,
        role: u.Role || u.role,
        profileImage:
          u.PictureURL || u.picture_url || u.ProfilePicture || u.profile_picture || null,
      }
    } else if (authorId === authStore.user?.id) {
      authorData = {
        id: authStore.user.id,
        name: authStore.user.name,
        role: authStore.user.role,
        profileImage: authStore.user.profileImage || authStore.user.photo || null,
      }
    }

    return {
      id: p.ID || p.id,
      authorId: authorId,
      author: authorData,
      title: p.Title || p.title || 'Post',
      content: p.Content || p.content || '',
      category: p.Category || p.category || null,
      // image_urls is the canonical multi-image field; fall back to image_url for legacy
      images: (() => {
        if (Array.isArray(p.image_urls) && p.image_urls.length > 0) return p.image_urls
        if (Array.isArray(p.ImageURLs) && p.ImageURLs.length > 0) return p.ImageURLs
        const single = p.ImageURL || p.image_url
        return single ? [single] : []
      })(),
      viewCount: p.ViewCount || p.view_count || 0,
      commentCount:
        p.CommentCount ??
        p.comment_count ??
        (p.Comments || p.comments ? (p.Comments || p.comments).length : 0),
      reactionCount:
        p.ReactionCount ??
        p.reaction_count ??
        (p.Reactions || p.reactions ? (p.Reactions || p.reactions).length : 0),
      voteCount:
        p.vote_score !== undefined
          ? p.vote_score
          : p.VoteScore !== undefined
            ? p.VoteScore
            : p.VoteCount !== undefined
              ? p.VoteCount
              : p.vote_count !== undefined
                ? p.vote_count
                : p.Votes || p.votes
                  ? (p.Votes || p.votes).reduce((acc, v) => acc + (v.Value || v.value || 0), 0)
                  : 0,
      commentPagination: p.comment_pagination || p.CommentPagination || null,
      reactions: (p.Reactions || p.reactions || []).map((r) => ({
        id: r.ID || r.id,
        userId: r.UserID || r.user_id,
        emoji: r.Type || r.type,
      })),
      upvotes: (p.Votes || p.votes || [])
        .filter((v) => (v.Value || v.value) === 1)
        .map((v) => v.UserID || v.user_id),
      downvotes: (p.Votes || p.votes || [])
        .filter((v) => (v.Value || v.value) === -1)
        .map((v) => v.UserID || v.user_id),
      createdAt: p.CreatedAt || p.created_at || new Date().toISOString(),
      updatedAt: p.UpdatedAt || p.updated_at,
      comments: (p.Comments || p.comments || []).map(mapComment),
    }
  }

  const allPosts = computed(() => posts.value)

  const fetchFeed = async (page = 1, limit = 20) => {
    try {
      const res = await apiFetch(`/api/feed?page=${page}&limit=${limit}`)
      const rawData =
        res?.data?.posts || res?.data?.data || (Array.isArray(res?.data) ? res.data : null)

      // Ensure we have an array to work with
      const postsArray = Array.isArray(rawData) ? rawData : []

      if (page === 1) {
        posts.value = postsArray.map(mapPost)
      } else {
        const mapped = postsArray.map(mapPost)
        // Simple deduplication by ID
        mapped.forEach((newPost) => {
          const exists = posts.value.some((p) => p.id === newPost.id)
          if (!exists) posts.value.push(newPost)
        })
      }

      // Return the response data with pagination info
      return {
        posts: postsArray,
        pagination: res?.data?.pagination || null,
        total: res?.data?.total || postsArray.length,
        currentPage: page,
        hasMore: postsArray.length === limit,
      }
    } catch (e) {
      console.error('Gagal mengambil feed:', e)
      // Reset or keep existing on failure? usually better to keep existing if it's a pagination error
      return null
    }
  }

  const getPostById = async (id, { commentPage = 1, commentLimit = 20, appendComments = false } = {}) => {
    try {
      const params = new URLSearchParams({
        comment_page: String(commentPage),
        comment_limit: String(commentLimit),
      })
      const res = await apiFetch(`/api/feed/${id}?${params.toString()}`)
      const mapped = mapPost(res?.data)
      if (mapped) {
        const idx = posts.value.findIndex((p) => p.id === id)
        if (idx !== -1) {
          if (appendComments && posts.value[idx].comments?.length) {
            const existingIds = new Set(posts.value[idx].comments.map((c) => c.id))
            const nextComments = mapped.comments.filter((c) => !existingIds.has(c.id))
            mapped.comments = [...posts.value[idx].comments, ...nextComments]
          }
          posts.value[idx] = mapped
        } else {
          posts.value.push(mapped)
        }
      }
      return mapped
    } catch (e) {
      console.error('Gagal mengambil detail postingan:', e)
      return null
    }
  }

  const createPost = async (content, selectedFiles, category = null) => {
    try {
      const fd = new FormData()
      fd.append('content', content)
      fd.append('title', content.substring(0, 30))
      if (category) fd.append('category', category)
      // Support both single file (legacy) and array of files
      if (Array.isArray(selectedFiles)) {
        selectedFiles.forEach((f) => fd.append('images', f))
      } else if (selectedFiles) {
        fd.append('images', selectedFiles)
      }

      const res = await apiFetch('/api/feed', { method: 'POST', body: fd })
      const newPost = mapPost(res?.data)
      if (newPost) posts.value.unshift(newPost)
      return newPost
    } catch (e) {
      console.error('Gagal membuat postingan:', e)
      return null
    }
  }

  const updatePost = async (id, content, selectedFiles, category = null) => {
    try {
      const fd = new FormData()
      fd.append('content', content)
      fd.append('title', content.substring(0, 30))
      if (category) fd.append('category', category)
      if (Array.isArray(selectedFiles)) {
        selectedFiles.forEach((f) => fd.append('images', f))
      } else if (selectedFiles) {
        fd.append('images', selectedFiles)
      }

      const res = await apiFetch(`/api/feed/${id}`, { method: 'PUT', body: fd })
      const updatedPost = mapPost(res?.data)
      if (updatedPost) {
        const idx = posts.value.findIndex((p) => p.id === id)
        if (idx !== -1) posts.value[idx] = updatedPost
      }
      return updatedPost
    } catch (e) {
      console.error('Gagal memperbarui postingan:', e)
      return null
    }
  }

  const deletePost = async (id) => {
    try {
      await apiFetch(`/api/feed/${id}`, { method: 'DELETE' })
      posts.value = posts.value.filter((p) => p.id !== id)
      return true
    } catch (e) {
      console.error('Gagal menghapus postingan:', e)
      return false
    }
  }

  const reactionEmojiMap = {
    like: '👍',
    love: '❤️',
    haha: '😂',
    wow: '😮',
    sad: '😢',
    angry: '😡',
  }

  const getReactionEmoji = (type) => reactionEmojiMap[type] || '👍'

  const addReaction = async (id, emoji) => {
    try {
      let reactType = 'like'
      // Try to find the string from the emoji
      const foundType = Object.keys(reactionEmojiMap).find((k) => reactionEmojiMap[k] === emoji)

      if (foundType) {
        reactType = foundType
      } else if (Object.keys(reactionEmojiMap).includes(emoji)) {
        reactType = emoji
      }

      await apiFetch(`/api/feed/${id}/react`, {
        method: 'POST',
        body: JSON.stringify({ type: reactType }),
      })
      // Refresh the post locally to ensure reactivity sync in PostCard list
      const updatedPostData = await apiFetch(`/api/feed/${id}`)
      const mapped = mapPost(updatedPostData?.data)
      if (mapped) {
        const idx = posts.value.findIndex((p) => p.id === id)
        if (idx !== -1) posts.value[idx] = mapped
      }
      return mapped
      // Optimistically push if it's already fetched
      return true
    } catch (e) {
      console.error('Gagal menambahkan reaksi:', e)
      return false
    }
  }

  const removeReaction = async (id) => {
    // Relying on backend logic toggling or resending same to remove.
    return await addReaction(id, '')
  }

  const upvotePost = async (id) => {
    try {
      await apiFetch(`/api/feed/${id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ value: 1 }),
      })
      // Refresh the post locally to ensure reactivity sync in PostCard list
      const updatedPostData = await apiFetch(`/api/feed/${id}`)
      const mapped = mapPost(updatedPostData?.data)
      if (mapped) {
        const idx = posts.value.findIndex((p) => p.id === id)
        if (idx !== -1) posts.value[idx] = mapped
      }
      return mapped
    } catch (e) {
      return false
    }
  }

  const downvotePost = async (id) => {
    try {
      await apiFetch(`/api/feed/${id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ value: -1 }),
      })
      // Refresh the post locally to ensure reactivity sync in PostCard list
      const updatedPostData = await apiFetch(`/api/feed/${id}`)
      const mapped = mapPost(updatedPostData?.data)
      if (mapped) {
        const idx = posts.value.findIndex((p) => p.id === id)
        if (idx !== -1) posts.value[idx] = mapped
      }
      return mapped
    } catch (e) {
      return false
    }
  }

  const addComment = async (postId, content, parentCommentId = null) => {
    try {
      await apiFetch(`/api/feed/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content, parent_comment_id: parentCommentId }),
      })
      // Refresh the post locally to ensure reactivity sync in PostCard list
      const updatedPostData = await apiFetch(`/api/feed/${postId}`)
      const mapped = mapPost(updatedPostData?.data)
      if (mapped) {
        const idx = posts.value.findIndex((p) => p.id === postId)
        if (idx !== -1) posts.value[idx] = mapped
      }
      return mapped
    } catch (e) {
      console.error('Gagal membuat komentar:', e)
      return false
    }
  }

  // Utilities for sync UI state helpers that were heavily relied upon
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

  return {
    posts,
    allPosts,
    fetchFeed,
    getPostById,
    createPost,
    updatePost,
    deletePost,
    addReaction,
    removeReaction,
    upvotePost,
    downvotePost,
    addComment,
    getUserReaction,
    hasUserUpvoted,
    hasUserDownvoted,
    reactionEmojiMap,
    getReactionEmoji,
  }
})
