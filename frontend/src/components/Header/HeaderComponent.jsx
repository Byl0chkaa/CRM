import React, { useEffect, useState } from 'react';
import { authService } from "../../services/authService";
import './HeaderComponent.css';
import { useNavigate } from "react-router-dom";

const HeaderComponent = () => {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        authService.getUser().then(data => setUser(data));
    }, []);

    const handleLogout = async () => {
        try {
            await authService.logout();
        } finally {
            navigate('/login');
        }
    };

    return (
        <header className="header">
            <div className="header_logo" onClick={() => navigate('/')}>Logo</div>
            <div className="header-user">
                {user && (
                    <>
                        <span>
                            {user.role === 'admin' ? 'admin' : `${user.surname} ${user.name}`}
                        </span>

                        {user.role === 'admin' && (
                            <button
                                type="button"
                                title="Admin panel"
                                onClick={() => navigate('/admin')}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5v1H4v-1z" />
                                </svg>
                            </button>
                        )}
                    </>
                )}

                <button
                    type="button"
                    title="Logout"
                    onClick={handleLogout}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 3L6 4.5v15L12 21V3z" />
                        <path d="M12 4h5v4h-1.5V5.5H12V4zm0 14.5h3.5V16H17v4h-5v-1.5z" />
                        <path d="M13 11h4.5V8.5L21 12l-3.5 3.5V13H13v-2z" />
                    </svg>
                </button>
            </div>
        </header>
    );
};

export default HeaderComponent;