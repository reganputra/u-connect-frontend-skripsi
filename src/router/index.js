import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginPage.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/auth/RegisterPage.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/auth/ForgotPassword.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/',
      component: () => import('@/layouts/DefaultLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'my-activity',
          component: () => import('@/views/Dashboard.vue'),
        },
        {
          path: 'feed',
          name: 'feed',
          component: () => import('@/views/FeedPage.vue'),
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/views/profile/ProfilePage.vue'),
        },
        {
          path: 'profile/edit',
          name: 'profile-edit',
          component: () => import('@/views/profile/EditProfile.vue'),
        },
        {
          path: 'profile/settings',
          name: 'account-settings',
          component: () => import('@/views/profile/AccountSettings.vue'),
        },
        {
          path: 'profile/reports',
          name: 'my-reports',
          component: () => import('@/views/profile/MyReports.vue'),
        },
        {
          path: 'profile/:userId',
          name: 'user-profile',
          component: () => import('@/views/profile/UserProfile.vue'),
        },
        {
          path: 'profile/:userId/followers',
          name: 'user-followers',
          component: () => import('@/views/profile/FollowersList.vue'),
        },
        {
          path: 'profile/:userId/following',
          name: 'user-following',
          component: () => import('@/views/profile/FollowingList.vue'),
        },
        {
          path: 'profile/company/edit',
          name: 'company-profile-edit',
          component: () => import('@/views/profile/CompanyProfileEdit.vue'),
        },
        {
          path: 'groups',
          name: 'groups',
          component: () => import('@/views/groups/GroupList.vue'),
        },
        {
          path: 'groups/:groupId',
          name: 'group-detail',
          component: () => import('@/views/groups/GroupDetail.vue'),
        },
        {
          path: 'groups/:groupId/article/:articleId',
          name: 'article-detail',
          component: () => import('@/views/groups/ArticleDetail.vue'),
        },
        {
          path: 'jobs',
          name: 'jobs',
          component: () => import('@/views/jobs/JobList.vue'),
        },
        {
          path: 'jobs/post',
          name: 'jobs-post',
          component: () => import('@/views/jobs/PostJob.vue'),
        },
        {
          path: 'jobs/:id/applicants',
          name: 'jobs-applicants',
          component: () => import('@/views/jobs/JobApplicants.vue'),
        },
        {
          path: 'jobs/:id',
          name: 'jobs-detail',
          component: () => import('@/views/jobs/JobDetail.vue'),
        },
        {
          path: 'jobs/:id/apply',
          name: 'jobs-apply',
          component: () => import('@/views/jobs/ApplyJob.vue'),
        },
        {
          path: 'events',
          name: 'events',
          component: () => import('@/views/events/EventList.vue'),
        },
        {
          path: 'events/create',
          name: 'events-create',
          component: () => import('@/views/events/CreateEvent.vue'),
        },
        {
          path: 'events/:id',
          name: 'events-detail',
          component: () => import('@/views/events/EventDetail.vue'),
        },
        {
          path: 'mentoring',
          name: 'mentoring',
          component: () => import('@/views/mentoring/MentoringDashboard.vue'),
        },
        {
          path: 'mentoring/find',
          name: 'mentor-list',
          component: () => import('@/views/mentoring/MentorList.vue'),
        },
        {
          path: 'mentoring/mentors/:id',
          name: 'mentor-detail',
          component: () => import('@/views/mentoring/MentorDetail.vue'),
        },
        {
          path: 'mentoring/sessions/:id',
          name: 'session-detail',
          component: () => import('@/views/mentoring/SessionDetail.vue'),
        },
        {
          path: 'mentoring/apply',
          name: 'apply-mentor',
          component: () => import('@/views/mentoring/MentorApplication.vue'),
        },
        // Admin Route (Protected in real app)
        {
          path: 'admin/mentoring',
          name: 'admin-mentoring',
          component: () => import('@/views/admin/MentoringAdmin.vue'),
        },
        {
          path: 'notifications',
          name: 'notifications',
          component: () => import('@/views/NotificationsPage.vue'),
        },
        {
          path: 'directory',
          name: 'user-directory',
          component: () => import('@/views/users/UserDirectory.vue'),
        },
        {
          path: 'feed/:postId',
          name: 'post-detail',
          component: () => import('@/views/feed/PostDetail.vue'),
        },
        {
          path: 'chat',
          name: 'Chat',
          component: () => import('@/views/chat/ChatLayout.vue'),
        },
        {
          path: 'chat/:userId',
          name: 'ChatWithUser',
          component: () => import('@/views/chat/ChatLayout.vue'),
        },
        // Backend Notification RedirectURL Compatibility Aliases
        { path: 'directory/:userId', redirect: (to) => `/profile/${to.params.userId}` },
        { path: 'messages/:userId', redirect: (to) => `/chat/${to.params.userId}` },
        { path: 'student/requests', redirect: '/mentoring' },
        { path: 'reports/mine', redirect: '/profile/reports' },
        { path: 'jobs/applications/mine', redirect: '/jobs' },
        // Legacy backward compatibility for existing notifications in the database
        { path: 'comments/:id', redirect: '/feed' },
        { path: 'groups/articles/:id', redirect: '/groups' },
        { path: 'groups/comments/:id', redirect: '/groups' },
      ],
    },
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: () => import('@/views/admin/AdminDashboard.vue'),
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('@/views/admin/users/UserList.vue'),
        },
        {
          path: 'users/:id',
          name: 'admin-user-detail',
          component: () => import('@/views/admin/users/UserDetail.vue'),
        },
        {
          path: 'tracer',
          name: 'admin-tracer',
          component: () => import('@/views/admin/tracer/TracerViewer.vue'),
        },
        {
          path: 'reports',
          name: 'admin-reports',
          component: () => import('@/views/admin/reports/ReportsList.vue'),
        },
        {
          path: 'export',
          name: 'admin-export',
          component: () => import('@/views/admin/DataExport.vue'),
        },
        {
          path: 'categories',
          name: 'admin-categories',
          component: () => import('@/views/admin/CategoryManagement.vue'),
        },
        {
          path: 'mentoring',
          name: 'admin-mentoring',
          component: () => import('@/views/admin/MentoringAdmin.vue'),
        },
        {
          path: 'analytics',
          name: 'admin-analytics',
          component: () => import('@/views/admin/AnalyticsDashboard.vue'),
        },
        {
          path: 'evaluation',
          name: 'admin-evaluation',
          component: () => import('@/views/admin/EvaluationPanel.vue'),
        },
        {
          path: 'logs',
          name: 'admin-logs',
          component: () => import('@/views/admin/AdminActivityLogs.vue'),
        },
        {
          path: 'announcements',
          name: 'admin-announcements',
          component: () => import('@/views/admin/BroadcastAnnouncements.vue'),
        },
      ],
    },
  ],
})

// Navigation guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login' })
  } else if (to.meta.requiresAuth && authStore.user?.isActive === false) {
    // Deactivated accounts are force-logged out on next navigation
    authStore.logout()
    next({ name: 'login' })
  } else if (to.meta.requiresAdmin && authStore.user?.role !== 'admin') {
    next({ name: 'my-activity' })
  } else if (
    (to.name === 'forum-create' ||
      to.name === 'events-create' ||
      to.name === 'feed' ||
      to.name === 'Chat' ||
      to.name === 'ChatWithUser' ||
      to.name === 'mentoring') &&
    authStore.isCompanyEmployee
  ) {
    next({ name: 'my-activity' })
  } else if ((to.name === 'login' || to.name === 'register') && authStore.isAuthenticated) {
    next({ name: 'my-activity' })
  } else {
    next()
  }
})

export default router
