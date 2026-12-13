import React, {useEffect, useState} from 'react';
import StatisticsComponent from "../../components/StatisticsComponent/StatisticsComponent";
import {useNavigate, useSearchParams} from "react-router-dom";
import ManagersComponent from "../../components/ManagersComponents/ManagersComponent";
import PaginationComponent from "../../components/PaginationComponent/PaginationComponent";
import {adminService} from "../../services/adminService";
import CreateManagerComponent from "../../components/CreateManagerComponent/CreateManagerComponent";
import './AdminPage.css'

const AdminPage = () => {
    const [stats, setStats] = useState(null)
    const navigate = useNavigate();
    const [managers, setManagers] = useState([])
    const [searchParams, setSearchParams] = useSearchParams();
    const [totalPages, setTotalPages] = useState(1)
    const [refreshKey, setRefreshKey] = useState(0)
    const currentPage = Number(searchParams.get('page')) || 1
    const [isCreateOpen, setIsCreateOpen] = useState(false)

    useEffect(() => {
        adminService.getStatistics().then(({data}) => setStats(data))
            .catch((e) => console.error('Cannot load statistics', e))
    }, []);

    useEffect(() => {
        const params = Object.fromEntries(searchParams.entries())
        adminService.getManagers(params).then(({data}) => {
            setManagers(data.data)
            setTotalPages(data.total_pages)
        })
            .catch((e) => console.error('Cannot load managers', e))
    }, [searchParams.toString(), refreshKey]);

    const handlePageChange = (newPage) => {
        searchParams.set('page', newPage)
        setSearchParams(searchParams);
    };

    const handleCreated = () => {
        searchParams.set('page', 1);
        setSearchParams(searchParams);
        setRefreshKey(prev => prev + 1)
    }
    return (
        <div className='admin-page'>
            <button type="button" onClick={() => navigate('/orders')}>Orders</button>
            <p className="admin-title">Order statistic</p>
            {stats && <StatisticsComponent stats={stats}/>}
            <button onClick={() => setIsCreateOpen(true)} className="admin-create">Create</button>
            {isCreateOpen && <CreateManagerComponent onClose={() => setIsCreateOpen(false)} onCreated={handleCreated}/>}
            <ManagersComponent managers={managers} onChanged={() => setRefreshKey(prev => prev + 1)}/>
            <PaginationComponent currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange}/>
        </div>
    );
};

export default AdminPage;