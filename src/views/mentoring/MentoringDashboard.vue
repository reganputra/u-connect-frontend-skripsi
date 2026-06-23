<template>
  <div class="space-y-6">
    <!-- Header/Welcome -->
    <div class="bg-linear-to-r from-purple-600 to-indigo-600 rounded-xl p-8 text-white">
      <h1 class="text-3xl font-bold mb-2">Program Mentoring</h1>
      <p class="text-purple-100">Terhubung, Belajar, dan Tumbuh bersama alumni.</p>
    </div>

    <!-- Student View -->
    <div v-if="authStore.user?.role === 'student'" class="space-y-6">
      <!-- Navigation Tabs -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <nav class="flex space-x-1 p-2" aria-label="Mentoring navigation">
          <router-link
            to="/mentoring"
            class="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            :class="
              $route.path === '/mentoring'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            "
          >
            Dashboard
          </router-link>
          <router-link
            to="/mentoring/find"
            class="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            :class="
              $route.path === '/mentoring/find'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            "
          >
            Cari Mentor
          </router-link>
        </nav>
      </div>

      <!-- Student Top Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div
          class="bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl p-6 text-white shadow-md transform transition duration-300 hover:scale-[1.02]"
        >
          <p class="text-blue-100 font-medium mb-1">Mentor Aktif</p>
          <div class="flex items-end gap-2">
            <span class="text-4xl font-bold">{{ mentoringStore.myApprovedMentors.length > 0 ? 1 : 0 }}</span>
            <span class="text-xl text-blue-200 mb-1">/ 1</span>
          </div>
          <div class="mt-4 w-full bg-blue-900/30 rounded-full h-1.5">
            <div
              class="bg-white h-1.5 rounded-full transition-all duration-1000 ease-out"
              :style="{ width: `${(mentoringStore.myApprovedMentors.length > 0 ? 1 : 0) * 100}%` }"
            ></div>
          </div>
        </div>

        <div
          class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col justify-center"
        >
          <div class="flex items-center gap-4">
            <div
              class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-500">Sesi Mendatang</p>
              <p class="text-3xl font-bold text-gray-900">
                {{ mentoringStore.studentSessions.filter((s) => s.Status === 'scheduled').length }}
              </p>
            </div>
          </div>
        </div>

        <div
          class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col justify-center items-center text-center group hover:border-indigo-200 transition-colors"
        >
          <p class="text-sm font-medium text-gray-600 mb-3">Mencari bimbingan lebih lanjut?</p>
          <router-link to="/mentoring/find" class="w-full">
            <BaseButton variant="primary" class="w-full justify-center">Telusuri Mentor</BaseButton>
          </router-link>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- My Mentors Card -->
        <BaseCard class="md:col-span-1">
          <template #header>
            <h2 class="text-xl font-bold">Mentor Saya</h2>
          </template>
          <div v-if="mentoringStore.myApprovedMentors.length > 0" class="space-y-8">
            <div
              v-for="req in mentoringStore.myApprovedMentors"
              :key="req.ID"
              class="text-center pb-6 border-b border-gray-100 last:border-0 last:pb-0"
            >
              <img
                v-if="getMentorPic(req)"
                :src="getMentorPic(req)"
                :alt="getMentorName(req)"
                class="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-purple-100 shadow-sm"
              />
              <div
                v-else
                class="w-20 h-20 bg-linear-to-br from-blue-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3 shadow-sm"
              >
                {{ getMentorName(req).charAt(0) }}
              </div>
              <h3 class="text-lg font-semibold">{{ getMentorName(req) }}</h3>
              <p class="text-gray-600 mb-1 text-sm">
                {{ getMentorPosition(req) }}
                <span v-if="getMentorCompany(req)">at {{ getMentorCompany(req) }}</span>
              </p>
              <div class="mt-4 flex justify-center gap-2">
                <router-link :to="`/mentoring/mentors/${req.MentorID || req.mentor_id}`">
                  <BaseButton size="xs" variant="secondary">Profil</BaseButton>
                </router-link>
                <BaseButton
                  size="xs"
                  variant="primary"
                  @click="
                    openStudentScheduleModal(req.MentorID || req.mentor_id, getMentorName(req))
                  "
                  >Jadwal</BaseButton
                >
              </div>
            </div>
          </div>
          <EmptyState
            v-else
            title="Belum ada mentor"
            message="Cari mentor untuk memulai perjalanan Anda."
          >
            <template #actions>
              <router-link to="/mentoring/find">
                <BaseButton variant="primary">Telusuri Mentor</BaseButton>
              </router-link>
            </template>
          </EmptyState>
        </BaseCard>

        <!-- Sessions & Requests -->
        <div class="md:col-span-2 space-y-6">
          <!-- Upcoming Sessions -->
          <BaseCard>
            <template #header>
              <h2 class="text-xl font-bold">Sesi Saya</h2>
            </template>
            <div v-if="mentoringStore.studentSessions.length > 0" class="space-y-4">
              <div
                v-for="session in sortedStudentSessions"
                :key="session.ID"
                class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <h4 class="font-semibold text-gray-900">{{ session.Topic }}</h4>
                    <span class="badge" :class="sessionBadgeClass(session.Status)">{{
                      session.Status
                    }}</span>
                  </div>
                  <p class="text-sm text-gray-600">
                    Dengan {{ getMentorName(session) }} •
                    {{ new Date(session.SessionDate || session.session_date).toLocaleString() }}
                  </p>
                  <div v-if="session.Notes || session.notes" class="mt-2">
                    <p
                      class="text-sm text-gray-700 bg-gray-50 p-2 rounded border-l-4 border-blue-400"
                    >
                      <span class="font-medium text-gray-600">Catatan:</span>
                      <span v-html="linkify(session.Notes || session.notes)"></span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <EmptyState
              v-else
              title="Tidak ada sesi"
              message="Jadwalkan sesi setelah Anda memiliki mentor yang disetujui."
            />
          </BaseCard>

          <!-- My Requests -->
          <BaseCard>
            <template #header>
              <h2 class="text-xl font-bold">Permintaan Saya</h2>
            </template>
            <div v-if="mentoringStore.myRequests.length > 0" class="space-y-4">
              <div
                v-for="req in mentoringStore.myRequests"
                :key="req.ID"
                class="flex flex-col p-4 border border-gray-200 rounded-lg"
                :class="{ 'opacity-60 bg-gray-50': req.Status === 'withdrawn' }"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <img
                      v-if="getMentorPic(req)"
                      :src="getMentorPic(req)"
                      :alt="getMentorName(req)"
                      class="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                    <div
                      v-else
                      class="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold"
                    >
                      {{ getMentorName(req).charAt(0) }}
                    </div>
                    <div>
                      <div class="flex items-center gap-2 mb-1">
                        <h4 class="font-semibold text-gray-900">{{ getMentorName(req) }}</h4>
                        <span class="badge" :class="requestBadgeClass(req.Status)">{{
                          req.Status
                        }}</span>
                      </div>
                      <p class="text-xs text-gray-500">
                        Dikirim pada
                        {{ new Date(req.CreatedAt || req.created_at).toLocaleDateString() }}
                      </p>
                    </div>
                  </div>
                  <div v-if="req.Status === 'pending'">
                    <BaseButton
                      size="sm"
                      variant="danger"
                      @click="handleWithdrawRequest(req.ID || req.id)"
                      >Tarik</BaseButton
                    >
                  </div>
                </div>

                <p
                  v-if="req.Message"
                  class="text-gray-700 bg-gray-50 p-3 rounded text-sm italic mt-3 border border-gray-100"
                >
                  Pesan Anda: "{{ req.Message }}"
                </p>

                <p
                  v-if="req.Status === 'rejected' && (req.RejectReason || req.reject_reason)"
                  class="text-red-700 bg-red-50 p-3 rounded text-sm mt-3 border border-red-100"
                >
                  <span class="font-semibold">Alasan penolakan:</span>
                  {{ req.RejectReason || req.reject_reason }}
                </p>
              </div>
            </div>
            <p v-else class="text-sm text-gray-500 text-center py-4">
              Belum ada permintaan dikirim.
            </p>
          </BaseCard>
        </div>
      </div>
    </div>

    <!-- Alumni/Mentor View -->
    <div v-else-if="authStore.user?.role === 'alumni'" class="space-y-6">
      <!-- If already a mentor -->
      <div v-if="mentoringStore.myMentorProfile?.MentorQuota" class="space-y-6">
        <!-- Alumni Top Stats -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            class="bg-linear-to-br from-indigo-500 to-blue-600 rounded-xl p-6 text-white shadow-md"
          >
            <p class="text-indigo-100 font-medium mb-1">Kuota Mentee</p>
            <div class="flex items-end gap-2">
              <span class="text-4xl font-bold">{{ activeMenteesCount }}</span>
              <span class="text-xl text-indigo-200 mb-1"
                >/ {{ mentoringStore.myMentorProfile.MentorQuota }}</span
              >
            </div>
            <div class="mt-4 w-full bg-indigo-900/30 rounded-full h-1.5">
              <div
                class="bg-white h-1.5 rounded-full"
                :style="{
                  width: `${(activeMenteesCount / (mentoringStore.myMentorProfile.MentorQuota || 1)) * 100}%`,
                }"
              ></div>
            </div>
          </div>
          <div
            class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col justify-center"
          >
            <div class="flex items-center gap-4">
              <div
                class="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-gray-500">Permintaan Tertunda</p>
                <p class="text-3xl font-bold text-gray-900">{{ pendingRequestsCount }}</p>
              </div>
            </div>
          </div>
          <div
            class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col justify-center items-center text-center"
          >
            <p class="text-sm font-medium text-gray-600 mb-3">Istirahat sejenak?</p>
            <BaseButton
              variant="danger"
              class="w-full justify-center"
              @click="handleUnregister"
              :disabled="activeMenteesCount > 0"
              :title="
                activeMenteesCount > 0
                  ? 'Tidak bisa berhenti menjadi mentor dengan mentee aktif'
                  : ''
              "
            >
              Berhenti Mentoring
            </BaseButton>
          </div>
        </div>

        <!-- Incoming Requests -->
        <BaseCard v-if="mentoringStore.incomingRequests.length > 0">
          <template #header>
            <h2 class="text-xl font-bold">Permintaan Masuk</h2>
          </template>
          <div class="space-y-4">
            <div
              v-for="request in sortedIncomingRequests"
              :key="request.ID"
              class="p-4 border border-gray-200 rounded-lg"
              :class="{
                'opacity-60 bg-gray-50':
                  request.Status === 'withdrawn' || request.Status === 'rejected',
              }"
            >
              <div class="flex justify-between items-start mb-2">
                <div class="flex items-center gap-3">
                  <img
                    v-if="getStudentPic(request)"
                    :src="getStudentPic(request)"
                    :alt="getStudentName(request)"
                    class="w-10 h-10 rounded-full object-cover border border-gray-200"
                  />
                  <div
                    v-else
                    class="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold"
                  >
                    {{ getStudentName(request).charAt(0) }}
                  </div>
                  <div>
                    <div class="flex items-center gap-2 mb-1">
                      <h3 class="font-semibold text-gray-900">{{ getStudentName(request) }}</h3>
                      <span class="badge" :class="requestBadgeClass(request.Status)">{{
                        request.Status
                      }}</span>
                    </div>
                    <p class="text-xs text-gray-500">
                      Dikirim pada
                      {{ new Date(request.CreatedAt || request.created_at).toLocaleDateString() }}
                    </p>
                  </div>
                </div>
                <div v-if="request.Status === 'pending'" class="flex gap-2">
                  <BaseButton
                    size="sm"
                    variant="danger"
                    @click="openRejectModal(request.ID || request.id, getStudentName(request))"
                    >Tolak</BaseButton
                  >
                  <BaseButton
                    size="sm"
                    variant="success"
                    @click="handleAccept(request.ID || request.id)"
                    >Terima</BaseButton
                  >
                </div>
              </div>
              <p
                v-if="request.Message"
                class="text-gray-700 bg-gray-50 p-3 rounded text-sm italic mt-2"
              >
                "{{ request.Message }}"
              </p>
            </div>
          </div>
        </BaseCard>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Active Mentees -->
          <BaseCard>
            <template #header>
              <h2 class="text-xl font-bold">Mentee Saya</h2>
            </template>
            <div v-if="mentoringStore.mentees.length > 0" class="space-y-4">
              <div
                v-for="req in mentoringStore.mentees"
                :key="req.ID"
                class="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-lg shadow-sm"
              >
                <div class="flex items-center gap-3">
                  <img
                    v-if="getStudentPic(req)"
                    :src="getStudentPic(req)"
                    :alt="getStudentName(req)"
                    class="w-10 h-10 rounded-full object-cover border border-gray-200"
                  />
                  <div
                    v-else
                    class="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold"
                  >
                    {{ getStudentName(req).charAt(0) }}
                  </div>
                  <div>
                    <h4 class="font-semibold text-gray-900">{{ getStudentName(req) }}</h4>
                    <p class="text-xs text-gray-500">{{ getStudentMajor(req) }}</p>
                  </div>
                </div>
                <div class="flex flex-col gap-2">
                  <BaseButton
                    size="sm"
                    variant="primary"
                    @click="
                      openMentorScheduleModal(req.StudentID || req.student_id, getStudentName(req))
                    "
                    >Jadwal</BaseButton
                  >
                  <BaseButton
                    size="xs"
                    variant="secondary"
                    @click="openEndMentorshipModal(req.ID || req.id, getStudentName(req))"
                    class="text-gray-500 hover:text-red-600 hover:bg-red-50"
                    >Akhiri Mentoring</BaseButton
                  >
                </div>
              </div>
            </div>
            <p v-else class="text-sm text-gray-500 text-center py-4">Tidak ada mentee aktif.</p>
          </BaseCard>

          <!-- Mentor Sessions -->
          <BaseCard>
            <template #header>
              <h2 class="text-xl font-bold">Sesi Saya</h2>
            </template>
            <div v-if="mentoringStore.mentorSessions.length > 0" class="space-y-4">
              <div
                v-for="session in sortedMentorSessions"
                :key="session.ID"
                class="p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <div class="flex items-center gap-2 mb-1">
                      <h4 class="font-semibold text-gray-900">{{ session.Topic }}</h4>
                      <span class="badge" :class="sessionBadgeClass(session.Status)">{{
                        session.Status
                      }}</span>
                    </div>
                    <p class="text-sm text-gray-600">
                      Dengan {{ getStudentName(session) }} •
                      {{ new Date(session.SessionDate || session.session_date).toLocaleString() }}
                    </p>
                    <div v-if="session.Notes || session.notes" class="mt-2">
                      <p
                        class="text-sm text-gray-700 bg-gray-50 p-2 rounded border-l-4 border-blue-400"
                      >
                        <span class="font-medium text-gray-600">Catatan:</span>
                        <span v-html="linkify(session.Notes || session.notes)"></span>
                      </p>
                    </div>
                  </div>
                </div>
                <div v-if="session.Status === 'scheduled'" class="flex gap-2 justify-end mt-2">
                  <BaseButton
                    size="xs"
                    variant="secondary"
                    @click="updateSessionStatus(session.ID || session.id, 'cancelled')"
                    >Batal</BaseButton
                  >
                  <BaseButton
                    size="xs"
                    variant="primary"
                    @click="handleMarkComplete(session)"
                    :disabled="new Date(session.SessionDate || session.session_date) > new Date()"
                    :title="
                      new Date(session.SessionDate || session.session_date) > new Date()
                        ? 'Tanggal sesi belum lewat'
                        : ''
                    "
                    >Tandai Selesai</BaseButton
                  >
                </div>
              </div>
            </div>
            <p v-else class="text-sm text-gray-500 text-center py-4">Tidak ada sesi terjadwal.</p>
          </BaseCard>
        </div>
      </div>

      <!-- Apply to become mentor -->
      <div
        v-else
        class="text-center py-16 px-6 bg-linear-to-br from-indigo-50 via-white to-blue-50 rounded-2xl shadow-inner border border-purple-100/50"
      >
        <div class="max-w-3xl mx-auto">
          <div
            class="w-20 h-20 bg-white rounded-2xl shadow-sm border border-purple-100 flex items-center justify-center mx-auto mb-8 transform -rotate-3 transition hover:rotate-0 duration-300"
          >
            <svg
              class="w-10 h-10 text-purple-600"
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
          </div>
          <h2 class="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Jadi Mentor
          </h2>
          <p class="text-lg text-gray-600 mb-10 leading-relaxed max-w-2xl mx-auto">
            Berbalik kepada komunitas dengan berbagi keahlian Anda. Bantu generasi lulusan
            berikutnya menavigasi karier mereka, membangun keterampilan penting, dan mencapai tujuan
            mereka.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12 text-left">
            <div
              class="bg-white p-5 rounded-xl shadow-sm border border-gray-100/80 hover:shadow-md transition-shadow"
            >
              <div
                class="text-purple-500 mb-3 bg-purple-50 w-10 h-10 rounded-lg flex items-center justify-center"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 class="font-semibold text-gray-900 mb-1">Dampak Karier</h3>
              <p class="text-sm text-gray-500 leading-snug">
                Bentuk masa depan mahasiswa ambisius dan berbalik.
              </p>
            </div>
            <div
              class="bg-white p-5 rounded-xl shadow-sm border border-gray-100/80 hover:shadow-md transition-shadow"
            >
              <div
                class="text-indigo-500 mb-3 bg-indigo-50 w-10 h-10 rounded-lg flex items-center justify-center"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 class="font-semibold text-gray-900 mb-1">Waktu Fleksibel</h3>
              <p class="text-sm text-gray-500 leading-snug">
                Anda memiliki kendali penuh atas jadwal dan kuota mentee.
              </p>
            </div>
            <div
              class="bg-white p-5 rounded-xl shadow-sm border border-gray-100/80 hover:shadow-md transition-shadow"
            >
              <div
                class="text-pink-500 mb-3 bg-pink-50 w-10 h-10 rounded-lg flex items-center justify-center"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 class="font-semibold text-gray-900 mb-1">Jejaring</h3>
              <p class="text-sm text-gray-500 leading-snug">
                Terhubung dengan talenta yang sangat termotivasi dan akan datang.
              </p>
            </div>
          </div>
          <router-link to="/mentoring/apply">
            <BaseButton
              variant="primary"
              size="lg"
              class="px-8 py-3 text-lg font-semibold rounded-full shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all"
              >Mulai Perjalanan Mentoring Anda</BaseButton
            >
          </router-link>
        </div>
      </div>
    </div>

    <!-- Modals -->

    <!-- Schedule Session Modal (Student) -->
    <BaseModal v-model="showStudentScheduleModal">
      <template #title>Jadwalkan Sesi dengan {{ scheduleTargetName }}</template>
      <form @submit.prevent="submitStudentSession" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Topik *</label>
          <input v-model="sessionForm.topic" type="text" class="input" required />
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal *</label>
            <input v-model="sessionForm.date" type="date" class="input" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Waktu *</label>
            <input v-model="sessionForm.time" type="time" class="input" required />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
          <textarea v-model="sessionForm.notes" class="input" rows="3"></textarea>
        </div>
        <div class="flex justify-end gap-3 mt-6">
          <BaseButton type="button" variant="secondary" @click="showStudentScheduleModal = false"
            >Batal</BaseButton
          >
          <BaseButton type="submit" variant="primary" :loading="sessionSubmitting"
            >Jadwalkan</BaseButton
          >
          >
        </div>
      </form>
    </BaseModal>

    <!-- Schedule Session Modal (Mentor) -->
    <BaseModal v-model="showMentorScheduleModal">
      <template #title>Jadwalkan Sesi dengan {{ scheduleTargetName }}</template>
      <form @submit.prevent="submitMentorSession" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Topik *</label>
          <input v-model="sessionForm.topic" type="text" class="input" required />
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal *</label>
            <input v-model="sessionForm.date" type="date" class="input" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Waktu *</label>
            <input v-model="sessionForm.time" type="time" class="input" required />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
          <textarea v-model="sessionForm.notes" class="input" rows="3"></textarea>
        </div>
        <div class="flex justify-end gap-3 mt-6">
          <BaseButton type="button" variant="secondary" @click="showMentorScheduleModal = false"
            >Batal</BaseButton
          >
          <BaseButton type="submit" variant="primary" :loading="sessionSubmitting"
            >Jadwalkan</BaseButton
          >
          >
        </div>
      </form>
    </BaseModal>

    <!-- Decline Request Modal -->
    <BaseModal v-model="showDeclineModal">
      <template #title>Tolak Permintaan dari {{ targetStudentName }}</template>
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Alasan Penolakan</label>
          <textarea
            v-model="declineReason"
            rows="4"
            class="input"
            placeholder="Penjelasan singkat opsional"
            required
          ></textarea>
        </div>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showDeclineModal = false">Batal</BaseButton>
        <BaseButton variant="danger" @click="submitDecline" :loading="actionLoading"
          >Konfirmasi Tolak</BaseButton
        >
      </template>
    </BaseModal>

    <!-- End Mentorship Modal -->
    <BaseModal v-model="showEndMentorshipModal">
      <template #title>Akhiri Mentoring dengan {{ targetStudentName }}</template>
      <div class="space-y-4">
        <p class="text-sm text-gray-600">
          Ini akan mengakhiri mentoring aktif Anda dengan mahasiswa ini. Sesi terjadwal yang akan
          datang akan otomatis dibatalkan.
        </p>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Alasan (Opsional)</label>
          <textarea
            v-model="endReason"
            rows="4"
            class="input"
            placeholder="mis. Program selesai, tujuan tercapai..."
          ></textarea>
        </div>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showEndMentorshipModal = false">Batal</BaseButton>
        <BaseButton variant="danger" @click="submitEndMentorship" :loading="actionLoading"
          >Konfirmasi Akhiri Mentoring</BaseButton
        >
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMentoringStore } from '@/stores/mentoring'
import { linkify } from '@/utils/linkify.js'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { showAlert } from '@/utils/alert.js'

const router = useRouter()
const authStore = useAuthStore()
const mentoringStore = useMentoringStore()

onMounted(async () => {
  if (authStore.user?.role === 'student') {
    await Promise.all([
      mentoringStore.fetchMyApprovedMentors(),
      mentoringStore.fetchMyRequests(),
      mentoringStore.fetchStudentSessions(),
    ])
  } else if (authStore.user?.role === 'alumni') {
    await mentoringStore.fetchMentorProfile()
    if (mentoringStore.myMentorProfile?.MentorQuota) {
      await Promise.all([
        mentoringStore.fetchIncomingRequests(),
        mentoringStore.fetchMentees(),
        mentoringStore.fetchMentorSessions(),
      ])
    }
  }
})

// --- Shared Utilities ---
const getMentorName = (req) =>
  req.Mentor?.Name || req.mentor?.name || req.mentor_name || req.mentorName || 'Mentor'
const getMentorPic = (req) =>
  req.Mentor?.Profile?.ProfilePicture || req.mentor?.profile?.profile_picture || null
const getMentorPosition = (req) =>
  req.Mentor?.Profile?.Position || req.mentor?.profile?.position || 'Mentor'
const getMentorCompany = (req) =>
  req.Mentor?.Profile?.CompanyName || req.mentor?.profile?.company_name || ''

const getStudentName = (req) =>
  req.Student?.Name || req.student?.name || req.student_name || req.studentName || 'Student'
const getStudentPic = (req) =>
  req.Student?.Profile?.ProfilePicture || req.student?.profile?.profile_picture || null
const getStudentMajor = (req) =>
  req.Student?.Profile?.Major || req.student?.profile?.major || 'Student'

const requestBadgeClass = (status) => {
  return {
    'badge-warning': status === 'pending',
    'badge-success': status === 'approved',
    'badge-danger': status === 'rejected',
    'bg-gray-100 text-gray-800': status === 'withdrawn',
  }
}

const sessionBadgeClass = (status) => {
  return {
    'badge-primary': status === 'scheduled',
    'badge-success': status === 'completed',
    'bg-gray-100 text-gray-800': status === 'cancelled',
  }
}

// --- Student View Logic ---
const sortedStudentSessions = computed(() => {
  return [...mentoringStore.studentSessions].sort(
    (a, b) => new Date(a.SessionDate) - new Date(b.SessionDate),
  )
})

const handleWithdrawRequest = async (id) => {
  if (!confirm('Apakah Anda yakin ingin menarik permintaan ini?')) return
  try {
    await mentoringStore.withdrawRequest(id)
  } catch (e) {
    showAlert(e.message || 'Gagal menarik permintaan', 'Error')
  }
}

const showStudentScheduleModal = ref(false)
const scheduleTargetId = ref(null)
const scheduleTargetName = ref('')
const sessionForm = reactive({ topic: '', date: '', time: '', notes: '' })
const sessionSubmitting = ref(false)

const openStudentScheduleModal = (mentorId, mentorName) => {
  scheduleTargetId.value = mentorId
  scheduleTargetName.value = mentorName
  sessionForm.topic = ''
  sessionForm.date = ''
  sessionForm.time = ''
  sessionForm.notes = ''
  showStudentScheduleModal.value = true
}

const submitStudentSession = async () => {
  sessionSubmitting.value = true
  try {
    // Combine date and time into a single datetime string
    let sessionDateTime = null
    if (sessionForm.date && sessionForm.time) {
      const date = new Date(sessionForm.date)
      const [hours, minutes] = sessionForm.time.split(':').map(Number)
      date.setHours(hours, minutes, 0, 0)
      sessionDateTime = date.toISOString()
    }

    await mentoringStore.createStudentSession({
      mentor_id: scheduleTargetId.value,
      topic: sessionForm.topic,
      session_date: sessionDateTime,
      notes: sessionForm.notes,
    })
    showStudentScheduleModal.value = false
  } catch (e) {
    showAlert(e.message || 'Gagal menjadwalkan sesi', 'Error')
  } finally {
    sessionSubmitting.value = false
  }
}

// --- Alumni (Mentor) View Logic ---
const activeMenteesCount = computed(() => mentoringStore.mentees.length)
const pendingRequestsCount = computed(
  () => mentoringStore.incomingRequests.filter((r) => r.Status === 'pending').length,
)

const sortedIncomingRequests = computed(() => {
  return [...mentoringStore.incomingRequests].sort((a, b) => {
    if (a.Status === 'pending' && b.Status !== 'pending') return -1
    if (a.Status !== 'pending' && b.Status === 'pending') return 1
    return new Date(b.CreatedAt) - new Date(a.CreatedAt)
  })
})

const sortedMentorSessions = computed(() => {
  return [...mentoringStore.mentorSessions].sort((a, b) => {
    if (a.Status === 'scheduled' && b.Status !== 'scheduled') return -1
    if (a.Status !== 'scheduled' && b.Status === 'scheduled') return 1
    return new Date(a.SessionDate || a.session_date) - new Date(b.SessionDate || b.session_date)
  })
})

const actionLoading = ref(false)

const handleAccept = async (id) => {
  try {
    actionLoading.value = true
    await mentoringStore.approveRequest(id)
  } catch (e) {
    if (e.message?.includes('409') || e.status === 409) {
      showAlert('Slot sudah terambil, silakan refresh atau periksa kuota.', 'Warning')
    } else {
      showAlert(e.message || 'Gagal menyetujui permintaan', 'Error')
    }
  } finally {
    actionLoading.value = false
  }
}

const showDeclineModal = ref(false)
const declineTargetId = ref(null)
const targetStudentName = ref('')
const declineReason = ref('')

const openRejectModal = (id, name) => {
  declineTargetId.value = id
  targetStudentName.value = name
  declineReason.value = ''
  showDeclineModal.value = true
}

const submitDecline = async () => {
  if (!declineReason.value) {
    showAlert('Harap berikan alasan', 'Warning')
    return
  }
  try {
    actionLoading.value = true
    await mentoringStore.rejectRequest(declineTargetId.value, declineReason.value)
    showDeclineModal.value = false
  } catch (e) {
    showAlert(e.message || 'Gagal menolak permintaan', 'Error')
  } finally {
    actionLoading.value = false
  }
}

const showEndMentorshipModal = ref(false)
const endMentorshipTargetId = ref(null)
const endReason = ref('')

const openEndMentorshipModal = (id, name) => {
  endMentorshipTargetId.value = id
  targetStudentName.value = name
  endReason.value = ''
  showEndMentorshipModal.value = true
}

const submitEndMentorship = async () => {
  try {
    actionLoading.value = true
    await mentoringStore.endMentorship(endMentorshipTargetId.value, endReason.value)
    showEndMentorshipModal.value = false
  } catch (e) {
    showAlert(e.message || 'Gagal mengakhiri mentoring', 'Error')
  } finally {
    actionLoading.value = false
  }
}

const handleUnregister = async () => {
  if (activeMenteesCount.value > 0) return
  if (!confirm('Apakah Anda yakin ingin berhenti menjadi mentor?')) return
  try {
    await mentoringStore.unregisterAsMentor()
  } catch (e) {
    showAlert(e.message || 'Gagal berhenti mendaftar', 'Error')
  }
}

const showMentorScheduleModal = ref(false)

const openMentorScheduleModal = (studentId, studentName) => {
  scheduleTargetId.value = studentId
  scheduleTargetName.value = studentName
  sessionForm.topic = ''
  sessionForm.date = ''
  sessionForm.time = ''
  sessionForm.notes = ''
  showMentorScheduleModal.value = true
}

const submitMentorSession = async () => {
  sessionSubmitting.value = true
  try {
    // Combine date and time into a single datetime string
    let sessionDateTime = null
    if (sessionForm.date && sessionForm.time) {
      const date = new Date(sessionForm.date)
      const [hours, minutes] = sessionForm.time.split(':').map(Number)
      date.setHours(hours, minutes, 0, 0)
      sessionDateTime = date.toISOString()
    }

    await mentoringStore.createSession({
      student_id: scheduleTargetId.value,
      topic: sessionForm.topic,
      session_date: sessionDateTime,
      notes: sessionForm.notes,
    })
    showMentorScheduleModal.value = false
  } catch (e) {
    showAlert(e.message || 'Gagal menjadwalkan sesi', 'Error')
  } finally {
    sessionSubmitting.value = false
  }
}

const updateSessionStatus = async (id, status) => {
  if (!confirm(`Tandai sesi sebagai ${status}?`)) return
  try {
    await mentoringStore.updateSession(id, { status })
  } catch (e) {
    showAlert(e.message || 'Gagal memperbarui sesi', 'Error')
  }
}

const handleMarkComplete = (session) => {
  if (new Date(session.SessionDate || session.session_date) > new Date()) {
    showAlert('Tidak dapat menyelesaikan sesi sebelum waktu terjadwalnya.', 'Warning')
    return
  }
  updateSessionStatus(session.ID || session.id, 'completed')
}
</script>
