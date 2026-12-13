import React from 'react';
import {Navigate, Outlet} from "react-router-dom";

const AuthGuard = () => {
    const token = localStorage.getItem('access');

    if (!token) {
        return <Navigate replace to="/login"/>;
    }

    return <Outlet/>;
};
export default AuthGuard;