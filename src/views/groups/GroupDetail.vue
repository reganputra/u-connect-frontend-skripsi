<template>
  <div v-if="group" class="space-y-3">
    <!-- Group Header -->
    <BaseCard padding="tight">
      <!-- Cover Image -->
      <div
        v-if="group.bannerUrl"
        class="h-48 bg-cover bg-center rounded-t-lg -mx-4 -mt-4 mb-4"
        :style="{ backgroundImage: `url(${group.bannerUrl})` }"
      ></div>
      <div
        v-else
        class="h-48 bg-gradient-to-r from-blue-500 to-purple-500 rounded-t-lg -mx-4 -mt-4 mb-4"
      ></div>

      <div class="flex items-start justify-between">
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-1">
            <h1 class="text-2xl font-bold text-gray-900 leading-tight">{{ group.title }}</h1>
            <span
              class="px-1.5 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700 rounded uppercase tracking-wider"
              >{{ group.category }}</span
            >
          </div>
          <p class="text-gray-600 mb-3 text-sm">{{ group.description }}</p>

          <!-- Stats -->
          <div class="flex items-center gap-4 text-xs text-gray-500 mb-3">
            <div class="flex items-center gap-1">
              <svg
                class="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              <span>{{ formatCount(group.viewCount || 0) }} views</span>
            </div>
            <div class="flex items-center gap-1">
              <svg
                class="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              <span>{{ group.memberCount ?? members.length }} members</span>
            </div>
            <div class="flex items-center gap-1">
              <svg
                class="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span>{{ group.articleCount ?? articles.length }} articles</span>
            </div>
          </div>

          <!-- Rules -->
          <div
            v-if="group.rules"
            class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm"
          >
            <p class="font-medium text-yellow-900 mb-1">Group Rules:</p>
            <p class="text-yellow-800">{{ group.rules }}</p>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 ml-4">
          <BaseButton
            v-if="!isMember && !isCreator"
            variant="primary"
            @click="handleJoinGroup"
            :loading="joining"
          >
            Join Group
          </BaseButton>
          <BaseButton
            v-else-if="isMember && !isCreator"
            variant="secondary"
            @click="handleLeaveGroup"
            :loading="leaving"
          >
            Leave Group
          </BaseButton>
          <BaseButton v-if="isCreator" variant="outline" @click="showSettingsModal = true">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Navigation Tabs -->
    <div class="flex border-b border-gray-200">
      <button
        v-for="tab in ['Articles', 'Members']"
        :key="tab"
        class="px-6 py-3 text-sm font-medium border-b-2 transition-colors"
        :class="
          activeTab === tab
            ? 'border-blue-600 text-blue-600'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
        "
        @click="activeTab = tab"
      >
        {{ tab }}
      </button>
    </div>

    <!-- Articles Tab -->
    <div v-if="activeTab === 'Articles'" class="space-y-4">
      <!-- Search & Create Bar -->
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </span>
          <input
            v-model="searchQuery"
            type="text"
            class="input w-full pl-10 h-10 text-sm"
            placeholder="Search articles..."
          />
        </div>
        <BaseButton
          v-if="isMember || isCreator"
          variant="primary"
          size="sm"
          class="h-10 px-6 shrink-0"
          @click="showCreateModal = true"
        >
          Create Article
        </BaseButton>
      </div>

      <!-- Articles List -->
      <div v-if="filteredArticles.length > 0" class="space-y-3">
        <div
          v-for="article in filteredArticles"
          :key="article.id"
          class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
          @click="$router.push(`/groups/${groupId}/article/${article.id}`)"
        >
          <!-- Article Header -->
          <div class="flex items-center gap-2 mb-2">
            <router-link
              :to="`/profile/${article.authorId || article.author?.id}`"
              @click.stop
              class="block shrink-0"
            >
              <img
                v-if="
                  article.author?.picture ||
                  article.raw?.User?.picture_url ||
                  article.raw?.user?.picture_url
                "
                :src="
                  article.author?.picture ||
                  article.raw?.User?.picture_url ||
                  article.raw?.user?.picture_url
                "
                class="w-8 h-8 rounded-full object-cover border border-gray-100"
              />
              <div
                v-else
                class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-xs"
              >
                {{
                  (
                    article.author?.name ||
                    article.raw?.User?.Name ||
                    article.raw?.User?.name ||
                    article.raw?.user?.Name ||
                    article.raw?.user?.name ||
                    '?'
                  ).charAt(0)
                }}
              </div>
            </router-link>
            <div>
              <router-link
                :to="`/profile/${article.authorId || article.author?.id}`"
                @click.stop
                class="block text-sm font-medium text-gray-900 leading-none mb-0.5 hover:text-blue-600 transition-colors"
              >
                {{
                  article.author?.name ||
                  article.raw?.User?.Name ||
                  article.raw?.User?.name ||
                  article.raw?.user?.Name ||
                  article.raw?.user?.name ||
                  'Unknown'
                }}
              </router-link>
              <p class="text-[10px] text-gray-400 leading-none mt-0.5">
                {{ formatDate(article.createdAt) }}
              </p>
            </div>
          </div>

          <h2 class="text-lg font-semibold text-gray-900 mb-1 leading-tight">
            {{ article.title }}
          </h2>
          <p class="text-sm text-gray-700 mb-2 line-clamp-2">{{ article.content }}</p>

          <!-- Article Images (Reduced height for tighter layout) -->
          <div v-if="article.mediaUrls?.length > 0" class="mb-2">
            <ImageCarousel
              :images="article.mediaUrls || []"
              aspect-ratio="21/9"
              class="rounded-lg overflow-hidden"
            />
          </div>

          <!-- Reactions & Comments -->
          <div class="flex items-center gap-4 text-xs text-gray-500">
            <div class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <span>{{ article.commentCount ?? 0 }} comments</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty -->
      <BaseCard v-else padding="tight">
        <EmptyState
          :title="searchQuery ? 'No matching articles' : 'No articles yet'"
          :message="
            searchQuery
              ? 'Try adjusting your search keywords.'
              : isMember || isCreator
                ? 'Be the first to publish an article!'
                : 'Join the group to post articles'
          "
        />
      </BaseCard>
    </div>

    <!-- Members Tab -->
    <div v-if="activeTab === 'Members'" class="space-y-3">
      <BaseCard padding="tight">
        <div class="space-y-1">
          <div
            v-for="member in members"
            :key="member.id"
            class="flex items-center justify-between p-2 hover:bg-gray-50 rounded transition-colors"
          >
            <div class="flex items-center gap-3">
              <router-link :to="`/profile/${member.id}`" class="block shrink-0">
                <img
                  v-if="member.picture"
                  :src="member.picture"
                  class="w-9 h-9 rounded-full object-cover border border-gray-100"
                />
                <div
                  v-else
                  class="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
                >
                  {{ (member.name || '?').charAt(0) }}
                </div>
              </router-link>
              <div>
                <router-link
                  :to="`/profile/${member.id}`"
                  class="block text-sm font-medium text-gray-900 hover:text-blue-600 transition-colors"
                >
                  {{ member.name || 'Unknown' }}
                </router-link>
                <p class="text-xs text-gray-500">
                  {{ member.id === group.ownerId ? 'Group Creator' : 'Member' }}
                </p>
              </div>
            </div>
            <BaseButton
              v-if="isCreator && member.id !== group.ownerId"
              variant="danger"
              size="sm"
              @click="handleKickMember(member.id)"
            >
              Remove
            </BaseButton>
          </div>
        </div>

        <!-- Pagination -->
        <BasePagination
          v-if="
            groupsStore.membersPagination[groupId]?.total >
            groupsStore.membersPagination[groupId]?.limit
          "
          :current-page="groupsStore.membersPagination[groupId]?.page"
          :total-pages="
            Math.ceil(
              groupsStore.membersPagination[groupId]?.total /
                groupsStore.membersPagination[groupId]?.limit,
            )
          "
          @change="handleMemberPageChange"
        />
      </BaseCard>
    </div>

    <!-- Create Article Modal -->
    <BaseModal v-model="showCreateModal" title="Create Article" size="lg">
      <form @submit.prevent="handleCreateArticle" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            v-model="newArticle.title"
            type="text"
            class="input w-full"
            placeholder="Enter article title..."
            required
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Content</label>
          <textarea
            v-model="newArticle.content"
            class="input w-full"
            rows="6"
            placeholder="Write your article content..."
            required
          ></textarea>
        </div>

        <!-- Image Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Images (Optional)</label>
          <input
            ref="articleImageInput"
            type="file"
            accept="image/*"
            multiple
            @change="handleArticleImageSelect"
            class="hidden"
          />
          <button
            type="button"
            @click="articleImageInput.click()"
            class="w-full flex items-center justify-center gap-2 px-4 py-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <svg
              class="w-6 h-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span class="text-sm text-gray-600">Upload images</span>
          </button>
          <div
            v-if="articleImagePreviews.length > 0"
            class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3"
          >
            <div v-for="(preview, idx) in articleImagePreviews" :key="idx" class="relative group">
              <img
                :src="preview"
                alt="Preview"
                class="w-full h-24 object-cover rounded-lg shadow-sm"
              />
              <div
                class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-lg"
              >
                <button
                  type="button"
                  @click="triggerCropArticleImage(idx)"
                  class="p-1.5 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors shadow-sm"
                  title="Crop Image"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.334 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  @click="removeArticleImage(idx)"
                  class="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-sm"
                  title="Remove Image"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="flex gap-3 justify-end pt-4 border-t border-gray-100">
          <BaseButton variant="secondary" @click="cancelCreateArticle">Cancel</BaseButton>
          <BaseButton variant="primary" type="submit" :loading="publishing"
            >Publish Article</BaseButton
          >
        </div>
      </form>
    </BaseModal>

    <!-- Settings Modal (Creator only) -->
    <BaseModal v-model="showSettingsModal" title="Group Settings" size="lg">
      <div class="flex flex-col h-[600px] -m-6">
        <!-- Sidebar Tabs -->
        <div class="flex border-b border-gray-200 bg-gray-50/50">
          <button
            v-for="tab in ['General', 'Appearance', 'Members', 'Danger Zone']"
            :key="tab"
            @click="settingTab = tab"
            class="px-5 py-3 text-sm font-medium transition-colors border-b-2"
            :class="
              settingTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            "
          >
            {{ tab }}
          </button>
        </div>

        <!-- Content Area -->
        <div class="flex-1 overflow-y-auto p-6">
          <!-- Tab 1: General -->
          <div v-if="settingTab === 'General'" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
              <input
                v-model="editGroup.title"
                type="text"
                class="input w-full"
                placeholder="Group name"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea v-model="editGroup.description" class="input w-full" rows="4"></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select v-model="editGroup.category" class="input w-full">
                <option value="Career">Career</option>
                <option value="Technology">Technology</option>
                <option value="Education">Education</option>
                <option value="General">General</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Rules</label>
              <textarea
                v-model="editGroup.rules"
                class="input w-full"
                rows="4"
                placeholder="Enter group rules..."
              ></textarea>
            </div>
            <div class="pt-2">
              <BaseButton variant="primary" @click="handleUpdateGroup" :loading="updatingGroup"
                >Save Changes</BaseButton
              >
            </div>
          </div>

          <!-- Tab 2: Appearance -->
          <div v-if="settingTab === 'Appearance'" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
              <input
                ref="editCoverInput"
                type="file"
                accept="image/*"
                @change="handleEditCoverSelect"
                class="hidden"
              />
              <div class="flex flex-col gap-4">
                <BaseButton variant="outline" @click="editCoverInput.click()" class="w-full">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  {{ editCoverPreview ? 'Change Cover' : 'Upload Cover' }}
                </BaseButton>

                <div v-if="editCoverPreview" class="space-y-2">
                  <p class="text-xs font-medium text-gray-500 uppercase tracking-wider">Preview</p>
                  <div class="relative group rounded-lg overflow-hidden border border-gray-200">
                    <img
                      :src="editCoverPreview"
                      alt="Cover Preview"
                      class="w-full h-48 object-cover"
                    />
                    <button
                      type="button"
                      @click="removeEditCover"
                      class="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg transform scale-0 group-hover:scale-100 transition-transform"
                    >
                      ×
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div class="pt-2 border-t border-gray-100">
              <BaseButton variant="primary" @click="handleUpdateGroup" :loading="updatingGroup"
                >Save Changes</BaseButton
              >
            </div>
          </div>

          <!-- Tab 3: Members -->
          <div v-if="settingTab === 'Members'" class="space-y-4">
            <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">
              Members ({{ members.length }})
            </h3>
            <div class="divide-y divide-gray-100 border rounded-lg overflow-hidden">
              <div
                v-for="member in members"
                :key="member.id"
                class="flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 shadow-sm border border-white"
                  >
                    {{ (member.name || '?').charAt(0) }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-900">
                      {{ member.name || 'Unknown' }}
                    </p>
                    <p class="text-xs text-gray-500">
                      {{ member.id === group.ownerId ? 'Creator' : 'Member' }}
                    </p>
                  </div>
                </div>

                <!-- Member Actions -->
                <div v-if="member.id !== group.ownerId" class="relative group/menu">
                  <button
                    class="p-1.5 hover:bg-gray-200 rounded-lg transition-colors text-gray-500"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                      />
                    </svg>
                  </button>
                  <div
                    class="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-10 invisible group-hover/menu:visible opacity-0 group-hover/menu:opacity-100 transition-all transform scale-95 group-hover/menu:scale-100"
                  >
                    <button
                      @click="handleKickMember(member.id)"
                      class="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 4: Danger Zone -->
          <div v-if="settingTab === 'Danger Zone'" class="space-y-6">
            <div class="bg-red-50 border border-red-100 rounded-xl p-6">
              <h3 class="text-lg font-bold text-red-700 mb-2">Delete Group</h3>
              <p class="text-sm text-red-600 mb-6">
                Permanently remove this group, all of its articles, and members. This action cannot
                be undone.
              </p>
              <BaseButton
                variant="danger"
                @click="handleDeleteGroup"
                class="w-full sm:w-auto"
                :loading="deleting"
              >
                Delete Group
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </BaseModal>
  </div>

  <!-- Loading -->
  <div v-else class="flex items-center justify-center h-64">
    <div class="text-gray-500">Loading group...</div>
  </div>

  <!-- Image Cropper Modal -->
  <ImageCropper
    v-model="showCropper"
    :src="cropperSrc"
    :aspect-ratio="cropperAspectRatio"
    @crop="handleCropComplete"
    @skip="handleSkipCrop"
  />
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import ImageCarousel from '@/components/ui/ImageCarousel.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ImageCropper from '@/components/ui/ImageCropper.vue'

const route = useRoute()
const router = useRouter()
const groupsStore = useDiscussionGroupsStore()
const authStore = useAuthStore()

const joining = ref(false)
const leaving = ref(false)
const publishing = ref(false)
const updating = ref(false)
const deleting = ref(false)
const updatingGroup = ref(false)
const settingTab = ref('General')
const activeTab = ref('Articles')
const searchQuery = ref('')
const showCreateModal = ref(false)
const showSettingsModal = ref(false)

// File refs
const articleImageInput = ref(null)
const articleImages = ref([])
const articleImagePreviews = ref([])
const editCoverInput = ref(null)
const editCoverFile = ref(null)
const editCoverPreview = ref('')

// Image Cropper State
const showCropper = ref(false)
const cropperSrc = ref('')
const cropperTarget = ref('') // 'article' or 'cover'
const cropperAspectRatio = ref(null)
const currentFile = ref(null) // Keep track of original file for skipping crop
const cropperTargetIdx = ref(null) // For cropping specific image in a list

const newArticle = ref({ title: '', content: '' })
const editGroup = ref({ title: '', description: '', category: '', rules: '' })

// Computed from store
const group = computed(() => groupsStore.activeGroup)
const groupId = computed(() => parseInt(route.params.groupId))
const members = computed(() => {
  const list = groupsStore.membersMap[groupId.value] || []
  console.log('[GroupDetail] members computed:', list.length, list)
  return list
})
const isMember = computed(() => {
  const result = groupsStore.isMember(groupId.value)
  console.log('[GroupDetail] isMember:', result, 'groupId:', groupId.value)
  return result
})
const isCreator = computed(() => {
  const ownerId = group.value?.ownerId
  const userId = authStore.user?.id
  console.log('[GroupDetail] isCreator check - ownerId:', ownerId, 'userId:', userId)
  if (!ownerId || !userId) return false
  const result = String(ownerId) === String(userId)
  console.log('[GroupDetail] isCreator result:', result)
  return result
})

// Articles — use dedicated ref (populated from embed OR optimistically on create)
const articles = computed(() => groupsStore.activeGroupArticles)

const filteredArticles = computed(() => {
  if (!searchQuery.value.trim()) return articles.value
  const q = searchQuery.value.toLowerCase()
  return articles.value.filter(
    (a) => a.title?.toLowerCase().includes(q) || a.content?.toLowerCase().includes(q),
  )
})

const formatDate = (iso) => {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const formatCount = (num) => {
  if (!num) return '0'
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

const handleJoinGroup = async () => {
  if (!authStore.user) return
  joining.value = true
  try {
    await groupsStore.joinGroup(groupId.value)
  } finally {
    joining.value = false
  }
}

const handleLeaveGroup = async () => {
  if (!authStore.user) return
  if (!confirm('Are you sure you want to leave this group?')) return
  leaving.value = true
  try {
    await groupsStore.leaveGroup(groupId.value)
    router.push('/groups')
  } finally {
    leaving.value = false
  }
}

// Article image handling
const handleArticleImageSelect = (e) => {
  const files = Array.from(e.target.files)
  if (files.length === 0) return

  // If multiple files, add them all directly (no crop by default for multiple)
  if (files.length > 1) {
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        articleImages.value.push(file)
        articleImagePreviews.value.push(ev.target.result)
      }
      reader.readAsDataURL(file)
    })
  } else {
    // Single file: show cropper but it will have "Use Original" button
    const file = files[0]
    currentFile.value = file
    const reader = new FileReader()
    reader.onload = (ev) => {
      cropperSrc.value = ev.target.result
      cropperTarget.value = 'article'
      cropperAspectRatio.value = null
      showCropper.value = true
    }
    reader.readAsDataURL(file)
  }

  // Reset input so same file can be selected again
  e.target.value = ''
}

const handleSkipCrop = () => {
  if (cropperTarget.value === 'article' && currentFile.value) {
    articleImages.value.push(currentFile.value)
    articleImagePreviews.value.push(cropperSrc.value)
  } else if (cropperTarget.value === 'cover' && currentFile.value) {
    editCoverFile.value = currentFile.value
    editCoverPreview.value = cropperSrc.value
  }
  showCropper.value = false
  currentFile.value = null
}

const handleCropComplete = (result) => {
  if (cropperTarget.value === 'article') {
    if (cropperTargetIdx.value !== null) {
      articleImages.value[cropperTargetIdx.value] = result.file
      articleImagePreviews.value[cropperTargetIdx.value] = result.dataUrl
    } else {
      articleImages.value.push(result.file)
      articleImagePreviews.value.push(result.dataUrl)
    }
  } else if (cropperTarget.value === 'cover') {
    editCoverFile.value = result.file
    editCoverPreview.value = result.dataUrl
  }
  showCropper.value = false
  cropperTargetIdx.value = null
}

const triggerCropArticleImage = (idx) => {
  const file = articleImages.value[idx]
  const reader = new FileReader()
  reader.onload = (ev) => {
    cropperSrc.value = ev.target.result
    cropperTarget.value = 'article'
    cropperTargetIdx.value = idx
    cropperAspectRatio.value = null
    currentFile.value = file
    showCropper.value = true
  }
  reader.readAsDataURL(file)
}

const removeArticleImage = (idx) => {
  articleImages.value.splice(idx, 1)
  articleImagePreviews.value.splice(idx, 1)
  if (articleImageInput.value && articleImages.value.length === 0)
    articleImageInput.value.value = ''
}

const cancelCreateArticle = () => {
  showCreateModal.value = false
  newArticle.value = { title: '', content: '' }
  articleImages.value = []
  articleImagePreviews.value = []
  if (articleImageInput.value) articleImageInput.value.value = ''
}

const handleCreateArticle = async () => {
  if (!authStore.user || !newArticle.value.title || !newArticle.value.content) return
  publishing.value = true
  try {
    const fd = new FormData()
    fd.append('title', newArticle.value.title)
    fd.append('content', newArticle.value.content)
    if (articleImages.value.length > 0) {
      articleImages.value.forEach((f) => fd.append('medias', f))
    }
    await groupsStore.createArticle(groupId.value, fd)
    showCreateModal.value = false
    newArticle.value = { title: '', content: '' }
    articleImages.value = []
    articleImagePreviews.value = []
    if (articleImageInput.value) articleImageInput.value.value = ''
  } catch (e) {
    alert('Failed to publish article.')
  } finally {
    publishing.value = false
  }
}

// Edit cover image
const handleEditCoverSelect = (e) => {
  const file = e.target.files[0]
  if (!file) return

  currentFile.value = file
  const reader = new FileReader()
  reader.onload = (ev) => {
    cropperSrc.value = ev.target.result
    cropperTarget.value = 'cover'
    cropperAspectRatio.value = 16 / 9 // Groups usually have wide banners
    showCropper.value = true
  }
  reader.readAsDataURL(file)

  e.target.value = ''
}

const removeEditCover = () => {
  editCoverFile.value = null
  editCoverPreview.value = ''
  if (editCoverInput.value) editCoverInput.value.value = ''
}

const handleUpdateGroup = async () => {
  if (!isCreator.value) return
  updatingGroup.value = true
  try {
    const fd = new FormData()
    if (editGroup.value.title) fd.append('title', editGroup.value.title)
    if (editGroup.value.description) fd.append('description', editGroup.value.description)
    if (editGroup.value.category) fd.append('category', editGroup.value.category)
    if (editGroup.value.rules) fd.append('rules', editGroup.value.rules)
    if (editCoverFile.value) fd.append('banner', editCoverFile.value)
    await groupsStore.updateGroup(groupId.value, fd)
    showSettingsModal.value = false
  } catch (e) {
    alert('Failed to update group.')
  } finally {
    updatingGroup.value = false
  }
}

const handleKickMember = async (userId) => {
  if (!isCreator.value) return
  if (!confirm('Remove this member from the group?')) return
  await groupsStore.kickMember(groupId.value, userId)
}

const handleMemberPageChange = async (page) => {
  await groupsStore.fetchMembers(groupId.value, page)
}

const handleDeleteGroup = async () => {
  if (!isCreator.value) return
  if (!confirm('Are you sure you want to delete this group? This cannot be undone.')) return
  deleting.value = true
  try {
    await groupsStore.deleteGroup(groupId.value)
    router.push('/groups')
  } finally {
    deleting.value = false
  }
}

// Sync edit form when settings modal opens
watch(showSettingsModal, (open) => {
  if (open && group.value) {
    editGroup.value = {
      title: group.value.title || '',
      description: group.value.description || '',
      category: group.value.category || '',
      rules: group.value.rules || '',
    }
    editCoverPreview.value = group.value.bannerUrl || ''
    editCoverFile.value = null
  }
})

onMounted(async () => {
  const id = parseInt(route.params.groupId)
  // Clear stale articles from previous group immediately
  groupsStore.activeGroupArticles = []
  await Promise.all([
    groupsStore.fetchGroupById(id),
    groupsStore.fetchJoinedGroups(),
    groupsStore.fetchOwnedGroups(),
    groupsStore.fetchMembers(id),
  ])
})
</script>
