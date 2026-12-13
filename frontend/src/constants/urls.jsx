export const baseURL = '/api'
const login = '/auth/login'
const refresh = '/auth/refresh'
const logout = '/auth/logout'
const me = '/auth/me'
const orders = '/orders'
const admin = '/adminPannel'
const activate = '/auth/activate'
const recovery = '/auth/recovery'

export const urls = {
    auth: {
        login: `${login}/`,
        refresh: `${refresh}/`,
        logout: `${logout}/`,
        me: `${me}/`,
        activate: (token) => `${activate}/${token}/`,
        recovery: (token) => `${recovery}/${token}/`,

    },
    orders: `${orders}/`,
    groups: `${orders}/groups/`,
    export: `${orders}/export/`,
    comments: (id) => `${orders}/${id}/comments/`,
    edit: (id) => `${orders}/${id}/edit/`,
    statistics: `${orders}/order-statistics/`,
    managers: `${admin}/`,
    createManager: `${admin}/create/`,
    recovery: (id) => `${admin}/${id}/recovery/`,
    managerStatus: (id) => `${admin}/${id}/status/`,

};