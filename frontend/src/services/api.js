import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor - handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──
export const authApi = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  profile:  ()     => api.get('/auth/profile'),
};

// ── Questions ──
export const questionApi = {
  getAll:       (params) => api.get('/questions', { params }),
  getById:      (id)     => api.get(`/questions/${id}`),
  create:       (data)   => api.post('/questions', data),
  update:       (id, d)  => api.put(`/questions/${id}`, d),
  delete:       (id)     => api.delete(`/questions/${id}`),
  search:       (q)      => api.get('/questions/search', { params: { q } }),
  getSimilar:   (id)     => api.get(`/questions/${id}/similar`),
  predictTags:  (text)   => api.post('/questions/predict-tags', { text }),
  vote:         (id, v)  => api.post(`/questions/${id}/vote`, { vote: v }),
};

// ── Answers ──
export const answerApi = {
  getByQuestion:  (qid)       => api.get(`/answers/question/${qid}`),
  create:         (data)      => api.post('/answers', data),
  update:         (id, data)  => api.put(`/answers/${id}`, data),
  delete:         (id)        => api.delete(`/answers/${id}`),
  accept:         (id)        => api.post(`/answers/${id}/accept`),
  vote:           (id, v)     => api.post(`/answers/${id}/vote`, { vote: v }),
  getAiSuggestion: (qid)      => api.post(`/answers/ai-suggest`, { questionId: qid }),
  enhance:        (text)      => api.post('/answers/enhance', { text }),
  summarize:      (text)      => api.post('/answers/summarize', { text }),
};

// ── Chat ──
export const chatApi = {
  getRooms:    ()        => api.get('/chat/rooms'),
  getMessages: (roomId)  => api.get(`/chat/rooms/${roomId}/messages`),
  createRoom:  (data)    => api.post('/chat/rooms', data),
};

// ── Admin ──
export const adminApi = {
  getStats:         ()      => api.get('/admin/stats'),
  getUsers:         ()      => api.get('/admin/users'),
  updateUserRole:   (id, r) => api.put(`/admin/users/${id}/role`, { role: r }),
  getFlaggedContent:()      => api.get('/admin/flagged'),
  moderateContent:  (id, a) => api.post(`/admin/moderate/${id}`, { action: a }),
  getTrending:      ()      => api.get('/admin/trending'),
};

// ── Notifications ──
export const notifApi = {
  getAll:   () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};
