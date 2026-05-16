import { useState, useEffect } from 'react';
import stockService from '../services/stock.service';
import productService from '../services/product.service';
import authService from '../services/auth.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import toast from 'react-hot-toast';

export default function Inventory() {
    const [stockItems, setStockItems] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Form state
    const [formData, setFormData] = useState({ productId: '', quantityChange: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currentUser = authService.getCurrentUser();
    const canManage = currentUser?.role === 'Admin' || currentUser?.role === 'Manager';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [stockData, prodData] = await Promise.all([
                stockService.getAll(),
                productService.getAll()
            ]);
            setStockItems(stockData);
            setProducts(prodData);
        } catch (err) {
            setError('Failed to load inventory data');
            toast.error('Failed to load inventory data', { id: 'inv-fetch-err' });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const validateForm = () => {
        if (!formData.productId) return "Please select a product.";
        
        const qty = parseInt(formData.quantityChange);
        if (isNaN(qty) || qty === 0) return "Quantity must be a valid non-zero integer.";
        
        // Prevent negative total stock
        if (qty < 0) {
            const currentStock = stockItems.find(s => s.product_id === parseInt(formData.productId))?.quantity || 0;
            if (currentStock + qty < 0) {
                return `Cannot deduct ${Math.abs(qty)}. Current stock is only ${currentStock}.`;
            }
        }
        return null;
    };

    const handleAdjust = async (e) => {
        e.preventDefault();
        
        const validationError = validateForm();
        if (validationError) {
            toast.error(validationError, { id: 'inv-val-err' });
            return;
        }

        setIsSubmitting(true);
        const loadingToast = toast.loading('Updating inventory...');
        try {
            await stockService.adjust(parseInt(formData.productId), parseInt(formData.quantityChange));
            setFormData({ productId: '', quantityChange: '' });
            toast.success('Inventory updated successfully!', { id: loadingToast });
            fetchData();
        } catch (err) {
            const errorMessage = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to adjust stock';
            toast.error(errorMessage, { id: loadingToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8 pb-12 animate-in fade-in-50 duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Inventory Management</h1>
                    <p className="text-slate-500 mt-1">Monitor stock levels, warehouse locations, and adjust item quantities.</p>
                </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 shadow-sm">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                
                {/* Adjust Stock Form */}
                {canManage && (
                    <Card className="md:col-span-1 h-fit shadow-sm border-t-4 border-t-emerald-600">
                        <CardHeader>
                            <CardTitle>Adjust Stock</CardTitle>
                            <CardDescription>Add or remove inventory quantities safely.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleAdjust} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="productId">Select Product</Label>
                                    <select 
                                        id="productId" 
                                        name="productId" 
                                        value={formData.productId} 
                                        onChange={handleInputChange}
                                        className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    >
                                        <option value="">-- Choose Product --</option>
                                        {products.map(p => (
                                            <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="quantityChange">Quantity (+ to add, - to deduct)</Label>
                                    <Input 
                                        id="quantityChange" 
                                        name="quantityChange" 
                                        type="number" 
                                        value={formData.quantityChange} 
                                        onChange={handleInputChange} 
                                        placeholder="e.g. 10 or -5" 
                                    />
                                </div>

                                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 shadow-md" disabled={isSubmitting}>
                                    {isSubmitting ? 'Updating...' : 'Update Stock'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* Stock List Table */}
                <Card className={canManage ? "md:col-span-2 shadow-sm border-t-4 border-t-slate-800" : "md:col-span-3 shadow-sm border-t-4 border-t-slate-800"}>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="p-8 text-center text-slate-500">Loading inventory...</div>
                        ) : stockItems.length === 0 ? (
                            <div className="p-8 text-center text-slate-500">No stock data available.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4">Product Name</th>
                                            <th className="px-6 py-4">Location</th>
                                            <th className="px-6 py-4 text-right">Current Quantity</th>
                                            <th className="px-6 py-4 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stockItems.map(item => {
                                            const prod = item.products || {};
                                            const isLowStock = item.quantity < 10;
                                            return (
                                                <tr key={item.id} className="border-b hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4 font-medium text-slate-900">
                                                        {prod.name || `Product #${item.product_id}`}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-500">{item.location || 'Main Store'}</td>
                                                    <td className="px-6 py-4 text-right font-mono font-semibold text-lg text-slate-900">
                                                        {item.quantity}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${isLowStock ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                                                            {isLowStock ? 'Low Stock' : 'In Stock'}
                                                        </span>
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
        </div>
    );
}
