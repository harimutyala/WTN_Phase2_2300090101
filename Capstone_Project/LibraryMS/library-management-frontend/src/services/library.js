// One function per REST endpoint, so pages never build URLs themselves.
import api, { data } from './api'

export const authApi = {
  login: (body) => data(api.post('/auth/login', body)),
  register: (body) => data(api.post('/auth/register', body)),
}

export const bookApi = {
  list: (params) => data(api.get('/books', { params })),
  get: (id) => data(api.get(`/books/${id}`)),
  create: (body) => data(api.post('/books', body)),
  update: (id, body) => data(api.put(`/books/${id}`, body)),
  remove: (id) => data(api.delete(`/books/${id}`)),
  uploadCover: (id, file) => {
    const form = new FormData()
    form.append('file', file)
    return data(api.post(`/books/${id}/cover`, form))
  },
}

export const categoryApi = {
  list: () => data(api.get('/categories')),
  create: (body) => data(api.post('/categories', body)),
  remove: (id) => data(api.delete(`/categories/${id}`)),
}

export const userApi = {
  me: () => data(api.get('/users/me')),
  updateMe: (body) => data(api.put('/users/me', body)),
  changePassword: (body) => data(api.put('/users/me/password', body)),
  list: (params) => data(api.get('/users', { params })),
  get: (id) => data(api.get(`/users/${id}`)),
  create: (body) => data(api.post('/users', body)),
  update: (id, body) => data(api.put(`/users/${id}`, body)),
  remove: (id) => data(api.delete(`/users/${id}`)),
}

export const issueApi = {
  list: (params) => data(api.get('/issues', { params })),
  forStudent: (studentId, params) => data(api.get(`/issues/student/${studentId}`, { params })),
  issue: (body) => data(api.post('/issues', body)),
  return: (id, remarks) => data(api.put(`/issues/${id}/return`, { remarks })),
}

export const reservationApi = {
  list: (params) => data(api.get('/reservations', { params })),
  create: (body) => data(api.post('/reservations', body)),
  cancel: (id) => data(api.put(`/reservations/${id}/cancel`)),
}

export const fineApi = {
  list: (params) => data(api.get('/fines', { params })),
  pay: (id) => data(api.put(`/fines/${id}/pay`)),
}

export const dashboardApi = {
  admin: () => data(api.get('/dashboard/admin')),
  librarian: () => data(api.get('/dashboard/librarian')),
  student: () => data(api.get('/dashboard/student')),
}

export const notificationApi = {
  inbox: () => data(api.get('/notifications')),
  readAll: () => data(api.put('/notifications/read-all')),
}

export const reportApi = {
  preview: (type, params) => data(api.get(`/reports/${type}`, { params })),
  async download(type, format, params) {
    const blob = await data(api.get(`/reports/${type}`, { params: { ...params, format }, responseType: 'blob' }))
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${type}-report.${format}`
    link.click()
    URL.revokeObjectURL(link.href)
  },
}
