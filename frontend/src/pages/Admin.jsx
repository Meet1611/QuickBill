import { useState, useEffect } from 'react';
import api from '../services/axios';
import orderService from '../services/order.service';
import productService from '../services/product.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { 
    Users, 
    UserPlus, 
    Trash2, 
    DollarSign, 
    TrendingUp, 
    Package, 
    Box, 
    ShieldAlert, 
    CheckCircle,
    Settings,
    Building,
    RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─── Skeleton primitives ───────────────────────────────────────────────────────
function Skeleton({ className = '' }) {
    return (
        <div className={`animate-pulse rounded bg-slate-200 ${className}`} />
    );
}

function KpiCardSkeleton({ accentClass }) {
    return (
        <Card className={`shadow-sm border-l-4 ${accentClass} bg-white`}>
            <CardContent className="p-6">
                <div className="flex justify-between items-start">
                    <div className="flex-1 space-y-3">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-7 w-28 mt-2" />
                        <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-12 w-12 rounded-xl" />
                </div>
            </CardContent>
        </Card>
    );
}

function TableRowSkeleton() {
    return (
        <tr className="border-b border-slate-100">
            <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-44" /></td>
            <td className="px-6 py-4 text-center"><Skeleton className="h-6 w-16 rounded-full mx-auto" /></td>
            <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
            <td className="px-6 py-4 flex justify-end"><Skeleton className="h-8 w-8 rounded-md" /></td>
        </tr>
    );
}

export default function Admin() {
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // New User Modal / Form State
    const [showAddUser, setShowAddUser] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'Cashier' });
    const [submittingUser, setSubmittingUser] = useState(false);

    // Store Settings State (Simulated Admin Configs)
    const [storeConfig, setStoreConfig] = useState({
        taxRate: '8.0',
        currency: 'USD ($)',
        storeName: 'POS Pro Superstore',
        supportEmail: 'admin@pospro.com'
    });

    useEffect(() => {
        fetchAllAdminData();
    }, []);

    const fetchAllAdminData = async () => {
        setLoading(true);
        try {
            const [usersRes, ordersRes, productsRes] = await Promise.all([
                api.get('/auth/users'),
                orderService.getAll(),
                productService.getAll()
            ]);
            setUsers(usersRes.data.data || []);
            setOrders(ordersRes || []);
            setProducts(productsRes.data || productsRes || []);
        } catch (err) {
            toast.error('Failed to load administrative dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        if (!newUser.name || !newUser.email || !newUser.password) {
            toast.error('Please fill in all required fields');
            return;
        }

        setSubmittingUser(true);
        const loadingToast = toast.loading('Creating user account...');

        try {
            await api.post('/auth/register', newUser);
            toast.success('User account created successfully!', { id: loadingToast });
            setNewUser({ name: '', email: '', password: '', role: 'Cashier' });
            setShowAddUser(false);
            fetchAllAdminData(); // Refresh list
        } catch (err) {
            const errorMessage = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to create user';
            toast.error(errorMessage, { id: loadingToast });
        } finally {
            setSubmittingUser(false);
        }
    };

    const handleDeleteUser = async (id, name, role) => {
        if (role === 'Admin') {
            toast.error('Administrator accounts cannot be deleted');
            return;
        }
        if (!window.confirm(`Are you sure you want to permanently delete staff account: ${name}?`)) return;

        const loadingToast = toast.loading('Deleting account...');
        try {
            await api.delete(`/auth/users/${id}`);
            toast.success('Staff account deleted successfully', { id: loadingToast });
            fetchAllAdminData();
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Failed to delete user';
            toast.error(errorMessage, { id: loadingToast });
        }
    };

    const handleSaveSettings = (e) => {
        e.preventDefault();
        toast.success('Store configurations updated successfully!');
    };

    // Calculate Analytics KPIs
    const confirmedOrders = orders.filter(o => o.status !== 'Cancelled');
    const totalRevenue = confirmedOrders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
    const totalInventoryValue = products.reduce((sum, p) => sum + (parseFloat(p.price || 0) * parseInt(p.stock?.quantity || 0)), 0);

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Control Panel</h1>
                    <p className="text-slate-500 mt-1">Holistic store management, staff administration, and financial metrics.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={fetchAllAdminData}
                        disabled={loading}
                        title="Refresh data"
                        className="border-slate-300 text-slate-600 hover:text-indigo-600 hover:border-indigo-400"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    </Button>
                    <Button 
                        onClick={() => setShowAddUser(!showAddUser)} 
                        className="bg-indigo-600 hover:bg-indigo-700 gap-2 shadow-md"
                    >
                        <UserPlus size={18} /> {showAddUser ? 'Close Form' : 'Add New Staff'}
                    </Button>
                </div>
            </div>

            {/* Add User Form Section */}
            {showAddUser && (
                <Card className="border-2 border-indigo-200 bg-indigo-50/30 shadow-md transition-all animate-in fade-in-50 duration-300">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2 text-indigo-900">
                            <UserPlus size={20} className="text-indigo-600" /> Create New Staff Account
                        </CardTitle>
                        <CardDescription>Register a new cashier, manager, or administrator credential.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                                <Input 
                                    placeholder="e.g. Jane Doe" 
                                    value={newUser.name}
                                    onChange={e => setNewUser({...newUser, name: e.target.value})}
                                    className="bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                                <Input 
                                    type="email" 
                                    placeholder="jane@pospro.com" 
                                    value={newUser.email}
                                    onChange={e => setNewUser({...newUser, email: e.target.value})}
                                    className="bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                                <Input 
                                    type="password" 
                                    placeholder="••••••••" 
                                    value={newUser.password}
                                    onChange={e => setNewUser({...newUser, password: e.target.value})}
                                    className="bg-white"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Account Role</label>
                                <div className="flex gap-2">
                                    <select 
                                        value={newUser.role}
                                        onChange={e => setNewUser({...newUser, role: e.target.value})}
                                        className="w-full flex h-10 items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="Cashier">Cashier</option>
                                        <option value="Manager">Manager</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                    <Button type="submit" disabled={submittingUser} className="bg-indigo-600 hover:bg-indigo-700 whitespace-nowrap">
                                        {submittingUser ? 'Saving...' : 'Register'}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Analytics KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {loading ? (
                    <>
                        <KpiCardSkeleton accentClass="border-l-emerald-500" />
                        <KpiCardSkeleton accentClass="border-l-indigo-500" />
                        <KpiCardSkeleton accentClass="border-l-amber-500" />
                        <KpiCardSkeleton accentClass="border-l-purple-500" />
                    </>
                ) : (
                    <>
                        <Card className="shadow-sm border-l-4 border-l-emerald-500 bg-white hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Gross Revenue</p>
                                        <h3 className="text-2xl font-bold font-mono text-slate-900 mt-2">
                                            ${totalRevenue.toFixed(2)}
                                        </h3>
                                        <p className="text-xs text-emerald-600 font-medium mt-1">Confirmed transactions</p>
                                    </div>
                                    <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
                                        <DollarSign size={24} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-sm border-l-4 border-l-indigo-500 bg-white hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Sales</p>
                                        <h3 className="text-2xl font-bold font-mono text-slate-900 mt-2">
                                            {confirmedOrders.length}
                                        </h3>
                                        <p className="text-xs text-indigo-600 font-medium mt-1">{orders.length - confirmedOrders.length} cancelled</p>
                                    </div>
                                    <div className="p-3 bg-indigo-100 text-indigo-700 rounded-xl">
                                        <TrendingUp size={24} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-sm border-l-4 border-l-amber-500 bg-white hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Inventory Value</p>
                                        <h3 className="text-2xl font-bold font-mono text-slate-900 mt-2">
                                            ${totalInventoryValue.toFixed(2)}
                                        </h3>
                                        <p className="text-xs text-amber-600 font-medium mt-1">Across {products.length} products</p>
                                    </div>
                                    <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
                                        <Box size={24} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-sm border-l-4 border-l-purple-500 bg-white hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Staff</p>
                                        <h3 className="text-2xl font-bold font-mono text-slate-900 mt-2">
                                            {users.length}
                                        </h3>
                                        <p className="text-xs text-purple-600 font-medium mt-1">Registered users</p>
                                    </div>
                                    <div className="p-3 bg-purple-100 text-purple-700 rounded-xl">
                                        <Users size={24} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>

            {/* Main Admin Grids (Users Table & Store Config) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Users / Staff Table (Takes 2 Columns) */}
                <Card className="lg:col-span-2 shadow-sm border-t-4 border-t-indigo-600">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users size={20} className="text-indigo-600" /> Staff Credentials Management
                        </CardTitle>
                        <CardDescription>View, audit, and revoke system access for store employees.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4">Name</th>
                                            <th className="px-6 py-4">Email</th>
                                            <th className="px-6 py-4 text-center">Role</th>
                                            <th className="px-6 py-4">Joined Date</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <TableRowSkeleton />
                                        <TableRowSkeleton />
                                        <TableRowSkeleton />
                                        <TableRowSkeleton />
                                        <TableRowSkeleton />
                                    </tbody>
                                </table>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-3">
                                <Users size={40} className="opacity-30" />
                                <p className="text-sm font-medium">No staff accounts found.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4">Name</th>
                                            <th className="px-6 py-4">Email</th>
                                            <th className="px-6 py-4 text-center">Role</th>
                                            <th className="px-6 py-4">Joined Date</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {users.map((u) => {
                                            const isAdmin = u.role === 'Admin';
                                            return (
                                                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4 font-semibold text-slate-900">
                                                        {u.name}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600">
                                                        {u.email}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                                                            isAdmin ? 'bg-purple-100 text-purple-800' :
                                                            u.role === 'Manager' ? 'bg-indigo-100 text-indigo-800' :
                                                            'bg-slate-100 text-slate-700'
                                                        }`}>
                                                            {u.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-500 text-xs">
                                                        {u.created_at ? format(new Date(u.created_at), 'MMM dd, yyyy') : 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm"
                                                            disabled={isAdmin}
                                                            onClick={() => handleDeleteUser(u.id, u.name, u.role)}
                                                            className="text-red-600 hover:text-red-700 hover:bg-red-50 disabled:opacity-30 disabled:hover:bg-transparent"
                                                            title={isAdmin ? "Cannot delete Admin" : "Delete Staff"}
                                                        >
                                                            <Trash2 size={16} />
                                                        </Button>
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

                {/* Store Configurations (Takes 1 Column) */}
                <Card className="shadow-sm border-t-4 border-t-slate-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Settings size={20} className="text-slate-800" /> Store Parameters
                        </CardTitle>
                        <CardDescription>Global retail configuration and tax policies.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSaveSettings} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Store Name</label>
                                <Input 
                                    value={storeConfig.storeName}
                                    onChange={e => setStoreConfig({...storeConfig, storeName: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Default Tax Rate (%)</label>
                                <Input 
                                    type="number"
                                    step="0.1"
                                    value={storeConfig.taxRate}
                                    onChange={e => setStoreConfig({...storeConfig, taxRate: e.target.value})}
                                />
                                <p className="text-[10px] text-slate-400 mt-1">Applies automatically to all POS counter sales.</p>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Currency Code</label>
                                <Input 
                                    value={storeConfig.currency}
                                    onChange={e => setStoreConfig({...storeConfig, currency: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email</label>
                                <Input 
                                    type="email"
                                    value={storeConfig.supportEmail}
                                    onChange={e => setStoreConfig({...storeConfig, supportEmail: e.target.value})}
                                />
                            </div>
                            <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 mt-2">
                                Save Configurations
                            </Button>
                        </form>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}
