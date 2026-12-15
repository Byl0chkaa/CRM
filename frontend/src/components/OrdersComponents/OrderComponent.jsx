import React from 'react';
import OrderDetailsComponent from "./OrderDetailsComponent";

const OrderComponent = ({order, isExpanded, onToggle, onOrderUpdate, me}) => {
    return (
        <>
            <tr className="order-row" onClick={onToggle}>
                <td>{order.id}</td>
                <td>{order.name || 'null'}</td>
                <td>{order.surname || 'null'}</td>
                <td>{order.email || 'null'}</td>
                <td>{order.phone || 'null'}</td>
                <td>{order.age ?? 'null'}</td>
                <td>{order.course || 'null'}</td>
                <td>{order.course_format || 'null'}</td>
                <td>{order.course_type || 'null'}</td>
                <td>{order.status || 'null'}</td>
                <td>{order.sum ?? 'null'}</td>
                <td>{order.alreadyPaid ?? 'null'}</td>
                <td>{order.group ?? 'null'}</td>
                <td>{order.created_at
                    ? new Date(order.created_at).toLocaleDateString('en-US', {
                        month: 'long',
                        day: '2-digit',
                        year: 'numeric'
                    })
                    : 'null'}</td>
                <td>{order.manager || 'null'}</td>
            </tr>

            {isExpanded && (
                <tr className="order-details">
                    <td colSpan={15}>
                        <OrderDetailsComponent key={order.id} order={order} onOrderUpdate={onOrderUpdate} me={me}/>
                    </td>
                </tr>
            )}
        </>
    );
};

export default OrderComponent;