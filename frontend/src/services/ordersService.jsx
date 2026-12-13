import {apiService} from "./apiService";
import {urls} from "../constants/urls";

export const ordersService = {
    getAll: async (params) => {
        return await apiService.get(urls.orders, {params});
    },
    getGroups: async () => {
    return await apiService.get(urls.groups, {params: {size: 50}});
    },
    getExport: async (params) => {
        return await apiService.get(urls.export, {params, responseType: 'blob'});
    },
    getComments: async (id) => {
        return await apiService.get(urls.comments(id))
    },
    addComment: async (id, message) =>{
        return await apiService.post(urls.comments(id), {message})
    },
    editOrder: async (id, payload) => {
        return await apiService.patch(urls.edit(id), payload)
    },
    addGroup: async (groupName) => {
        return await apiService.post(urls.groups, {group_name: groupName})
    },

}