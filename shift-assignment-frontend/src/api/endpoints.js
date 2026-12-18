import api from './client.js';

/** Every backend call in one place. Pages never build URLs themselves. */

export const auth = {
  csrf: () => api.get('/auth/csrf'),                          // writes the XSRF-TOKEN cookie
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/users/me'),
};

export const users = {
  staff: () => api.get('/users/staff'),                       // MANAGER
};

export const shifts = {                                       // all MANAGER
  list: () => api.get('/shifts'),
  create: (body) => api.post('/shifts', body),                // { title, startTime, endTime }
  update: (id, body) => api.put(`/shifts/${id}`, body),
  remove: (id) => api.delete(`/shifts/${id}`),
};

export const assignments = {
  list: (staffId) => api.get('/assignments', { params: staffId ? { staffId } : undefined }), // MANAGER
  mine: () => api.get('/assignments/me'),                     // STAFF
  assign: (shiftId, staffId) => api.post('/assignments', { shiftId, staffId }), // MANAGER
  remove: (id) => api.delete(`/assignments/${id}`),           // MANAGER
};
