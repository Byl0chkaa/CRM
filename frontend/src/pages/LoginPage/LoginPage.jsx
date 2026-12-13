import React, {useState} from 'react';
import {useForm} from "react-hook-form";
import {useNavigate} from "react-router-dom"
import {authService} from "../../services/authService";
import './LoginPage.css'

const LoginPage = () => {
    const {register, handleSubmit} = useForm();
    const navigate = useNavigate();
    const [error, setError] = useState(null)
    const onSubmit = async (user) => {
        setError(null)
        try {
            await authService.login(user)
            navigate('/orders')
        }
        catch (e) {
            setError(e?.response?.data?.detail || 'Login error')
        }
    }
    return (
        <div className="login-page-container">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className={'form-data'}>
                    <label htmlFor="">Email</label>
                    <input type="text" placeholder={'Email'} {...register('email')}/>
                    <label htmlFor="">Password</label>
                    <input type="password" placeholder={'Password'} {...register('password')}/>
                    <p className="error-message">{error}</p>
                    <button>LOGIN</button>
                </div>
            </form>
        </div>
    );
};

export default LoginPage;