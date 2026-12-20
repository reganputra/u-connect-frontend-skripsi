import {
  PhBell,
  PhBriefcase,
  PhCalendarBlank,
  PhChatCircle,
  PhChatTeardropText,
  PhMegaphone,
  PhUserPlus,
  PhUsers,
  PhWarning,
} from '@phosphor-icons/vue'

const MODERATION_TYPES = new Set([
  'report_rejected',
  'report_resolved_deleted',
  'content_deleted_by_admin',
])

export function isModerationNotification(notification) {
  if (!notification) return false
  return (
    MODERATION_TYPES.has(notification.NotificationType) ||
    notification.ReferenceType === 'report'
  )
}

export function getNotificationIcon(notification) {
  if (!notification) return PhBell
  const refType = notification.ReferenceType
  const action = notification.NotificationType

  if (isModerationNotification(notification)) return PhWarning
  if (action === 'announcement' || refType === 'announcement') return PhMegaphone
  if (refType === 'follow' || action === 'new_follower') return PhUserPlus
  if (refType === 'message') return PhChatTeardropText
  if (['post', 'forum', 'comment', 'group', 'group_article', 'group_comment'].includes(refType)) {
    return PhChatCircle
  }
  if (['job', 'job_application'].includes(refType)) return PhBriefcase
  if (refType === 'event') return PhCalendarBlank
  if (refType === 'mentor_request' || refType === 'mentoring') return PhUsers
  return PhBell
}

export function getNotificationIconClass(notification) {
  if (isModerationNotification(notification)) {
    return 'bg-red-50 text-red-600'
  }
  if (!notification?.IsRead) {
    return 'bg-blue-50 text-blue-600'
  }
  return 'bg-slate-100 text-slate-500'
}

export function openNotificationTarget(router, notification) {
  const url = notification?.RedirectURL
  if (!url) return
  if (url.startsWith('http://') || url.startsWith('https://')) {
    window.open(url, '_blank', 'noopener,noreferrer')
  } else {
    router.push(url)
  }
}
