import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import {
  extractArray,
  extractField,
  normalizeGroup,
  normalizeArticle,
  normalizeMember,
} from '@/utils/normalizers'

export const useDiscussionGroupsStore = defineStore('discussionGroups', () => {
  // ── State ─────────────────────────────────────────────────────────────────
  const groups = ref([]) // list from GET /api/groups
  const groupsPagination = ref({ total: 0, page: 1, limit: 20 })
  const joinedGroupIds = ref(new Set()) // IDs from GET /api/groups/joined
  const joinedGroups = ref([]) // array of joined groups
  const ownedGroups = ref([]) // array of owned groups
  const joinedGroupsPagination = ref({ total: 0, page: 1, limit: 20 })
  const activeGroup = ref(null) // from GET /api/groups/:id (includes Articles[])
  const activeGroupArticles = ref([]) // articles for the active group (dedicated ref)
  const activeArticle = ref(null) // from GET /api/groups/articles/:id (includes Comments[])
  const membersMap = ref({}) // groupId → members[]
  const membersPagination = ref({}) // groupId → { total, page, limit }

  // ── Group operations ──────────────────────────────────────────────────────

  const extractPagination = (res, defaultPage, defaultLimit) => ({
    total: extractField(res, ['total', 'Total'], 0),
    page: extractField(res, ['page', 'Page', 'current_page'], defaultPage),
    limit: extractField(res, ['limit', 'Limit', 'per_page', 'page_size'], defaultLimit),
  })

  const fetchGroups = async (page = 1, limit = 20, search = '', category = '') => {
    try {
      let url = `/api/groups?page=${page}&limit=${limit}`
      if (search) url += `&search=${encodeURIComponent(search)}`
      if (category) url += `&category=${encodeURIComponent(category)}`
      const res = await apiFetch(url)

      const groupList = extractArray(res?.data, 'data', 'Data', 'groups', 'Groups')
      groups.value = groupList.map(normalizeGroup)
      groupsPagination.value = extractPagination(res?.data || res, page, limit)
    } catch (e) {
      console.error('[Groups] fetchGroups failed', e)
      groups.value = []
    }
  }

  const fetchJoinedGroups = async (page = 1, limit = 20) => {
    try {
      const res = await apiFetch(`/api/groups/joined?page=${page}&limit=${limit}`)
      const joinedData = extractArray(res?.data, 'data', 'Data').map(normalizeGroup)

      console.log('[Groups] fetchJoinedGroups data:', joinedData)
      joinedGroups.value = joinedData
      joinedGroupIds.value = new Set(joinedData.map((g) => g.id))
      joinedGroupsPagination.value = extractPagination(res?.data || res, page, limit)
    } catch (e) {
      console.error('[Groups] fetchJoinedGroups failed', e)
    }
  }

  const fetchOwnedGroups = async (page = 1, limit = 20) => {
    try {
      const res = await apiFetch(`/api/groups/owned?page=${page}&limit=${limit}`)
      const ownedData = extractArray(res?.data, 'data', 'Data').map(normalizeGroup)

      console.log('[Groups] fetchOwnedGroups data:', ownedData)
      ownedGroups.value = ownedData
      // Add owned groups to joinedGroupIds (owners are members of their own groups)
      const ownedIds = ownedData.map((g) => g.id)
      console.log('[Groups] fetchOwnedGroups ownedIds:', ownedIds)
      joinedGroupIds.value = new Set([...joinedGroupIds.value, ...ownedIds])
      console.log('[Groups] fetchOwnedGroups joinedGroupIds:', [...joinedGroupIds.value])
    } catch (e) {
      console.error('[Groups] fetchOwnedGroups failed', e)
    }
  }

  const fetchGroupById = async (id) => {
    try {
      const res = await apiFetch(`/api/groups/${id}`)
      activeGroup.value = res?.data ? normalizeGroup(res.data) : null
      // NOTE: Backend returns 'Articles: null' in GET /api/groups/:id even when articles exist.
      // This is a backend bug — the query does not JOIN articles. Until fixed, activeGroupArticles
      // is only populated via the optimistic insert in createArticle (survives current session only).
      const embedded = extractArray(res?.data, 'Articles', 'articles')
      if (embedded.length > 0) activeGroupArticles.value = embedded.map(normalizeArticle)
      // Also extract embedded Members array if present
      const embeddedMembers = extractArray(res?.data, 'Members', 'members')
      console.log(
        '[Groups] fetchGroupById embeddedMembers:',
        embeddedMembers.length,
        embeddedMembers,
      )
      if (embeddedMembers.length > 0) {
        const normalizedMembers = embeddedMembers.map(normalizeMember)
        console.log('[Groups] fetchGroupById normalizedMembers:', normalizedMembers)
        membersMap.value = { ...membersMap.value, [id]: normalizedMembers }
      }
      console.log('[Groups] fetchGroupById activeGroup:', activeGroup.value)
      console.log('[Groups] fetchGroupById ownerId:', activeGroup.value?.ownerId)
      return activeGroup.value
    } catch (e) {
      console.error('[Groups] fetchGroupById failed', e)
      return null
    }
  }

  const createGroup = async (formData) => {
    const res = await apiFetch('/api/groups', { method: 'POST', body: formData })
    await fetchGroups()
    return res?.data ? normalizeGroup(res.data) : null
  }

  const updateGroup = async (id, formData) => {
    const res = await apiFetch(`/api/groups/${id}`, { method: 'PUT', body: formData })
    await fetchGroupById(id)
    return res?.data
  }

  const deleteGroup = async (id) => {
    await apiFetch(`/api/groups/${id}`, { method: 'DELETE' })
    groups.value = groups.value.filter((g) => g.id !== id)
    if (activeGroup.value?.id === id) activeGroup.value = null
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
      console.log('[Groups] fetchMembers raw response:', res)

      const memberList = extractArray(res, 'data.members', 'members', 'Data', 'data').map(
        normalizeMember,
      )
      console.log('[Groups] fetchMembers memberList:', memberList.length, memberList)

      membersMap.value = { ...membersMap.value, [id]: memberList }
      membersPagination.value = {
        ...membersPagination.value,
        [id]: extractPagination(res?.data || res, page, limit),
      }
      return memberList
    } catch (e) {
      console.error('[Groups] fetchMembers failed', e)
      membersMap.value = { ...membersMap.value, [id]: [] }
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
      activeArticle.value = res?.data ? normalizeArticle(res.data) : null
      return activeArticle.value
    } catch (e) {
      console.error('[Groups] fetchArticle failed', e)
      return null
    }
  }

  const refreshArticleCommentCounts = async (groupId) => {
    try {
      // Fetch each article individually to get accurate comment counts
      const updatedArticles = await Promise.all(
        activeGroupArticles.value.map(async (article) => {
          const res = await apiFetch(`/api/groups/articles/${article.id}`)
          if (res?.data) {
            const updatedArticle = normalizeArticle(res.data)
            return updatedArticle
          }
          return article
        }),
      )
      activeGroupArticles.value = updatedArticles
      return updatedArticles
    } catch (e) {
      console.error('[Groups] refreshArticleCommentCounts failed:', e)
      return activeGroupArticles.value
    }
  }

  const createArticle = async (groupId, formData) => {
    const res = await apiFetch(`/api/groups/${groupId}/articles`, {
      method: 'POST',
      body: formData,
    })
    const newArticle = res?.data
    if (newArticle) {
      // Optimistically add to list immediately so UI updates without waiting for refetch
      const normalizedArticle = normalizeArticle(newArticle)
      activeGroupArticles.value = [normalizedArticle, ...activeGroupArticles.value]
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
    like: '👍',
    love: '❤️',
    haha: '😂',
    wow: '😮',
    sad: '😢',
    angry: '😡',
  }

  const getReactionType = (emoji) => {
    return Object.keys(reactionEmojiMap).find((k) => reactionEmojiMap[k] === emoji) || 'like'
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
    refreshArticleCommentCounts,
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
