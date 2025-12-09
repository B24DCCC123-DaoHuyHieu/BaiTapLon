import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './giaodien/stockin.css';


interface OrderItem {
    product_name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
}


interface Payment {
    method: string;
    amount: number;
    date: string;
    status: string;
}


interface Order {
    id: number;
    order_number: string;
    customer_name: string;
    total_amount: number;
    status: string;
    created_at: string;
    items: OrderItem[];
    payments: Payment[];
}


export default function OrderList() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const navigate = useNavigate();


    const handleConfirmPayment = async (orderId: number) => {
        if (!window.confirm("Bạn đã kiểm tra tài khoản ngân hàng và chắc chắn tiền đã về?")) return;


        try {
            const res = await fetch(`/api/orders/${orderId}/confirm-payment`, {
                method: 'PUT'
            });


            if (res.ok) {
                alert("✅ Đã xác nhận thanh toán!");
                fetchOrders();
                if (selectedOrder) setSelectedOrder(null);
            } else {
                alert("Lỗi khi xác nhận");
            }
        } catch (error) {
            console.error(error);
            alert("Lỗi kết nối server");
        }
    };


    useEffect(() => {
        fetchOrders();
    }, []);


    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/orders');
            if (res.ok) {
                const data = await res.json();
                if (data.orders && Array.isArray(data.orders)) {
                    setOrders(data.orders);
                } else {
                    setOrders([]);
                }
            } else {
                setOrders([]);
            }
        } catch (error) {
            console.error("Lỗi kết nối:", error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };
    const handleOrderStatusChange = async (orderId: number, newStatus: string) => {
        try {
            const res = await fetch(`/api/orders/${orderId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                // Cập nhật giao diện ngay lập tức mà không cần load lại trang
                setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            } else {
                alert("Lỗi cập nhật trạng thái đơn hàng");
            }
        } catch (error) {
            alert("Lỗi kết nối server");
        }
    };
    const handlePaymentStatusChange = async (orderId: number, newStatus: string) => {
        try {
            const res = await fetch(`/api/orders/${orderId}/payment-status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await res.json(); // Đọc data lỗi


            if (res.ok) {
                // Cập nhật giao diện
                setOrders(prev => prev.map(o => {
                    if (o.id === orderId) {
                        const updatedPayments = o.payments && o.payments.length > 0
                            ? [{ ...o.payments[0], status: newStatus }]
                            : [{ method: 'UNKNOWN', amount: 0, date: '', status: newStatus }];
                        return { ...o, payments: updatedPayments };
                    }
                    return o;
                }));
            } else {
                alert(`Lỗi cập nhật: ${data.error || 'Lỗi không xác định'}`);
            }
        } catch (error) {
            console.error(error);
            alert("Lỗi kết nối server");
        }
    };
    const getOrderStyle = (status: string) => {
        switch (status) {
            case 'confirmed': return { background: '#e3f2fd', color: '#1565c0', borderColor: '#1565c0' };
            case 'shipping': return { background: '#fff3e0', color: '#ef6c00', borderColor: '#ef6c00' };
            case 'delivered': return { background: '#e8f5e9', color: '#2e7d32', borderColor: '#2e7d32' };
            case 'cancelled': return { background: '#ffebee', color: '#c62828', borderColor: '#c62828' };
            default: return {};
        }
    };
    const getPaymentStyle = (status: string) => {
        return status === 'COMPLETED'
            ? { color: 'green', fontWeight: 'bold' }
            : { color: 'red', fontWeight: 'bold' };
    };


    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return '#4caf50';
            case 'pending': return '#ff9800';
            case 'cancelled': return '#f44336';
            default: return '#999';
        }
    };


    return (
        <div className="stockin-container">
            <div className="stockin-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <button className="btn btn-secondary" onClick={() => navigate('/admin')}>
                        ⬅️ Admin Dashboard
                    </button>
                    <h1 style={{ margin: 0 }}>📋 Quản lý Đơn hàng</h1>
                </div>
            </div>


            <div className="stockin-main">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>⏳ Đang tải dữ liệu...</div>
                ) : (
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Mã đơn</th>
                                <th>Khách hàng</th>
                                <th>Ngày tạo</th>
                                <th>Tổng tiền</th>
                                <th>Trạng thái Đơn hàng</th>
                                <th>Thanh toán</th>
                                <th>Chi tiết</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!orders || orders.length === 0 ? (
                                <tr><td colSpan={7} style={{ textAlign: 'center' }}>Chưa có đơn hàng nào</td></tr>
                            ) : (
                                orders.map(order => {
                                    const paymentStatus = order.payments?.[0]?.status || 'PENDING';

                                    return (
                                        <tr key={order.id}>
                                            <td style={{ fontWeight: 'bold', color: '#2196f3' }}>{order.order_number}</td>
                                            <td>{order.customer_name}</td>
                                            <td>{order.created_at}</td>
                                            <td style={{ fontWeight: 'bold', color: '#e91e63' }}>
                                                {order.total_amount ? order.total_amount.toLocaleString() : 0}đ
                                            </td>

                                            {/* 👇 1. DROPDOWN TRẠNG THÁI ĐƠN HÀNG */}
                                            <td>
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                                                    style={{
                                                        padding: '5px',
                                                        borderRadius: '4px',
                                                        border: '1px solid #ccc',
                                                        fontWeight: 'bold',
                                                        cursor: 'pointer',
                                                        ...getOrderStyle(order.status)
                                                    }}
                                                >
                                                    <option value="confirmed">✅ Đặt thành công</option>
                                                    <option value="shipping">🚚 Đang giao hàng</option>
                                                    <option value="delivered">🎁 Đã nhận hàng</option>
                                                    <option value="cancelled">❌ Đã hủy</option>
                                                </select>
                                            </td>


                                            {/* 👇 2. DROPDOWN TRẠNG THÁI THANH TOÁN */}
                                            <td>
                                                <select
                                                    value={paymentStatus}
                                                    onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                                                    style={{
                                                        padding: '5px',
                                                        borderRadius: '4px',
                                                        border: '1px solid #ccc',
                                                        cursor: 'pointer',
                                                        ...getPaymentStyle(paymentStatus)
                                                    }}
                                                >
                                                    <option value="PENDING">⏳ Chưa thanh toán</option>
                                                    <option value="COMPLETED">💰 Đã thanh toán</option>
                                                </select>
                                            </td>


                                            <td>
                                                <button
                                                    className="btn btn-info btn-sm"
                                                    onClick={() => setSelectedOrder(order)}
                                                >
                                                    👁️ Xem
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                )}
            </div>


            {/* MODAL CHI TIẾT (Giữ nguyên như cũ) */}
            {selectedOrder && (
                <div className="modal-overlay" onClick={() => setSelectedOrder(null)} style={modalStyles.overlay}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={modalStyles.content}>
                        {/* ... Nội dung modal giữ nguyên ... */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                            <h2>Chi tiết đơn: {selectedOrder.order_number}</h2>
                            <button onClick={() => setSelectedOrder(null)}>✕</button>
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                            <thead style={{ background: '#f5f5f5' }}>
                                <tr>
                                    <th style={{ padding: '10px', textAlign: 'left' }}>Sản phẩm</th>
                                    <th style={{ padding: '10px', textAlign: 'center' }}>SL</th>
                                    <th style={{ padding: '10px', textAlign: 'right' }}>Đơn giá</th>
                                    <th style={{ padding: '10px', textAlign: 'right' }}>Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedOrder.items && selectedOrder.items.map((item, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '10px' }}>{item.product_name}</td>
                                        <td style={{ padding: '10px', textAlign: 'center' }}>x{item.quantity}</td>
                                        <td style={{ padding: '10px', textAlign: 'right' }}>{item.unit_price.toLocaleString()}</td>
                                        <td style={{ padding: '10px', textAlign: 'right' }}>{item.total_price.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{ textAlign: 'right' }}>
                            <h3>Tổng: {selectedOrder.total_amount.toLocaleString()}đ</h3>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


const modalStyles = {
    overlay: {
        position: 'fixed' as 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    },
    content: {
        backgroundColor: 'white', padding: '25px', borderRadius: '8px', width: '700px', maxWidth: '90%',
        boxShadow: '0 5px 15px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' as 'auto'
    }
};



