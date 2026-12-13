import {createBrowserRouter, Navigate} from "react-router-dom"
import MainLayout from "./layouts/MainLayout";
import LoginPage from "./pages/LoginPage/LoginPage";
import OrdersPage from "./pages/OrdersPage/OrdersPage";
import AuthGuard from "./guards/AuthGuard";
import AdminGuard from "./guards/AdminGuard";
import AdminPage from "./pages/AdminPage/AdminPage";
import SetPasswordPage from "./pages/SetPasswordPage/SetPasswordPage";
import './global.css'

export const router = createBrowserRouter([
    {path: 'login', element: <LoginPage/>},
    {path: '/activate/:token', element: <SetPasswordPage mode="activate"/>},
    {path : '/recovery/:token', element: <SetPasswordPage mode="recovery"/>},
    {path: '', element: <AuthGuard/>, children: [
        {path: '', element: <MainLayout/>, children:[
                {index: true, element:<Navigate to={'orders'}/>},
                {path: 'orders', element: <OrdersPage/>},
                {path: '', element: <AdminGuard/>, children:[
                        {path: 'admin', element: <AdminPage/>}
                    ]}
            ]}
    ]}
])
