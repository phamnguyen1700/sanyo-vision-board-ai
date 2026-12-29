export const endpoints = {
  health: {
    live: '/health/live',
    ready: '/health/ready',
  },
  adminAuth: {
    login: '/admin/auth/login',
    logout: '/admin/auth/logout',
    me: '/admin/auth/me',
  },
  staff: {
    list: '/admin/staff',
    create: '/admin/staff',
    detail: (id: string) => `/admin/staff/${id}`,
    update: (id: string) => `/admin/staff/${id}`,
    delete: (id: string) => `/admin/staff/${id}`,
  },
  adminStats: '/admin/stats',
  adminPlayers: {
    list: '/admin/players',
    search: '/admin/players/search',
    stats: '/admin/players/stats',
  },
  imagePool: {
    stats: '/admin/image-pool/stats',
    fillStart: '/admin/image-pool/fill/start',
    fillStop: '/admin/image-pool/fill/stop',
    fillStatus: '/admin/image-pool/fill/status',
    fillSummary: '/admin/image-pool/fill/summary',
    fillResume: (runId: string) => `/admin/image-pool/fill/runs/${runId}/resume`,
  },
  publicQuestions: {
    public: '/journey/questions',
  },
  players: {
    draft: '/players/draft',
    profile: (id: string) => `/players/${id}/profile`,
    manifest: '/players/manifest',
    detail: (id: string) => `/players/${id}`,
    answer: (id: string, questionCode: string) => `/players/${id}/answers/${questionCode}`,
    finalize: (id: string) => `/players/${id}/manifest`,
    imageQueue: (id: string) => `/players/${id}/image-queue`,
    generateImage: (id: string) => `/players/${id}/images/generate`,
    customImage: (id: string) => `/players/${id}/custom-images`,
    visionBoardPresign: (id: string) => `/players/${id}/vision-board/presign`,
    visionBoardComplete: (id: string) => `/players/${id}/vision-board/complete`,
  },
  head: {
    jobs: '/head/jobs',
    status: (jobId: string) => `/head/jobs/${jobId}`,
    result: (jobId: string) => `/head/jobs/${jobId}/result`,
    itemResult: (jobId: string, index: number) => `/head/jobs/${jobId}/items/${index}/result`,
  },
  questions: {
    list: '/admin/questions',
    detail: (id: string) => `/admin/questions/${id}`,
    update: (id: string) => `/admin/questions/${id}`,
    answers: (questionId: string) => `/admin/questions/${questionId}/answers`,
    answer: (questionId: string, answerId: string) =>
      `/admin/questions/${questionId}/answers/${answerId}`,
    presignImage: (questionId: string, answerId: string) =>
      `/admin/questions/${questionId}/answers/${answerId}/image/presign`,
  },
  share: {
    visionBoardPresign: '/share/vision-board/presign',
  },
} as const
