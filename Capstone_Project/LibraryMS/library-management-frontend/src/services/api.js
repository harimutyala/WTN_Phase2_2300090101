import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
export const TOKEN_KEY = 'library.token'

const api = axios.create({ baseURL: API_URL, timeout: 20000 })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // An expired or revoked token logs the user out everywhere in the app.
    if (error.response?.status === 401 && !error.config.url.startsWith('/auth/')) {
      window.dispatchEvent(new Event('library:logout'))
    }
    return Promise.reject(error)
  },
)

/** Unwraps the response body. */
export const data = (request) => request.then((response) => response.data)

export default api
