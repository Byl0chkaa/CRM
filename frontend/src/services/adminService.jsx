import {apiService} from "./apiService";
import {urls} from "../constants/urls";

export const adminService = {
    getStatistics: async () => {
        return await apiService.get(urls.statistics)
    },
    getManagers: async (params) => {
        return await apiService.get(urls.managers, {params})
    },
    createManager: async (payload) => {
        return await apiService.post(urls.createManager, payload)
    },
    getRecoveryLink: async (id) => {
        return await apiService.patch(urls.recovery(id))
    },
    setManagerActive: async (id, isActive) => {
        return await apiService.patch(urls.managerStatus(id), {is_active: isActive})
    },

}