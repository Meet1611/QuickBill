import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import stockService from '../services/stock.service';
import productService from '../services/product.service';
import orderService from '../services/order.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Plus, Minus, Trash2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Billing() {
    const navigate = useNavigate();
    const [productsWithStock, setProductsWithStock] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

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

            // Combine product details with their current stock
            const combined = prodData.map(prod => {
                const stockItem = stockData.find(s => s.product_id === prod.id);
                return {
                    ...prod,
                    availableStock: stockItem ? stockItem.quantity : 0
                };
            });

            setProductsWithStock(combined);
        } catch (err) {
            toast.error('Failed to load catalog data', { id: 'bill-fetch-err' });
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product) => {
        if (product.availableStock <= 0) {
            toast.error(`${product.name} is out of stock!`, { id: `out-${product.id}` });
            return;
        }

        setCart(prevCart => {
            const existing = prevCart.find(item => item.product.id === product.id);
            if (existing) {
                if (existing.quantity + 1 > product.availableStock) {
                    toast.error(`Cannot add more. Only ${product.availableStock} in stock.`, { id: `limit-${product.id}` });
                    return prevCart;
                }
                return prevCart.map(item => 
                    item.product.id === product.id 
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prevCart, { product, quantity: 1 }];
        });
    };

    const updateQuantity = (productId, delta) => {
        setCart(prevCart => {
            return prevCart.map(item => {
                if (item.product.id === productId) {
                    const newQty = item.quantity + delta;
                    if (newQty > item.product.availableStock) {
                        toast.error(`Cannot add more. Only ${item.product.availableStock} in stock.`, { id: `limit-${productId}` });
                        return item;
                    }
                    if (newQty <= 0) return null; // Will be filtered out
                    return { ...item, quantity: newQty };
                }
                return item;
            }).filter(Boolean);
        });
    };

    const removeFromCart = (productId) => {
        setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
    };

    const runningTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    const handleConfirmSale = async () => {
        if (cart.length === 0) return;

        const payload = cart.map(item => ({
            productId: item.product.id,
            quantity: item.quantity
        }));

        setIsSubmitting(true);
        const loadingToast = toast.loading('Processing sale...');

        try {
            const response = await orderService.create(payload);
            const createdOrder = response.data;
            toast.success('Sale confirmed successfully!', { id: loadingToast });
            setCart([]); // Clear cart
            fetchData(); // Refresh stock
            
            // Navigate directly to the printable invoice document
            if (createdOrder && createdOrder.id) {
                navigate(`/invoice/${createdOrder.id}`);
            }
        } catch (err) {
            const errorMessage = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to process sale';
            toast.error(errorMessage, { id: loadingToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8 h-full flex flex-col pb-12 animate-in fade-in-50 duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Point of Sale Counter</h1>
                    <p className="text-slate-500 mt-1">Scan items, manage active carts, and process retail transactions.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0 items-start">
                
                {/* Left Side: Product Catalog Grid */}
                <Card className="lg:col-span-2 shadow-sm flex flex-col min-h-[500px] border-t-4 border-t-indigo-600">
                    <CardHeader className="border-b bg-slate-50 border-slate-200">
                        <CardTitle>Available Product Catalog</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                        {loading ? (
                            <div className="text-center text-slate-500 mt-10">Loading catalog...</div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {productsWithStock.map(p => (
                                    <div 
                                        key={p.id} 
                                        onClick={() => addToCart(p)}
                                        className={`bg-white p-4 rounded-xl shadow-sm border transition-all cursor-pointer ${
                                            p.availableStock > 0 
                                                ? 'border-slate-200 hover:border-indigo-400 hover:shadow-md' 
                                                : 'border-red-200 opacity-60 cursor-not-allowed'
                                        }`}
                                    >
                                        <div className="font-semibold text-slate-900 truncate">{p.name}</div>
                                        <div className="text-xs font-mono text-slate-500 mt-1">{p.sku}</div>
                                        <div className="mt-4 flex items-end justify-between">
                                            <div className="text-lg font-bold text-emerald-600">${parseFloat(p.price).toFixed(2)}</div>
                                            <div className={`text-xs font-medium px-2 py-1 rounded-full ${p.availableStock > 0 ? 'bg-slate-100 text-slate-600' : 'bg-red-100 text-red-600'}`}>
                                                {p.availableStock > 0 ? `${p.availableStock} in stock` : 'Out of stock'}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Right Side: Active Cart/Bill */}
                <Card className="lg:col-span-1 shadow-sm flex flex-col h-full min-h-[500px]">
                    <CardHeader className="border-b bg-indigo-50">
                        <CardTitle className="flex items-center gap-2 text-indigo-900">
                            <ShoppingCart size={20} /> Current Bill
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-0 flex flex-col">
                        {cart.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
                                <ShoppingCart size={48} className="mb-4 opacity-20" />
                                <p>Cart is empty</p>
                            </div>
                        ) : (
                            <div className="flex-1 divide-y divide-slate-100">
                                {cart.map(item => (
                                    <div key={item.product.id} className="p-4 flex flex-col gap-3 hover:bg-slate-50 transition-colors">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="font-medium text-slate-900">{item.product.name}</div>
                                                <div className="text-sm text-slate-500">${parseFloat(item.product.price).toFixed(2)} each</div>
                                            </div>
                                            <div className="font-bold text-slate-900">
                                                ${(item.product.price * item.quantity).toFixed(2)}
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center bg-slate-100 rounded-lg border border-slate-200">
                                                <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1.5 text-slate-600 hover:text-indigo-600 transition-colors">
                                                    <Minus size={16} />
                                                </button>
                                                <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1.5 text-slate-600 hover:text-indigo-600 transition-colors">
                                                    <Plus size={16} />
                                                </button>
                                            </div>
                                            <button onClick={() => removeFromCart(item.product.id)} className="text-red-400 hover:text-red-600 p-1 transition-colors">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        <div className="mt-auto border-t bg-slate-50 p-4 shrink-0">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-slate-500 font-medium text-lg">Total</span>
                                <span className="text-3xl font-bold text-slate-900">${runningTotal.toFixed(2)}</span>
                            </div>
                            <Button 
                                onClick={handleConfirmSale} 
                                disabled={cart.length === 0 || isSubmitting}
                                className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-700 gap-2"
                            >
                                <CheckCircle size={24} />
                                {isSubmitting ? 'Processing...' : 'Confirm Sale'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
