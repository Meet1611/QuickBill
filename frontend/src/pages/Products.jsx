import { useState, useEffect } from 'react';
import productService from '../services/product.service';
import authService from '../services/auth.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import toast from 'react-hot-toast';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Form state
    const [formData, setFormData] = useState({ name: '', sku: '', price: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currentUser = authService.getCurrentUser();
    const canManage = currentUser?.role === 'Admin' || currentUser?.role === 'Manager';
    const canDelete = currentUser?.role === 'Admin';

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await productService.getAll();
            setProducts(data);
        } catch (err) {
            setError('Failed to fetch products');
            toast.error('Failed to fetch products', { id: 'prod-fetch-err' });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const validateForm = () => {
        if (!formData.name.trim()) return "Product Name is required.";
        
        // Validate SKU: Only alphanumeric and hyphens/underscores
        const skuRegex = /^[a-zA-Z0-9-_]+$/;
        if (!formData.sku.trim()) return "SKU is required.";
        if (!skuRegex.test(formData.sku)) return "SKU can only contain letters, numbers, hyphens, and underscores.";
        
        // Validate Price
        const priceNum = parseFloat(formData.price);
        if (isNaN(priceNum) || priceNum <= 0) return "Price must be a valid number strictly greater than 0.";

        return null;
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        
        const validationError = validateForm();
        if (validationError) {
            toast.error(validationError, { id: 'prod-val-err' });
            return;
        }

        setIsSubmitting(true);
        const loadingToast = toast.loading('Adding product...');
        try {
            await productService.create({
                name: formData.name,
                sku: formData.sku,
                price: parseFloat(formData.price)
            });
            setFormData({ name: '', sku: '', price: '' });
            toast.success('Product created successfully!', { id: loadingToast });
            fetchProducts();
        } catch (err) {
            const errorMessage = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to create product';
            toast.error(errorMessage, { id: loadingToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        
        const loadingToast = toast.loading('Deleting product...');
        try {
            await productService.delete(id);
            toast.success('Product deleted successfully!', { id: loadingToast });
            fetchProducts();
        } catch (err) {
            toast.error('Failed to delete product. It may be linked to existing orders.', { id: loadingToast });
        }
    };

    return (
        <div className="space-y-8 pb-12 animate-in fade-in-50 duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Products Catalog</h1>
                    <p className="text-slate-500 mt-1">Manage retail items, pricing, and unique SKU identifiers.</p>
                </div>
            </div>

            {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 shadow-sm">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                {/* Add Product Form (Only visible to Admin/Manager) */}
                {canManage && (
                    <Card className="md:col-span-1 h-fit shadow-sm border-t-4 border-t-indigo-600">
                        <CardHeader>
                            <CardTitle>Add New Product</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Product Name</Label>
                                    <Input id="name" name="name" value={formData.name} onChange={handleInputChange} placeholder="e.g. Wireless Mouse" />
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="sku">SKU (Stock Keeping Unit)</Label>
                                    <Input id="sku" name="sku" value={formData.sku} onChange={handleInputChange} placeholder="e.g. WM-001" className="uppercase" />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="price">Price ($)</Label>
                                    <Input id="price" name="price" type="number" step="0.01" value={formData.price} onChange={handleInputChange} placeholder="0.00" />
                                </div>

                                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-md" disabled={isSubmitting}>
                                    {isSubmitting ? 'Adding...' : 'Add Product'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* Products List Table */}
                <Card className={canManage ? "md:col-span-2 shadow-sm border-t-4 border-t-slate-800" : "md:col-span-3 shadow-sm border-t-4 border-t-slate-800"}>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="p-8 text-center text-slate-500">Loading products...</div>
                        ) : products.length === 0 ? (
                            <div className="p-8 text-center text-slate-500">No products found.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4">ID</th>
                                            <th className="px-6 py-4">Name</th>
                                            <th className="px-6 py-4">SKU</th>
                                            <th className="px-6 py-4">Price</th>
                                            {canManage && <th className="px-6 py-4 text-right">Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map(p => (
                                            <tr key={p.id} className="border-b hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 text-slate-500">{p.id}</td>
                                                <td className="px-6 py-4 font-medium text-slate-900">{p.name}</td>
                                                <td className="px-6 py-4 font-mono text-slate-500">{p.sku}</td>
                                                <td className="px-6 py-4 text-emerald-600 font-semibold">${parseFloat(p.price).toFixed(2)}</td>
                                                {canManage && (
                                                    <td className="px-6 py-4 text-right">
                                                        {canDelete && (
                                                            <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)}>
                                                                Delete
                                                            </Button>
                                                        )}
                                                    </td>
                                                )}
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
