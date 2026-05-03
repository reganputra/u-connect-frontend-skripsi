/**
 * Normalization Utilities
 * 
 * Centralized field extraction and data normalization functions
 * to eliminate duplication across stores.
 */

/**
 * Extract a field value from an object, trying multiple possible field names
 * @param {Object} obj - Source object
 * @param {string[]} fieldNames - Array of possible field names to try
 * @param {*} defaultValue - Default value if none found
 * @returns {*} Extracted value or default
 */
export function extractField(obj, fieldNames, defaultValue = null) {
  if (!obj || typeof obj !== 'object') return defaultValue
  
  for (const field of fieldNames) {
    // Handle nested paths like 'User.picture_url'
    if (field.includes('.')) {
      const parts = field.split('.')
      let value = obj
      for (const part of parts) {
        value = value?.[part]
        if (value === undefined || value === null) break
      }
      if (value !== undefined && value !== null) return value
    } else {
      if (obj[field] !== undefined && obj[field] !== null) {
        return obj[field]
      }
    }
  }
  
  return defaultValue
}

/**
 * Extract an ID from an object with multiple fallback field names
 */
export function extractId(obj, ...additionalFields) {
  const defaultFields = ['id', 'ID', 'userId', 'UserID', 'user_id', 'event_id', 'group_id']
  return extractField(obj, [...defaultFields, ...additionalFields], null)
}

/**
 * Extract a name from an object with multiple fallback field names
 */
export function extractName(obj, ...additionalFields) {
  const defaultFields = ['name', 'Name', 'user_name', 'UserName', 'title', 'Title']
  return extractField(obj, [...defaultFields, ...additionalFields], 'Unknown')
}

/**
 * Extract a date field from an object
 */
export function extractDate(obj, ...additionalFields) {
  const defaultFields = [
    'start_time', 'StartTime', 'startTime',
    'created_at', 'CreatedAt', 'createdAt',
    'updated_at', 'UpdatedAt', 'updatedAt',
    'date', 'Date'
  ]
  return extractField(obj, [...defaultFields, ...additionalFields], null)
}

/**
 * Extract a picture/photo URL from an object (handles nested User objects)
 */
export function extractPicture(obj, ...additionalFields) {
  const defaultFields = [
    'User.picture_url',
    'User.PictureURL',
    'User.ProfilePicture',
    'picture_url',
    'PictureURL',
    'ProfilePicture',
    'ProfilePictureUrl',
    'profilePicture',
    'photo_url',
    'PhotoURL',
    'imageUrl',
    'avatar',
    'Avatar'
  ]
  return extractField(obj, [...defaultFields, ...additionalFields], null)
}

/**
 * Extract count/metrics with fallback calculations
 */
export function extractCount(obj, fieldNames, fallbackFields = []) {
  // Try direct count fields
  for (const field of fieldNames) {
    const value = extractField(obj, [field], null)
    if (value !== null && !isNaN(Number(value))) {
      return Number(value)
    }
  }
  
  // Try fallback calculations (e.g., array lengths)
  for (const fallback of fallbackFields) {
    if (typeof fallback === 'function') {
      const result = fallback(obj)
      if (result !== null && !isNaN(Number(result))) {
        return Number(result)
      }
    }
  }
  
  return 0
}

/**
 * Extract array from response with multiple possible container paths
 */
export function extractArray(source, ...possiblePaths) {
  // If it's already an array, return it
  if (Array.isArray(source)) return source
  
  // If no paths specified, try common patterns
  const paths = possiblePaths.length > 0 
    ? possiblePaths 
    : ['data', 'Data', 'items', 'Items', 'list', 'List', 'results', 'Results']
  
  // Try direct properties
  for (const path of paths) {
    if (path.includes('.')) {
      const parts = path.split('.')
      let value = source
      for (const part of parts) {
        value = value?.[part]
        if (value === undefined) break
      }
      if (Array.isArray(value)) return value
    } else {
      const value = source?.[path]
      if (Array.isArray(value)) return value
    }
  }
  
  return []
}

// ============================================================================
// Domain-Specific Normalizers
// ============================================================================

/**
 * Normalize user data
 */
export function normalizeUser(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'UserID'),
    name: extractName(item),
    email: extractField(item, ['email', 'Email', 'user_email', 'UserEmail'], ''),
    role: extractField(item, ['role', 'Role', 'user_role', 'UserRole'], 'student'),
    picture: extractPicture(item),
    isActive: extractField(item, ['is_active', 'IsActive', 'isActive', 'active', 'Active'], true),
    raw: item
  }
}

/**
 * Normalize event data
 */
export function normalizeEvent(item) {
  if (!item) return null
  
  const normalized = {
    id: extractId(item, 'event_id', 'EventID'),
    title: extractField(item, ['title', 'Title'], ''),
    description: extractField(item, ['description', 'Description'], ''),
    location: extractField(item, ['location', 'Location'], ''),
    organizer: extractField(item, ['organizer', 'Organizer'], ''),
    capacity: extractField(item, ['capacity', 'Capacity'], 0),
    startTime: extractDate(item),
    endTime: extractField(item, ['end_time', 'EndTime', 'endTime'], null),
    status: extractField(item, ['status', 'Status'], null),
    photoUrl: extractField(item, [
      'photo_url', 'PhotoURL', 'photoUrl',
      'image_url', 'ImageURL', 'imageUrl'
    ], ''),
    ownerId: extractId(item, 'owner_id', 'OwnerID', 'UserID'),
    createdAt: extractField(item, ['created_at', 'CreatedAt', 'createdAt'], null),
    raw: item
  }
  
  // Calculate participants count with many fallback fields
  normalized.participantsCount = extractCount(
    item,
    [
      'attendant_count', 'AttendantCount',
      'participant_count', 'ParticipantCount',
      'registered_count', 'RegisteredCount', 'registeredCount',
      'attendees_count', 'AttendeesCount',
      'attendee_count', 'AttendeeCount',
      'attending_count', 'AttendingCount',
      'attending', 'Attending',
      'seat_left', 'SeatLeft', 'seatLeft'
    ],
    [
      (obj) => obj.participants?.length,
      (obj) => obj.Participants?.length,
      (obj) => normalized.capacity - (normalized.seatLeft || 0)
    ]
  )
  
  return normalized
}

/**
 * Normalize agenda item
 */
export function normalizeAgenda(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'agenda_id', 'AgendaID'),
    description: extractField(item, ['description', 'Description'], ''),
    agendaTime: extractField(item, ['agenda_time', 'AgendaTime', 'agendaTime'], null),
    raw: item
  }
}

/**
 * Normalize event participant
 */
export function normalizeParticipant(item) {
  if (!item) return null
  
  return {
    userId: extractId(item, 'user_id', 'UserID', 'registration_id', 'RegistrationID'),
    name: extractName(item),
    profileImage: extractPicture(item),
    raw: item
  }
}

/**
 * Normalize group data
 */
export function normalizeGroup(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'group_id', 'GroupID'),
    title: extractField(item, ['Title', 'title', 'name', 'Name'], 'Untitled Group'),
    description: extractField(item, ['Description', 'description'], ''),
    category: extractField(item, ['Category', 'category'], 'General'),
    bannerUrl: extractField(item, [
      'BannerURL', 'banner_url', 'bannerUrl',
      'cover_url', 'CoverURL', 'coverUrl'
    ], null),
    ownerId: extractId(item, 'OwnerID', 'owner_id', 'OwnerId'),
    memberCount: extractCount(
      item,
      ['member_count', 'MemberCount', 'members_count', 'MembersCount', 'totalMembers'],
      [(obj) => obj.Members?.length, (obj) => obj.members?.length]
    ),
    articleCount: extractCount(
      item,
      ['article_count', 'ArticleCount', 'articles_count', 'ArticlesCount'],
      [(obj) => obj.Articles?.length, (obj) => obj.articles?.length]
    ),
    createdAt: extractDate(item),
    raw: item
  }
}

/**
 * Normalize group article
 */
export function normalizeArticle(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'article_id', 'ArticleID'),
    title: extractField(item, ['Title', 'title'], ''),
    content: extractField(item, ['Content', 'content'], ''),
    authorId: extractId(item, 'UserID', 'user_id', 'AuthorID', 'author_id'),
    author: normalizeUser(item.User || item.author || item.Author),
    groupId: extractId(item, 'GroupID', 'group_id'),
    commentCount: extractCount(
      item,
      ['comment_count', 'CommentCount', 'comments_count', 'CommentsCount'],
      [(obj) => obj.Comments?.length, (obj) => obj.comments?.length]
    ),
    mediaUrls: extractArray(item, 'media_urls', 'MediaURLs', 'mediaUrls', 'images', 'Images'),
    createdAt: extractDate(item),
    updatedAt: extractField(item, ['updated_at', 'UpdatedAt', 'updatedAt'], null),
    raw: item
  }
}

/**
 * Normalize job data
 */
export function normalizeJob(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'job_id', 'JobID'),
    title: extractField(item, ['Title', 'title'], ''),
    description: extractField(item, ['Description', 'description'], ''),
    companyName: extractField(item, [
      'CompanyName', 'company_name', 'companyName',
      'company', 'Company'
    ], ''),
    location: extractField(item, ['Location', 'location'], 'Remote'),
    jobType: extractField(item, [
      'JobType', 'job_type', 'jobType',
      'type', 'Type', 'employment_type', 'EmploymentType'
    ], 'full-time'),
    salary: extractField(item, ['Salary', 'salary', 'SalaryRange', 'salary_range'], null),
    status: extractField(item, ['Status', 'status'], 'active'),
    ownerId: extractId(item, 'OwnerID', 'owner_id', 'UserID', 'PosterID'),
    createdAt: extractDate(item),
    expiresAt: extractField(item, ['expires_at', 'ExpiresAt', 'expiresAt', 'deadline', 'Deadline'], null),
    raw: item
  }
}

/**
 * Normalize job application
 */
export function normalizeApplication(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'application_id', 'ApplicationID'),
    jobId: extractId(item, 'JobID', 'job_id', 'JobId'),
    userId: extractId(item, 'UserID', 'user_id'),
    status: extractField(item, [
      'Status', 'status',
      'application_status', 'ApplicationStatus'
    ], 'pending'),
    resumeUrl: extractField(item, [
      'ResumeURL', 'resume_url', 'resumeUrl',
      'cv_url', 'CvURL', 'cvUrl'
    ], null),
    coverLetter: extractField(item, [
      'CoverLetter', 'cover_letter', 'coverLetter',
      'message', 'Message'
    ], ''),
    createdAt: extractDate(item),
    updatedAt: extractField(item, ['updated_at', 'UpdatedAt', 'updatedAt'], null),
    applicant: normalizeUser(item.User || item.applicant || item.Applicant),
    raw: item
  }
}

/**
 * Normalize post/feed item
 */
export function normalizePost(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'post_id', 'PostID'),
    content: extractField(item, ['Content', 'content', 'text', 'Text'], ''),
    authorId: extractId(item, 'UserID', 'user_id', 'AuthorID'),
    author: normalizeUser(item.User || item.author || item.Author),
    category: extractField(item, ['Category', 'category'], null),
    reactions: extractArray(item, 'reactions', 'Reactions', 'likes', 'Likes'),
    comments: extractArray(item, 'comments', 'Comments'),
    commentCount: extractCount(
      item,
      ['comment_count', 'CommentCount', 'comments_count', 'CommentsCount'],
      [(obj) => obj.comments?.length, (obj) => obj.Comments?.length]
    ),
    mediaUrls: extractArray(item, 'media_urls', 'MediaURLs', 'mediaUrls', 'images'),
    createdAt: extractDate(item),
    updatedAt: extractField(item, ['updated_at', 'UpdatedAt', 'updatedAt'], null),
    raw: item
  }
}

/**
 * Normalize notification
 */
export function normalizeNotification(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'notification_id', 'NotificationID'),
    title: extractField(item, ['Title', 'title'], ''),
    message: extractField(item, ['Message', 'message', 'body', 'Body', 'content', 'Content'], ''),
    type: extractField(item, ['Type', 'type'], 'info'),
    isRead: extractField(item, [
      'IsRead', 'is_read', 'isRead',
      'read', 'Read', 'seen', 'Seen'
    ], false),
    redirectUrl: extractField(item, [
      'RedirectURL', 'redirect_url', 'redirectUrl',
      'link', 'Link', 'url', 'URL'
    ], null),
    createdAt: extractDate(item),
    sender: normalizeUser(item.Sender || item.sender || item.From || item.from),
    raw: item
  }
}

/**
 * Normalize report data
 */
export function normalizeReport(item) {
  if (!item) return null
  
  return {
    id: extractId(item, 'report_id', 'ReportID'),
    reporterId: extractId(item, 'ReporterID', 'reporter_id', 'UserID'),
    reporter: normalizeUser(item.Reporter || item.reporter || item.User),
    contentType: extractField(item, [
      'ContentType', 'content_type', 'contentType',
      'type', 'Type', 'entity_type', 'EntityType'
    ], ''),
    contentId: extractId(item, 'ContentID', 'content_id', 'contentId'),
    reason: extractField(item, ['Reason', 'reason', 'category', 'Category'], ''),
    description: extractField(item, ['Description', 'description', 'details', 'Details'], ''),
    status: extractField(item, ['Status', 'status', 'state', 'State'], 'pending'),
    createdAt: extractDate(item),
    resolvedAt: extractField(item, [
      'resolved_at', 'ResolvedAt', 'resolvedAt',
      'resolved_time', 'ResolvedTime'
    ], null),
    raw: item
  }
}
