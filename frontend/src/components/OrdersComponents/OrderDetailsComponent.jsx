import React, {useEffect, useState} from 'react';
import {ordersService} from "../../services/ordersService";
import EditOrderModal from "../EditOrderModal/EditOrderModal";
import './OrderDetailsComponent.css'


const formatDate = (value) => {
    if (!value) return 'null';
    return new Date(value).toLocaleDateString('en-US', {month: 'long', day: '2-digit', year: 'numeric'});
};

const OrderDetailsComponent = ({order, onOrderUpdate, me}) => {
    const [comments, setComments] = useState([])
    const [loading, setLoading] = useState(true)
    const [text, setText] = useState('')
    const [error, setError] = useState(null)
    const [sending, setSending] = useState(false)
    const [isEditOpen, setIsEditOpen] = useState(false)

    useEffect(() => {
        ordersService.getComments(order.id).then(({data}) => {
            setComments(data.data)

        })
            .catch((e) => {
                console.error('Cannot upload the comments', e)
            })
            .finally(() => {
                setLoading(false)
            })
    }, [order.id]);

    const handleSend = async () => {
        if (!text.trim()) {
            setError('Cannot be empty')
            return
        }
        setError(null)
        setSending(true)
        try {
            const {data} = await ordersService.addComment(order.id, text);
            setComments(prev => [data.comment, ...prev]);
            setText('')
            onOrderUpdate(data.order)
        } catch (e) {
            const errorData = e.response?.data;
            if (errorData?.detail) {
                setError(errorData.detail)
            } else if (errorData?.message) {
                const errorMessage = Array.isArray(errorData.message) ? errorData.message[0] : errorData.message;
                setError(errorMessage)
            } else {
                setError('Cannot send comment')
            }
        } finally {
            setSending(false)
        }
    }
    const canEdit = !order.manager_id || order.manager_id === me
    return (
        <div className="order-details-content">
            <div className="order-info">
                <p>Message: {order.message || 'null'}</p>
                <p>UTM: {order.utm || 'null'}</p>
            </div>

            <div className="comments-block">
                {loading ? (
                    <p>Loading...</p>
                ) : comments.length > 0 && (
                    <div className="comments-list">
                        {comments.map(comment => (
                            <div className="comment" key={comment.id}>
                                <span className="comment-text">{comment.message}</span>
                                <span className="comment-meta">{comment.user} {formatDate(comment.created_at)}</span>
                            </div>
                        ))}
                    </div>
                )}
                <div className="comment-form">
                <textarea
                    className="comment-input"
                    rows={1}
                    placeholder="Comment"
                    value={text}
                    onChange={e => setText(e.target.value)}
                />
                    <button onClick={handleSend} disabled={sending || !text.trim()}>Submit</button>
                </div>
                {error && <p className="error">{error}</p>}
            </div>

            {canEdit && (
                <div className="details-actions">
                    <button onClick={() => setIsEditOpen(true)}>Edit</button>
                </div>
            )}
            {isEditOpen === true && (
                <EditOrderModal order={order} onClose={() => setIsEditOpen(false)} onSaved={onOrderUpdate}/>
            )}
        </div>
    );
}
export default OrderDetailsComponent;