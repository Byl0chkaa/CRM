import React, {useState} from 'react';
import {adminService} from "../../services/adminService";
import './CreateManagerComponent.css'

const CreateManagerComponent = ({onClose, onCreated}) => {
    const [form, setForm] = useState({email: '', name: '', surname: ''})
    const [errors, setErrors] = useState({})
    const [sending, setSending] = useState(false)

    const handleChange = (e) => {
        const {name, value} = e.target;
        setForm(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSending(true);
        try {
            const {data} = await adminService.createManager(form);
            onCreated(data);
            onClose();
        } catch (err) {
            const errorData = err.response?.data;
            if (Array.isArray(errorData)) {
                setErrors({detail: errorData[0]});
            } else if (errorData && typeof errorData === 'object') {
                setErrors(errorData);
            } else {
                setErrors({detail: 'Cannot create manager'});
            }
        } finally {
            setSending(false);
        }
    };

    const fieldError = (name) => {
        const value = errors[name];
        if (!value) return null;
        return <p className="error-message">{Array.isArray(value) ? value[0] : value}</p>;
    };


    return (
   <div className="create-manager-backdrop" onClick={onClose}>
            <form className="create-manager-modal" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
                <div className="create-manager-field">
                    <label htmlFor="manager-email">Email</label>
                    <input
                        id="manager-email"
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        disabled={sending}
                    />
                    {fieldError('email')}
                </div>

                <div className="create-manager-field">
                    <label htmlFor="manager-name">Name</label>
                    <input
                        id="manager-name"
                        type="text"
                        name="name"
                        placeholder="Name"
                        value={form.name}
                        onChange={handleChange}
                        disabled={sending}
                    />
                    {fieldError('name')}
                </div>

                <div className="create-manager-field">
                    <label htmlFor="manager-surname">Surname</label>
                    <input
                        id="manager-surname"
                        type="text"
                        name="surname"
                        placeholder="Surname"
                        value={form.surname}
                        onChange={handleChange}
                        disabled={sending}
                    />
                    {fieldError('surname')}
                </div>

                {errors.detail && <p className="error-message">{errors.detail}</p>}

                <div className="create-manager-actions">
                    <button type="button" onClick={onClose} disabled={sending}>
                        Cancel
                    </button>
                    <button type="submit" disabled={sending}>
                        Create
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateManagerComponent;