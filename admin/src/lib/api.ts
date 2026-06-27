import axios from 'axios'

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api/admin`,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      window.location.href = '/login'
    }
    if (error.code === 'ERR_NETWORK') {
      localStorage.setItem('maintenance', 'true')
    }
    return Promise.reject(error)
  }
)

export default api
