import {apiService} from "./apiService";
import {baseURL, urls} from "../constants/urls";
import axios from "axios";


export const authService = {
    async login(user) {
        const {data: {access, refresh}} = await apiService.post(urls.auth.login, user);
        localStorage.setItem('access', access)
        localStorage.setItem('refresh', refresh)
    },
    async getUser() {
        const {data} = await apiService.get(urls.auth.me);
        return data
    },
    async logout() {
        const refresh = localStorage.getItem('refresh');
        try {
            await apiService.post(urls.auth.logout, refresh ? {refresh} : {});
        } finally {
            localStorage.removeItem('access');
            localStorage.removeItem('refresh');
        }
    },
    async activateUser(token, payload) {
        const {data} = await axios.patch(`${baseURL}${urls.auth.activate(token)}`, payload)
        return data
    },
    async recoverPassword(token, payload) {
        const {data} = await axios.post(`${baseURL}${urls.auth.recovery(token)}`, payload)
        return data
    }
}

