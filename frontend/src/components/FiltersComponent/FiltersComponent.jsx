import React, {useEffect, useState, useRef} from 'react';
import {useSearchParams} from "react-router-dom";
import {ordersService} from "../../services/ordersService";
import {COURSES, FORMATS, TYPES, STATUSES} from "../../constants/options";
import './FiltersComponent.css';

const FILTER_KEYS = [
    'name', 'surname', 'email', 'phone', 'age', 'course',
    'course_format', 'course_type', 'status', 'group', 'start_date', 'end_date', 'filter_my'
];

const EMPTY_VALUES = Object.fromEntries(FILTER_KEYS.map(key => [key, '']));

const FiltersComponent = ({onRefresh}) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const searchParamsRef = useRef(searchParams);
    searchParamsRef.current = searchParams;
    const [value, setValue] = useState(() =>
        Object.fromEntries(FILTER_KEYS.map(key => [key, searchParams.get(key) || '']))
    );
    const [groups, setGroups] = useState([]);

    useEffect(() => {
        ordersService.getGroups()
            .then(({data}) => setGroups(data.data))
            .catch(e => console.error('Cannot load groups', e));
    }, []);

    useEffect(() => {
        const timeout = setTimeout(() => {
            const current = searchParamsRef.current;
            const next = new URLSearchParams(current);

            FILTER_KEYS.forEach(key => {
                if (!value[key]) {
                    next.delete(key);
                } else {
                    next.set(key, value[key]);
                }
            });

            if (next.toString() === current.toString()) {
                return;
            }
            next.set('page', '1');
            setSearchParams(next);
        }, 500);

        return () => clearTimeout(timeout);
    }, [value, setSearchParams]);

    const handleChange = (e) => {
        const {name, value: fieldValue, type, checked} = e.target;

        let newValue = fieldValue;
        if (type === 'checkbox') {
            newValue = checked ? 'true' : '';
        }

        setValue(prev => ({...prev, [name]: newValue}));
    };

    const handleReset = () => {
        setValue(EMPTY_VALUES);
        setSearchParams(new URLSearchParams());
        onRefresh();
    };
    const handleExportClick = async () => {
        try {
            const paramsObj = Object.fromEntries(searchParams.entries());
            delete paramsObj.page

            const {data} = await ordersService.getExport(paramsObj)
            const blob = new Blob([data], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
            const url = URL.createObjectURL(blob)

            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', 'orders.xlsx')
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (e) {
            console.error('Cannot upload the orders', e);
        }
    }

    return (
        <div className="filters">
            <div className="filters-grid">
                <input type="text" name="name" placeholder="Name" value={value.name} onChange={handleChange}/>
                <input type="text" name="surname" placeholder="Surname" value={value.surname} onChange={handleChange}/>
                <input type="text" name="email" placeholder="Email" value={value.email} onChange={handleChange}/>
                <input type="text" name="phone" placeholder="Phone" value={value.phone} onChange={handleChange}/>
                <input type="number" name="age" placeholder="Age" value={value.age} onChange={handleChange}/>

                <select name="course" value={value.course} onChange={handleChange}>
                    <option value="">All courses</option>
                    {COURSES.map(item => <option key={item} value={item}>{item}</option>)}
                </select>

                <select name="course_format" value={value.course_format} onChange={handleChange}>
                    <option value="">All formats</option>
                    {FORMATS.map(item => <option key={item} value={item}>{item}</option>)}
                </select>

                <select name="course_type" value={value.course_type} onChange={handleChange}>
                    <option value="">All types</option>
                    {TYPES.map(item => <option key={item} value={item}>{item}</option>)}
                </select>

                <select name="status" value={value.status} onChange={handleChange}>
                    <option value="">All statuses</option>
                    {STATUSES.map(item => <option key={item} value={item}>{item}</option>)}
                </select>

                <select name="group" value={value.group} onChange={handleChange}>
                    <option value="">All groups</option>
                    {groups.map(item => <option key={item.id} value={item.group_name}>{item.group_name}</option>)}
                </select>

                <input
                    type={value.start_date ? 'date' : 'text'}
                    placeholder="Start date"
                    name="start_date"
                    value={value.start_date}
                    onFocus={(e) => (e.target.type = 'date')}
                    onBlur={(e) => {
                        if (!e.target.value) e.target.type = 'text';
                    }}
                    onChange={handleChange}
                />

                <input
                    type={value.end_date ? 'date' : 'text'}
                    placeholder="End date"
                    name="end_date"
                    value={value.end_date}
                    onFocus={(e) => (e.target.type = 'date')}
                    onBlur={(e) => {
                        if (!e.target.value) e.target.type = 'text';
                    }}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-actions">
                <label className="filters-checkbox">
                    <input
                        type="checkbox"
                        name="filter_my"
                        checked={value.filter_my === 'true'}
                        onChange={handleChange}
                    />
                    <span>My</span>
                </label>

                <button type="button" className="filters-btn" title="Reset filters" onClick={handleReset}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24" fill="none"
                         stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 11a8.1 8.1 0 0 0-15.5-2m-.5-4v4h4"/>
                        <path d="M4 13a8.1 8.1 0 0 0 15.5 2"/>
                    </svg>
                </button>
                <button type='button' className="filters-btn" onClick={handleExportClick}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24" fill="#ffffff">
                        <path fillRule="evenodd" clipRule="evenodd"
                              d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V8h4.5L13 3.5zM9.2 12l1.8 2.6L12.8 12h1.7l-2.6 3.5 2.7 3.5h-1.7l-1.9-2.6-1.9 2.6H7.4l2.7-3.5L7.5 12h1.7z"/>
                    </svg>

                </button>
            </div>
        </div>
    );
};

export default FiltersComponent;