import React, {useEffect, useRef, useState} from 'react';
import StatisticsComponent from "../StatisticsComponent/StatisticsComponent";
import {adminService} from "../../services/adminService";
import './ManagerComponent.css'


const ManagerComponent = ({manager, onChanged}) => {
    const [message, setMessage] = useState(null)
    const [busy, setBusy] = useState(false)
    const [copyMode, setCopyMode] = useState(false);
    const timeoutRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const scheduleReset = (delay = 3000) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            setCopyMode(false);
            setMessage('');
        }, delay);
    };

    const getErrorText = (err) => {
        return err.response?.data?.error || err.response?.data?.detail || 'Something went wrong'
    }

    const handleLink = async () => {
        setMessage('');
        setBusy(true);

        try {
            const {data} = await adminService.getRecoveryLink(manager.id);
            const link = data.recovery_link;
            const fullLink = `${window.location.origin}/${link}`;

            setCopyMode(true);

            try {
                await navigator.clipboard.writeText(fullLink);
                setMessage('Link copied');
            } catch (_) {
                setMessage(fullLink);
            }
            scheduleReset(3000);
        } catch (err) {
            setCopyMode(false);
            setMessage(getErrorText(err));
        } finally {
            setBusy(false);
        }
    };

    const handleStatus = async (isActive) => {
        setMessage('')
        setBusy(true)

        try {
            await adminService.setManagerActive(manager.id, isActive)
            onChanged()
        } catch (err) {
            setMessage(getErrorText(err))
        } finally {
            setBusy(false)
        }
    }
    const primaryButtonLabel = copyMode
        ? 'Copy to clipboard'
        : manager.is_active
            ? 'Recovery password'
            : 'Activate';
    return (
        <div className="manager-card">
            <div className='manager-info'>
                <p>id: {manager.id}</p>
                <p>email: {manager.email}</p>
                <p>name: {manager.name}</p>
                <p>surname: {manager.surname}</p>
                <p>is_active: {String(manager.is_active)}</p>
                <p>last_login: {manager.last_login || 'null'}</p>
            </div>

            <div className="manager-stats">
                <StatisticsComponent stats={manager} />
            </div>

            <div className="manager-actions-col">
                <div className='manager-actions'>
                    <button type="button" disabled={busy} onClick={handleLink}>
                        {primaryButtonLabel}
                    </button>
                    <button type="button" disabled={busy} onClick={() => handleStatus(false)}>Ban</button>
                    <button type="button" disabled={busy} onClick={() => handleStatus(true)}>Unban</button>
                </div>
                {message && <p className="manager-message">{message}</p>}
            </div>
        </div>
    );
};

export default ManagerComponent;