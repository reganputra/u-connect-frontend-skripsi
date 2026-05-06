# University Networking Platform

A comprehensive web platform connecting university students, alumni, and company partners for networking, job opportunities, events, mentoring sessions, and community discussions.

## Features

- **User Management**: Role-based access (Student, Alumni, Company Partner, Admin)
- **Job Portal**: Post and apply for jobs, manage applications
- **Events**: Create and RSVP to networking events,
- **Mentoring**: AI-powered mentor recommendation system, mentoring sessions
- **Discussion Groups**: Join groups, share articles, engage in discussions
- **Social Feed**: Post updates, like and comment on content
- **Real-time**: WebSocket-based notification system, real-time chat
- **Admin Dashboard**: Analytics and content moderation

## Tech Stack

| Category             | Technology                 |
| -------------------- | -------------------------- |
| **Framework**        | Vue 3.5+ (Composition API) |
| **State Management** | Pinia 3.0+                 |
| **Routing**          | Vue Router 4.6+            |
| **Styling**          | TailwindCSS 4.1+           |
| **Build Tool**       | Vite 7.2+                  |
| **Charts**           | Chart.js 4.5+              |
| **Image Handling**   | vue-advanced-cropper       |

## Prerequisites

- **Node.js**: `^20.19.0 || >=22.12.0`
- **npm**: Comes with Node.js
- **Git**: For version control

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd skripsi-web

# Install dependencies
npm install

# Start development server
npm run dev
```

The development server will start at `http://localhost:5173` (or another available port).

## Available Scripts

| Command           | Description                              |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Start development server with hot reload |
| `npm run build`   | Build for production                     |
| `npm run preview` | Preview production build locally         |
| `npm run format`  | Format code with Prettier                |

## Project Structure

```
src/
├── components/              # Reusable UI components
│   ├── ui/                 # Base UI components (Button, Card, Modal, Input)
│   ├── feed/               # Feed-related components (PostCard, CommentSection)
│   ├── events/             # Event components (EventCard, ParticipantsList)
│   ├── jobs/               # Job-related components
│   └── groups/             # Discussion group components
├── views/                  # Page-level components
│   ├── auth/               # Login, Register pages
│   ├── dashboard/          # User dashboard
│   ├── events/             # Event list, detail, create/edit
│   ├── groups/             # Group list, detail
│   ├── jobs/               # Job listings, applications
│   └── profile/            # User profiles
├── stores/                 # Pinia state management
│   ├── factory/            # Store factory for code reuse
│   │   ├── createBaseStore.js      # Base CRUD store factory
│   │   └── index.js                # Factory exports
│   ├── auth.js             # Authentication state
│   ├── events.js           # Events management
│   ├── jobs.js             # Job postings & applications
│   ├── discussionGroups.js # Discussion groups
│   ├── posts.js            # Social feed posts
│   ├── forum.js            # Forum threads
│   ├── notifications.js    # Real-time notifications
│   └── [others]            # Additional stores
├── composables/            # Vue 3 Composition functions
│   ├── useForm.js          # Form handling with validation
│   ├── usePagination.js    # Pagination logic
│   ├── useSearchFilter.js  # Search & filtering
│   ├── useAsyncData.js     # Async data fetching
│   ├── index.js            # Composables exports
│   └── modules/            # Domain-specific composables
│       ├── useGroupList.js
│       ├── useEventDetail.js
│       └── useDashboardData.js
├── utils/                  # Utility functions
│   ├── api.js              # API fetch wrapper
│   ├── normalizers.js      # Data normalization utilities
│   └── fieldNames.js       # Field name constants
├── router/                 # Vue Router configuration
│   └── index.js            # Route definitions
├── layouts/                # Page layouts
│   ├── DefaultLayout.vue
│   └── AuthLayout.vue
├── App.vue                 # Root component
├── main.js                 # Application entry point
└── style.css               # Global styles & Tailwind
```

## Code Architecture

### Store Pattern (Factory-based)

We use a factory pattern for consistent CRUD operations across stores:

```javascript
// Create a base store with standard CRUD operations
import { createBaseStore } from '@/stores/factory'
import { normalizeJob } from '@/utils/normalizers'

export const useJobsStore = createBaseStore('jobs', {
  endpoint: '/api/jobs',
  normalize: normalizeJob,
  hasPagination: true,
})
```

**Available Factories:**

- `createBaseStore()` - Standard CRUD (fetch, create, update, delete)
- `createPaginatedStore()` - Adds owned/registered item support
- `createMembershipStore()` - Adds join/leave functionality

### Data Normalization

All API responses are normalized using centralized utilities:

```javascript
import { extractId, extractName, normalizeJob } from '@/utils/normalizers'

// Handles various API field naming conventions
const id = extractId(item) // Checks id, ID, userId, UserID, etc.
const name = extractName(item) // Checks name, Name, user_name, etc.
```

### Composable Pattern

Business logic is extracted into reusable composables:

```javascript
// In a Vue component
import { useGroupList } from '@/composables'

const { groups, loading, searchQuery, selectedCategory, pagination, fetchGroups, clearFilters } =
  useGroupList()
```

**Available Composables:**

- `useForm()` - Form state, validation, submission
- `usePagination()` - Page, limit, total, navigation
- `useSearchFilter()` - Search query, filters, debounced search
- `useAsyncData()` - Data fetching with loading/error states

### Component Conventions

- **Composition API**: All components use `<script setup>`
- **Props**: Define types, use `defineProps()`
- **Emits**: Use `defineEmits()` for events
- **Naming**: PascalCase for components, camelCase for composables

## Development Guidelines

### Code Formatting

We use Prettier for consistent code formatting:

```bash
# Format all source files
npm run format
```

**Prettier Configuration** (`.prettierrc.json`):

- Semi-colons: `false`
- Single quotes: `true`
- Print width: `100`

### Naming Conventions

| Type        | Convention           | Example                           |
| ----------- | -------------------- | --------------------------------- |
| Components  | PascalCase           | `BaseButton.vue`, `EventCard.vue` |
| Composables | camelCase with `use` | `useForm.js`, `usePagination.js`  |
| Stores      | camelCase with `use` | `useAuthStore`, `useEventsStore`  |
| Utilities   | camelCase            | `normalizers.js`, `api.js`        |
| Views       | PascalCase           | `EventList.vue`, `JobDetail.vue`  |

### State Management Best Practices

1. **Use the store factory** for standard CRUD operations
2. **Normalize data** at the store level using `utils/normalizers.js`
3. **Use composables** for complex component logic
4. **Keep stores focused** - one domain per store

### API Integration

The API layer is centralized in `utils/api.js`:

```javascript
import { apiFetch } from '@/utils/api'

// Automatic token handling
const response = await apiFetch('/api/jobs')

// POST with JSON
await apiFetch('/api/jobs', {
  method: 'POST',
  body: JSON.stringify(jobData),
})

// POST with FormData (for file uploads)
await apiFetch('/api/jobs', {
  method: 'POST',
  body: formData, // No JSON.stringify for FormData
})
```

## Key Features Implementation

### Authentication

- JWT-based authentication stored in `localStorage`
- Role-based route guards in router
- Automatic token refresh and session validation

### Real-time Notifications

- WebSocket connection for live notifications
- Toast notifications via `NotificationToast` component
- Notification count badge updates

### Image Handling

- Image cropping with `vue-advanced-cropper`
- Cloudinary integration for image uploads
- Aspect ratio enforcement for avatars and banners

### Responsive Design

- Mobile-first approach with TailwindCSS
- Breakpoints: `sm`, `md`, `lg`, `xl`
- Responsive navigation and layouts

## Troubleshooting

### Common Issues

**1. Node version mismatch**

```bash
# Check Node version
node -v  # Should be ^20.19.0 || >=22.12.0

# Use nvm to switch versions (if installed)
nvm use 20
```

**2. Port already in use**

```bash
# Vite will automatically try next available port
# Or specify a port
npm run dev -- --port 3000
```

**3. API connection errors**

- Ensure backend API is running
- Check API base URL configuration in `utils/api.js`
- Verify CORS settings on backend

### VS Code Setup

**Recommended Extensions:**

- Vue (Official) (Volar) - Vue 3 support
- Prettier - Code formatting
- Tailwind CSS IntelliSense - Class autocomplete

**Settings:**

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

## Contributing

1. Follow the existing code patterns and conventions
2. Use the store factory for new CRUD features
3. Extract reusable logic into composables
4. Normalize all API data using `utils/normalizers.js`
5. Run `npm run format` before committing

## Resources

- [Vue 3 Documentation](https://vuejs.org/)
- [Pinia Documentation](https://pinia.vuejs.org/)
- [TailwindCSS Documentation](https://tailwindcss.com/)
- [Vite Documentation](https://vitejs.dev/)
