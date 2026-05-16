import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import orderService from '../services/order.service';
import authService from '../services/auth.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { Receipt, XCircle, Printer } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Orders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const currentUser = authService.getCurrentUser();
    const canCancel = currentUser?.role === 'Admin' || currentUser?.role === 'Manager';

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const data = await orderService.getAll();
            setOrders(data);
        } catch (err) {
            toast.error('Failed to load order history', { id: 'orders-fetch-err' });
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this order? This will permanently reverse the sale and restore stock quantities.")) return;
        
        const loadingToast = toast.loading('Cancelling order...');
        try {
            await orderService.cancel(id);
            toast.success('Order cancelled and stock restored successfully!', { id: loadingToast });
            fetchOrders();
        } catch (err) {
            const errorMessage = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to cancel order';
            toast.error(errorMessage, { id: loadingToast });
        }
    };

    return (
        <div className="space-y-8 pb-12 animate-in fade-in-50 duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Order History</h1>
                    <p className="text-slate-500 mt-1">View past sales, print invoices, and cancel confirmed orders.</p>
                </div>
            </div>

            <Card className="shadow-sm border-t-4 border-t-indigo-600">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Receipt size={20} className="text-indigo-600" />
                        Transactions Ledger
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-8 text-center text-slate-500">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No orders found.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4">Order ID</th>
                                        <th className="px-6 py-4">Date & Time</th>
                                        <th className="px-6 py-4">Cashier</th>
                                        <th className="px-6 py-4">Total Amount</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => {
                                        const isCancelled = order.status === 'Cancelled';
                                        return (
                                            <tr key={order.id} className={`border-b transition-colors hover:bg-slate-50/50 ${isCancelled ? 'bg-slate-50/30' : ''}`}>
                                                <td className="px-6 py-4 font-mono text-slate-600">
                                                    #{order.id.toString().padStart(5, '0')}
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">
                                                    {format(new Date(order.created_at), 'MMM dd, yyyy - hh:mm a')}
                                                </td>
                                                <td className="px-6 py-4 font-medium text-slate-900">
                                                    {order.users?.name || `User #${order.user_id}`}
                                                </td>
                                                <td className="px-6 py-4 font-bold text-slate-900">
                                                    ${parseFloat(order.total_amount).toFixed(2)}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${isCancelled ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right space-x-2">
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm" 
                                                        onClick={() => navigate(`/invoice/${order.id}`)}
                                                        className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 border-indigo-200"
                                                    >
                                                        <Printer size={16} className="mr-1.5" />
                                                        Invoice
                                                    </Button>
                                                    {canCancel && !isCancelled && (
                                                        <Button 
                                                            variant="outline" 
                                                            size="sm" 
                                                            onClick={() => handleCancel(order.id)}
                                                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                                        >
                                                            <XCircle size={16} className="mr-1.5" />
                                                            Cancel
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
