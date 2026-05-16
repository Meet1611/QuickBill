import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import authService from '../services/auth.service';
import { Button } from '@/components/ui/button';
import { 
    LayoutDashboard, 
    Package, 
    Box, 
    ShoppingCart,
    Receipt,
    ShieldCheck, 
    LogOut,
    Menu
} from 'lucide-react';
import { useState } from 'react';

export default function Layout() {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'Billing (POS)', path: '/billing', icon: <ShoppingCart size={20} /> },
        { name: 'Orders History', path: '/orders', icon: <Receipt size={20} /> },
        { name: 'Products', path: '/products', icon: <Package size={20} /> },
        { name: 'Inventory', path: '/inventory', icon: <Box size={20} /> },
    ];

    if (user?.role === 'Admin') {
        navItems.push({ name: 'Admin Panel', path: '/admin', icon: <ShieldCheck size={20} /> });
    }

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-slate-900 text-slate-300">
            <div className="p-6 flex items-center gap-3 text-white">
                <div className="bg-indigo-500 p-2 rounded-lg">
                    <Box size={24} className="text-white" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">POS Pro</h2>
            </div>
            
            <nav className="flex-1 px-4 space-y-2 mt-4">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                                isActive 
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20' 
                                    : 'hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        {item.icon}
                        <span className="font-medium">{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 m-4 bg-slate-800 rounded-xl border border-slate-700">
                <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-1">Logged In As</p>
                <p className="text-white font-semibold truncate">{user?.name}</p>
                <div className="flex items-center justify-between mt-3">
                    <span className="text-xs px-2.5 py-1 bg-slate-700 text-slate-300 rounded-full font-medium">
                        {user?.role}
                    </span>
                    <button 
                        onClick={handleLogout}
                        className="text-slate-400 hover:text-red-400 transition-colors p-1"
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans print:h-auto print:overflow-visible print:bg-white">
            {/* Desktop Sidebar (Hidden during printing) */}
            <aside className="hidden md:flex w-72 flex-col h-full shadow-2xl z-20 print:hidden">
                <SidebarContent />
            </aside>

            {/* Mobile Header & Menu (Hidden during printing) */}
            <div className="md:hidden flex flex-col w-full h-full print:hidden">
                <header className="bg-slate-900 text-white p-4 flex items-center justify-between z-30 shadow-md">
                    <div className="flex items-center gap-2">
                        <Box size={20} className="text-indigo-400" />
                        <h1 className="font-bold text-lg">POS Pro</h1>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-1">
                        <Menu size={24} />
                    </button>
                </header>

                {isMobileMenuOpen && (
                    <div className="absolute inset-0 top-16 z-20 bg-slate-900">
                        <SidebarContent />
                    </div>
                )}
            </div>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto h-full w-full print:overflow-visible print:h-auto print:p-0 print:m-0">
                <div className="p-4 md:p-8 max-w-7xl mx-auto h-full print:p-0 print:m-0 print:max-w-none">
                    {/* Render the nested route component here */}
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
