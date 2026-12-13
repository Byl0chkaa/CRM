import React, {useEffect, useState} from 'react';
import {ordersService} from "../../services/ordersService";
import {COURSES, FORMATS, TYPES, STATUSES} from "../../constants/options";
import './EditOrderModal.css'

const TEXT_FIELDS = ['name', 'surname', 'email', 'phone'];
const SELECT_FIELDS = ['group', 'status', 'course', 'course_format', 'course_type'];
const NUMBER_FIELDS = ['age', 'sum', 'alreadyPaid'];

const buildPayload = (form) => {
    const payload = {};
    TEXT_FIELDS.forEach(key => {
        const value = String(form[key]).trim();
        payload[key] = value === '' ? null : value;
    });
    SELECT_FIELDS.forEach(key => {
        payload[key] = form[key] === '' ? null : form[key];
    });
    NUMBER_FIELDS.forEach(key => {
        payload[key] = form[key] === '' ? null : Number(form[key]);
    });
    return payload;
};

const EditOrderModal = ({order, onClose, onSaved}) => {
    const [form, setForm] = useState(() => ({
        group: order.group ?? '',
        status: order.status ?? '',
        name: order.name ?? '',
        sum: order.sum ?? '',
        surname: order.surname ?? '',
        alreadyPaid: order.alreadyPaid ?? '',
        email: order.email ?? '',
        course: order.course ?? '',
        phone: order.phone ?? '',
        course_format: order.course_format ?? '',
        age: order.age ?? '',
        course_type: order.course_type ?? '',
    }));
    const [groups, setGroups] = useState([]);
    const [sending, setSending] = useState(false);
    const [errors, setErrors] = useState({});
    const [showAddGroup, setShowAddGroup] = useState(false);
    const [newGroup, setNewGroup] = useState('');
    const [groupError, setGroupError] = useState(null);

    useEffect(() => {
        ordersService.getGroups()
            .then(({data}) => setGroups(data.data))
            .catch((e) => console.error('Cannot load groups', e));
    }, []);

    const handleChange = (e) => {
        const {name, value} = e.target;
        setForm(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSending(true);
        try {
            const {data} = await ordersService.editOrder(order.id, buildPayload(form));
            onSaved(data);
            onClose();
        } catch (err) {
            const errorData = err.response?.data;
            if (Array.isArray(errorData)) {
                setErrors({detail: errorData[0]});
            } else if (errorData && typeof errorData === 'object') {
                setErrors(errorData);
            } else {
                setErrors({detail: 'Cannot save order'});
            }
        } finally {
            setSending(false);
        }
    };

    const handleAddGroup = async () => {
        const name = newGroup.trim();
        if (!name) {
            setGroupError('Cannot be empty');
            return;
        }
        setGroupError(null);
        try {
            const {data} = await ordersService.addGroup(name);
            setGroups(prev => [...prev, data]);
            setForm(prev => ({...prev, group: data.group_name}));
            setNewGroup('');
            setShowAddGroup(false);
        } catch (err) {
            const errorData = err.response?.data;
            setGroupError(errorData?.group_name?.[0] || errorData?.detail || 'Cannot create group');
        }
    };

    const fieldError = (name) => {
        const value = errors[name];
        if (!value) return null;
        return <p className="error">{Array.isArray(value) ? value[0] : value}</p>;
    };

    return (
        <div className="modal-overlay">
            <div className="modal">
                <form className="edit-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label>Group
                            <select name="group" value={form.group} onChange={handleChange}>
                                <option value="">—</option>
                                {groups.map(g => (
                                    <option key={g.id} value={g.group_name}>{g.group_name}</option>
                                ))}
                            </select>
                        </label>
                        {fieldError('group')}
                        <button type="button" className="add-group-btn"
                                onClick={() => setShowAddGroup(prev => !prev)}>Add group
                        </button>
                        {showAddGroup && (
                            <div className="add-group-box">
                                <input
                                    type="text"
                                    value={newGroup}
                                    onChange={e => setNewGroup(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleAddGroup();
                                        }
                                    }}
                                />
                                <button type="button" onClick={handleAddGroup}>Create</button>
                                {groupError && <p className="error">{groupError}</p>}
                            </div>
                        )}
                    </div>

                    <div className="form-field">
                        <label>Status
                            <select name="status" value={form.status} onChange={handleChange}>
                                <option value="">—</option>
                                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </label>
                        {fieldError('status')}
                    </div>

                    <div className="form-field">
                        <label>Name
                            <input type="text" name="name" value={form.name} onChange={handleChange}/>
                        </label>
                        {fieldError('name')}
                    </div>

                    <div className="form-field">
                        <label>Sum
                            <input type="number" min="0" name="sum" value={form.sum} onChange={handleChange}/>
                        </label>
                        {fieldError('sum')}
                    </div>

                    <div className="form-field">
                        <label>Surname
                            <input type="text" name="surname" value={form.surname} onChange={handleChange}/>
                        </label>
                        {fieldError('surname')}
                    </div>

                    <div className="form-field">
                        <label>Already paid
                            <input type="number" min="0" name="alreadyPaid" value={form.alreadyPaid}
                                   onChange={handleChange}/>
                        </label>
                        {fieldError('alreadyPaid')}
                    </div>

                    <div className="form-field">
                        <label>Email
                            <input type="email" name="email" value={form.email} onChange={handleChange}/>
                        </label>
                        {fieldError('email')}
                    </div>

                    <div className="form-field">
                        <label>Course
                            <select name="course" value={form.course} onChange={handleChange}>
                                <option value="">—</option>
                                {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </label>
                        {fieldError('course')}
                    </div>

                    <div className="form-field">
                        <label>Phone
                            <input type="text" name="phone" value={form.phone} onChange={handleChange}/>
                        </label>
                        {fieldError('phone')}
                    </div>

                    <div className="form-field">
                        <label>Course format
                            <select name="course_format" value={form.course_format} onChange={handleChange}>
                                <option value="">—</option>
                                {FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </label>
                        {fieldError('course_format')}
                    </div>

                    <div className="form-field">
                        <label>Age
                            <input type="number" min="0" name="age" value={form.age} onChange={handleChange}/>
                        </label>
                        {fieldError('age')}
                    </div>

                    <div className="form-field">
                        <label>Course type
                            <select name="course_type" value={form.course_type} onChange={handleChange}>
                                <option value="">—</option>
                                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </label>
                        {fieldError('course_type')}
                    </div>

                    {errors.detail && <p className="error">{errors.detail}</p>}

                    <div className="edit-form-actions">
                        <button type="button" onClick={onClose}>Close</button>
                        <button type="submit" disabled={sending}>Submit</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditOrderModal;