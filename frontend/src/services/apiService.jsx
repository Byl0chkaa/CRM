import axios from "axios";
import {baseURL, urls} from "../constants/urls";


export const apiService = axios.create({baseURL})

apiService.interceptors.request.use(req => {
    const token = localStorage.getItem('access');

    if (token) {
        req.headers.Authorization = `Bearer ${token}`
    }
    return req
})

let refreshPromise = null

const refreshTokens = async () => {
    const refresh = localStorage.getItem('refresh')
    if (!refresh) {
        throw new Error('Refresh token not found')
    }
    const {data} = await axios.post(`${baseURL}${urls.auth.refresh}`, {refresh})
    localStorage.setItem('access', data.access)
    if (data.refresh) {
        localStorage.setItem('refresh', data.refresh)
    }
}


apiService.interceptors.response.use(res => res, async error => {
    const originalRequest = error.config
    const isAuthUrl = originalRequest?.url === urls.auth.login || originalRequest?.url === urls.auth.refresh
    if (error.response?.status !== 401 || originalRequest._retry || isAuthUrl) {
        return Promise.reject(error)
    }
    originalRequest._retry = true

    try {
        if (!refreshPromise) {
            refreshPromise = refreshTokens().finally(() => {
                refreshPromise = null
            })
        }
        await refreshPromise
        return apiService(originalRequest)
    } catch (e) {
        localStorage.removeItem('access')
        localStorage.removeItem('refresh')
        window.location.href = '/login'
        return Promise.reject(error)
    }
})
