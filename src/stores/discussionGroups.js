import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useDiscussionGroupsStore = defineStore('discussionGroups', () => {
  // ── State ─────────────────────────────────────────────────────────────────
  const groups = ref([])           // list from GET /api/groups
  const groupsPagination = ref({ total: 0, page: 1, limit: 20 })
  const joinedGroupIds = ref(new Set()) // IDs from GET /api/groups/joined
  const joinedGroups = ref([])          // array of joined groups
  const ownedGroups = ref([])           // array of owned groups
  const joinedGroupsPagination = ref({ total: 0, page: 1, limit: 20 })
  const activeGroup = ref(null)    // from GET /api/groups/:id (includes Articles[])
  const activeGroupArticles = ref([]) // articles for the active group (dedicated ref)
  const activeArticle = ref(null)  // from GET /api/groups/articles/:id (includes Comments[])
  const membersMap = ref({})       // groupId → members[]
  const membersPagination = ref({}) // groupId → { total, page, limit }

  // ── Group operations ──────────────────────────────────────────────────────

  const fetchGroups = async (page = 1, limit = 20, search = '', category = '') => {
    try {
      let url = `/api/groups?page=${page}&limit=${limit}`
      if (search) url += `&search=${encodeURIComponent(search)}`
      if (category) url += `&category=${encodeURIComponent(category)}`
      const res = await apiFetch(url)
      
      // Handle both paginated and non-paginated responses
      if (res?.data) {
        if (Array.isArray(res.data)) {
          // Simple list format: { success: true, data: [] }
          groups.value = res.data
          groupsPagination.value = {
            total: res.total || res.data.length || 0,
            page: res.page || page,
            limit: res.limit || limit
          }
        } else if (res.data.data && Array.isArray(res.data.data)) {
          // Paginated format: { success: true, data: { total, data: [] } }
          groups.value = res.data.data
          groupsPagination.value = {
            total: res.data.total || 0,
            page: res.data.page || page,
            limit: res.data.limit || limit
          }
        } else {
          // Fallback
          groups.value = []
        }
      } else {
        groups.value = []
      }
    } catch (e) {
      console.error('[Groups] fetchGroups failed', e)
      groups.value = []
    }
  }

  const fetchJoinedGroups = async (page = 1, limit = 20) => {
    try {
      const res = await apiFetch(`/api/groups/joined?page=${page}&limit=${limit}`)
      let joinedData = []
      let pagination = { total: 0, page, limit }

      if (res?.data) {
        if (Array.isArray(res.data)) {
          joinedData = res.data
          pagination.total = res.total || res.data.length || 0
        } else if (res.data.data && Array.isArray(res.data.data)) {
          joinedData = res.data.data
          pagination = {
            total: res.data.total || 0,
            page: res.data.page || page,
            limit: res.data.limit || limit
          }
        }
      }

      console.log('[Groups] fetchJoinedGroups data:', joinedData)
      joinedGroups.value = joinedData
      joinedGroupIds.value = new Set(joinedData.map(g => parseInt(g.ID)))
      joinedGroupsPagination.value = pagination
    } catch (e) {
      console.error('[Groups] fetchJoinedGroups failed', e)
    }
  }

  const fetchOwnedGroups = async (page = 1, limit = 20) => {
    try {
      const res = await apiFetch(`/api/groups/owned?page=${page}&limit=${limit}`)
      let ownedData = []

      if (res?.data) {
        if (Array.isArray(res.data)) {
          ownedData = res.data
        } else if (res.data.data && Array.isArray(res.data.data)) {
          ownedData = res.data.data
        }
      }

      console.log('[Groups] fetchOwnedGroups data:', ownedData)
      ownedGroups.value = ownedData
    } catch (e) {
      console.error('[Groups] fetchOwnedGroups failed', e)
    }
  }

  const fetchGroupById = async (id) => {
    try {
      const res = await apiFetch(`/api/groups/${id}`)
      activeGroup.value = res?.data || null
      // NOTE: Backend returns 'Articles: null' in GET /api/groups/:id even when articles exist.
      // This is a backend bug — the query does not JOIN articles. Until fixed, activeGroupArticles
      // is only populated via the optimistic insert in createArticle (survives current session only).
      const embedded = res?.data?.Articles || res?.data?.articles || null
      if (Array.isArray(embedded)) activeGroupArticles.value = embedded
      return activeGroup.value
    } catch (e) {
      console.error('[Groups] fetchGroupById failed', e)
      return null
    }
  }

  const createGroup = async (formData) => {
    const res = await apiFetch('/api/groups', { method: 'POST', body: formData })
    await fetchGroups()
    return res?.data
  }

  const updateGroup = async (id, formData) => {
    const res = await apiFetch(`/api/groups/${id}`, { method: 'PUT', body: formData })
    await fetchGroupById(id)
    return res?.data
  }

  const deleteGroup = async (id) => {
    await apiFetch(`/api/groups/${id}`, { method: 'DELETE' })
    groups.value = groups.value.filter(g => g.ID !== id)
    if (activeGroup.value?.ID === id) activeGroup.value = null
  }

  const joinGroup = async (id) => {
    await apiFetch(`/api/groups/${id}/join`, { method: 'POST' })
    joinedGroupIds.value = new Set([...joinedGroupIds.value, id])
    await fetchGroupById(id)
  }

  const leaveGroup = async (id) => {
    await apiFetch(`/api/groups/${id}/leave`, { method: 'DELETE' })
    const next = new Set(joinedGroupIds.value)
    next.delete(id)
    joinedGroupIds.value = next
  }

  const fetchMembers = async (id, page = 1, limit = 20) => {
    try {
      const res = await apiFetch(`/api/groups/${id}/members?page=${page}&limit=${limit}`)
      
      let memberList = []
      let pagination = { total: 0, page, limit }

      if (res?.members && Array.isArray(res.members)) {
        // Some endpoints use 'members' field directly
        memberList = res.members
        pagination.total = res.total || res.members.length || 0
      } else if (res?.data) {
        if (Array.isArray(res.data)) {
          memberList = res.data
          pagination.total = res.total || res.data.length || 0
        } else if (res.data.members && Array.isArray(res.data.members)) {
          memberList = res.data.members
          pagination = {
            total: res.data.total || 0,
            page: res.data.page || page,
            limit: res.data.limit || limit
          }
        } else if (res.data.data && Array.isArray(res.data.data)) {
          memberList = res.data.data
          pagination = {
            total: res.data.total || 0,
            page: res.data.page || page,
            limit: res.data.limit || limit
          }
        }
      }

      membersMap.value[id] = memberList
      membersPagination.value[id] = pagination
      return memberList
    } catch (e) {
      console.error('[Groups] fetchMembers failed', e)
      membersMap.value[id] = []
      return []
    }
  }

  const kickMember = async (groupId, userId) => {
    await apiFetch(`/api/groups/${groupId}/members/${userId}`, { method: 'DELETE' })
    await fetchMembers(groupId)
  }

  // ── Article operations ────────────────────────────────────────────────────

  const fetchArticle = async (id) => {
    try {
      const res = await apiFetch(`/api/groups/articles/${id}`)
      console.log('[Groups] fetchArticle data:', res?.data)
      activeArticle.value = res?.data || null
      return activeArticle.value
    } catch (e) {
      console.error('[Groups] fetchArticle failed', e)
      return null
    }
  }

  const createArticle = async (groupId, formData) => {
    const res = await apiFetch(`/api/groups/${groupId}/articles`, { method: 'POST', body: formData })
    const newArticle = res?.data
    if (newArticle) {
      // Optimistically add to list immediately so UI updates without waiting for refetch
      activeGroupArticles.value = [newArticle, ...activeGroupArticles.value]
    }
    // Refetch in background to sync any server-side changes
    fetchGroupById(groupId)
    return newArticle
  }

  const updateArticle = async (id, formData) => {
    const res = await apiFetch(`/api/groups/articles/${id}`, { method: 'PUT', body: formData })
    await fetchArticle(id)
    return res?.data
  }

  const deleteArticle = async (id) => {
    await apiFetch(`/api/groups/articles/${id}`, { method: 'DELETE' })
    activeArticle.value = null
  }

  // ── Comment operations ────────────────────────────────────────────────────

  const addComment = async (articleId, content, parentId = null) => {
    const body = { content, Content: content }
    if (parentId) {
      body.parent_id = parentId
      body.ParentID = parseInt(parentId)
      body.parent_comment_id = parseInt(parentId)
    }
    await apiFetch(`/api/groups/articles/${articleId}/comments`, {
      method: 'POST',
      body: JSON.stringify(body),
    })
    await fetchArticle(articleId)
  }

  const updateComment = async (commentId, content, articleId) => {
    await apiFetch(`/api/groups/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content, Content: content }),
    })
    if (articleId) await fetchArticle(articleId)
  }

  const deleteComment = async (commentId, articleId) => {
    await apiFetch(`/api/groups/comments/${commentId}`, { method: 'DELETE' })
    if (articleId) await fetchArticle(articleId)
  }

  // ── Reaction operations ───────────────────────────────────────────────────

  const reactionEmojiMap = {
    'like': '👍',
    'love': '❤️',
    'haha': '😂',
    'wow': '😮',
    'sad': '😢',
    'angry': '😡'
  }

  const getReactionType = (emoji) => {
    return Object.keys(reactionEmojiMap).find(k => reactionEmojiMap[k] === emoji) || 'like'
  }

  const reactToArticle = async (articleId, emoji) => {
    const type = getReactionType(emoji)
    await apiFetch(`/api/groups/articles/${articleId}/react`, {
      method: 'POST',
      body: JSON.stringify({ type, Type: type, emoji, Emoji: emoji }),
    })
    await fetchArticle(articleId)
  }

  const reactToComment = async (commentId, emoji, articleId) => {
    const type = getReactionType(emoji)
    await apiFetch(`/api/groups/comments/${commentId}/react`, {
      method: 'POST',
      body: JSON.stringify({ type, Type: type, emoji, Emoji: emoji }),
    })
    if (articleId) await fetchArticle(articleId)
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  const isMember = (groupId) => joinedGroupIds.value.has(parseInt(groupId))
  const isOwner = (group, userId) => group?.OwnerID === userId

  return {
    groups,
    joinedGroupIds,
    joinedGroups,
    ownedGroups,
    activeGroup,
    activeGroupArticles,
    activeArticle,
    membersMap,
    groupsPagination,
    joinedGroupsPagination,
    membersPagination,
    // groups
    fetchGroups,
    fetchJoinedGroups,
    fetchOwnedGroups,
    fetchGroupById,
    createGroup,
    updateGroup,
    deleteGroup,
    joinGroup,
    leaveGroup,
    fetchMembers,
    kickMember,
    // articles
    fetchArticle,
    createArticle,
    updateArticle,
    deleteArticle,
    // comments
    addComment,
    updateComment,
    deleteComment,
    // reactions
    reactToArticle,
    reactToComment,
    // helpers
    isMember,
    isOwner,
  }
})
