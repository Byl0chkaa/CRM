import React, {useEffect, useState} from 'react';
import OrdersComponent from "../../components/OrdersComponents/OrdersComponent";
import PaginationComponent from "../../components/PaginationComponent/PaginationComponent";
import {ordersService} from "../../services/ordersService";
import './OrdersPage.css'
import {useSearchParams} from "react-router-dom";
import FiltersComponent from "../../components/FiltersComponent/FiltersComponent";
import {authService} from "../../services/authService";

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const [totalPages, setTotalPages] = useState(1);
    const params = Object.fromEntries(searchParams.entries())
    const [me, setMe] = useState(null)


    const currentPage = Number(searchParams.get('page')) || 1;
    const orderingParams = searchParams.get('order');
    const [refreshKey, setRefreshKey] = useState(0)
    useEffect(() => {
        ordersService.getAll(params).then(({data}) => {
            setOrders(data.data);
            setTotalPages(data.total_pages);
        })
            .catch((e) => {
                console.error('Cannot upload the orders', e);
            });

    }, [searchParams.toString(), refreshKey]);

    useEffect(() => {
        authService.getUser().then((user) => {
            setMe(user.id)
        })
            .catch((e) => {
                console.error('Cannot get the user', e)
            })
    }, []);


    const handlePageChange = (newPage) => {
        searchParams.set('page', newPage)
        setSearchParams(searchParams);
    };


    const handleOrdering = (columnName) => {
        let newOrder = columnName;

        if (orderingParams === columnName) {
            newOrder = `-${columnName}`
        } else if (orderingParams === `-${columnName}`) {
            searchParams.delete('order');
            searchParams.set('page', 1);
            setSearchParams(searchParams)
            return;
        }
        searchParams.set('order', newOrder);
        searchParams.set('page', 1);
        setSearchParams(searchParams)
    }

    const handleOrderUpdate = (updatedOrder) => {
        setOrders(prev => prev.map(order => order.id === updatedOrder.id ? updatedOrder : order))
    }
    return (
        <div>
            <FiltersComponent onRefresh={() => setRefreshKey(prev => prev + 1)}/>
            <OrdersComponent orders={orders} me={me} handleOrdering={handleOrdering} onOrderUpdate={handleOrderUpdate}/>
            <PaginationComponent
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
            />
        </div>
    );
};

export default OrdersPage;