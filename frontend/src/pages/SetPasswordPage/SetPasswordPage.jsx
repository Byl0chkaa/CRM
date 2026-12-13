import React, {useState} from 'react';
import {useNavigate, useParams} from "react-router-dom";
import {authService} from "../../services/authService";
import './SetPasswordPage.css'

const SetPasswordPage = ({mode}) => {
    const {token} = useParams();
    const [form, setForm] = useState({password: '', confirm_password: ''})
    const [errors, setErrors] = useState({})
    const [sending, setSending] = useState(false)
    const navigate = useNavigate();

    const handleChange = (e) => {
        const {name, value} = e.target;
        setForm(prev => ({...prev, [name]: value}));
    };

    const fieldError = (name) => {
        const value = errors[name];
        if (!value) return null;
        return <p className="error-message">{Array.isArray(value) ? value[0] : value}</p>;
    };

    const handleSubmit = async (e) => {
        e.preventDefault()
        setErrors({})

        if (form.password !== form.confirm_password) {
            setErrors({confirm_password: 'Passwords do not match'});
            return;
        }

        setSending(true);

        try {
            if (mode === 'activate') {
                await authService.activateUser(token, form);
                navigate('/login')

            } else if (mode === 'recovery') {
                await authService.recoverPassword(token, form);
                navigate('/login')

            }
        } catch (err) {
            const errorData = err?.response?.data;

            if (Array.isArray(errorData)) {
                setErrors({detail: errorData[0]});
            } else if (errorData && typeof errorData === 'object') {
                setErrors(errorData);
            } else {
                setErrors({detail: 'Something went wrong'});
            }
        } finally {
            setSending(false)
        }
    }

    return (
        <div className="set-password-page-container">
            <form onSubmit={handleSubmit}>
                <div className="form-data">
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        disabled={sending}
                    />
                    {fieldError('password')}

                    <label htmlFor="confirm_password">Confirm Password</label>
                    <input
                        id="confirm_password"
                        type="password"
                        name="confirm_password"
                        placeholder="Confirm Password"
                        value={form.confirm_password}
                        onChange={handleChange}
                        disabled={sending}
                    />
                    {fieldError('confirm_password')}

                    {errors.detail && <p className="error-message">{errors.detail}</p>}
                    {fieldError('non_field_errors')}

                    <button type="submit" disabled={sending}>
                        {mode === 'activate' ? 'Activate' : 'Set password'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SetPasswordPage;