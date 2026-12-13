import React, {useEffect, useState} from 'react';
import {authService} from "../services/authService";
import {Navigate, Outlet} from "react-router-dom";

const AdminGuard = () => {
    const [user, setUser] = useState(null)
    const [error, setError] = useState(null)
    useEffect(() => {

        authService.getUser().then(user => {
            setUser(user)
        })
            .catch((e) => {
                setError(true)
                console.error('Cannot get user', e)
            })
    }, []);

    if (error) {
        return <Navigate replace to='/login'/>
    }
    if (user === null) {
        return null
    }
    if (user.role !== 'admin') {
        return <Navigate replace to='/orders'/>
    }
    return <Outlet/>
};

export default AdminGuard;