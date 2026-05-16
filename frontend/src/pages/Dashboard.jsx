import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/auth.service';
import orderService from '../services/order.service';
import stockService from '../services/stock.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Activity, Users, Store, DollarSign, ShoppingCart, AlertTriangle, ArrowRight, Package } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [stockItems, setStockItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [ordersRes, stockRes] = await Promise.all([
                orderService.getAll(),
                stockService.getAll()
            ]);
            setOrders(ordersRes || []);
            setStockItems(stockRes || []);
        } catch (err) {
            toast.error('Failed to load dashboard metrics', { id: 'dash-err' });
        } finally {
            setLoading(false);
        }
    };

    // Calculate Today's Sales
    const today = new Date().toISOString().slice(0, 10);
    const todaysOrders = orders.filter(o => o.created_at?.startsWith(today) && o.status !== 'Cancelled');
    const todaysSalesAmount = todaysOrders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

    // Low stock items (< 10)
    const lowStockItems = stockItems.filter(s => s.quantity < 10);

    // Recent 5 transactions
    const recentOrders = orders.slice(0, 5);

    return (
        <div className="space-y-8 pb-12 animate-in fade-in-50 duration-300">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Store Dashboard</h1>
                    <p className="text-slate-500 mt-1">Welcome back, <span className="font-semibold text-slate-800">{user?.name || 'User'}</span>. Here is your daily operational overview.</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold px-3 py-1.5 bg-indigo-100 text-indigo-800 rounded-full flex items-center gap-1.5">
                        <Users size={14} /> Role: {user?.role || 'Staff'}
                    </span>
                    <Button onClick={() => navigate('/billing')} className="bg-indigo-600 hover:bg-indigo-700 gap-2 shadow-md">
                        <ShoppingCart size={18} /> Open POS Counter
                    </Button>
                </div>
            </div>

            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="shadow-sm border-l-4 border-l-emerald-500 bg-white hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400">Today's Sales</CardTitle>
                        <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                            <DollarSign size={20} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold font-mono text-slate-900">
                            ${loading ? '...' : todaysSalesAmount.toFixed(2)}
                        </div>
                        <p className="text-xs text-emerald-600 font-medium mt-1">Across {todaysOrders.length} transactions today</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-l-4 border-l-amber-500 bg-white hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400">Low Stock Alerts</CardTitle>
                        <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                            <AlertTriangle size={20} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold font-mono text-slate-900">
                            {loading ? '...' : lowStockItems.length}
                        </div>
                        <p className="text-xs text-amber-600 font-medium mt-1">Items requiring restocking</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-l-4 border-l-indigo-500 bg-white hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400">Store Status</CardTitle>
                        <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
                            <Store size={20} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-indigo-600 flex items-center gap-2">
                            <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></span> Open
                        </div>
                        <p className="text-xs text-slate-500 mt-1">POS Engine Online & Ready</p>
                    </CardContent>
                </Card>
            </div>

            {/* Two Column Grid (Recent Transactions & Low Stock Table) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                
                {/* Recent Transactions */}
                <Card className="shadow-sm border-t-4 border-t-indigo-600">
                    <CardHeader className="flex flex-row justify-between items-center pb-4">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Activity size={20} className="text-indigo-600" /> Recent Transactions
                            </CardTitle>
                            <CardDescription>Latest POS counter sales and refunds.</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/orders')} className="text-indigo-600 hover:text-indigo-700 gap-1">
                            View All <ArrowRight size={16} />
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="p-8 text-center text-slate-500">Loading recent sales...</div>
                        ) : recentOrders.length === 0 ? (
                            <div className="p-8 text-center text-slate-500">No transactions recorded yet.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Time</th>
                                            <th className="px-6 py-4 text-right">Amount</th>
                                            <th className="px-6 py-4 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {recentOrders.map(o => (
                                            <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 font-mono font-medium text-slate-900">
                                                    #{o.id.toString().padStart(5, '0')}
                                                </td>
                                                <td className="px-6 py-4 text-slate-500 text-xs">
                                                    {format(new Date(o.created_at), 'MMM dd, hh:mm a')}
                                                </td>
                                                <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">
                                                    ${parseFloat(o.total_amount).toFixed(2)}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                        o.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                                                    }`}>
                                                        {o.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Low Stock Alerts Table */}
                <Card className="shadow-sm border-t-4 border-t-amber-500">
                    <CardHeader className="flex flex-row justify-between items-center pb-4">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <AlertTriangle size={20} className="text-amber-500" /> Low Stock Warning
                            </CardTitle>
                            <CardDescription>Products with inventory quantities below 10.</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/inventory')} className="text-amber-600 hover:text-amber-700 gap-1">
                            Restock <ArrowRight size={16} />
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="p-8 text-center text-slate-500">Loading stock alerts...</div>
                        ) : lowStockItems.length === 0 ? (
                            <div className="p-8 text-center text-emerald-600 font-medium">🎉 All products are fully stocked!</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4">Product Name</th>
                                            <th className="px-6 py-4">Location</th>
                                            <th className="px-6 py-4 text-right">Stock Left</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {lowStockItems.slice(0, 5).map(item => (
                                            <tr key={item.id} className="hover:bg-amber-50/20 transition-colors">
                                                <td className="px-6 py-4 font-medium text-slate-900">
                                                    {item.products?.name || `Product #${item.product_id}`}
                                                </td>
                                                <td className="px-6 py-4 text-slate-500 text-xs">
                                                    {item.location || 'Main Store'}
                                                </td>
                                                <td className="px-6 py-4 text-right font-mono font-bold text-red-600">
                                                    {item.quantity} units
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}
