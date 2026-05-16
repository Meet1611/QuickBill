import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import orderService from '../services/order.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { Printer, ArrowLeft, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Invoice() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInvoice();
    }, [id]);

    const fetchInvoice = async () => {
        try {
            const data = await orderService.getInvoice(id);
            setOrderData(data);
        } catch (err) {
            toast.error('Failed to load invoice document', { id: 'invoice-fetch-err' });
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return <div className="p-12 text-center text-slate-500">Generating invoice document...</div>;
    }

    if (!orderData) {
        return (
            <div className="p-12 text-center space-y-4">
                <p className="text-slate-500">Invoice not found or could not be loaded.</p>
                <Button onClick={() => navigate('/orders')}>Back to Orders</Button>
            </div>
        );
    }

    const inv = orderData.invoices || {};
    const cashier = orderData.users || {};
    const items = orderData.order_items || [];
    
    const subtotal = parseFloat(orderData.total_amount || 0);
    const taxRate = 0.08; // 8% standard tax
    const taxAmount = subtotal * taxRate;
    const grandTotal = subtotal + taxAmount;

    return (
        <div className="max-w-4xl mx-auto space-y-6 print:space-y-0 print:m-0 print:p-0 print:w-full print:max-w-none animate-in fade-in-50 duration-300">
            
            {/* Action Bar (Hidden during printing) */}
            <div className="flex justify-between items-center print:hidden bg-slate-100 p-4 rounded-xl border border-slate-200">
                <Button variant="outline" onClick={() => navigate(-1)} className="gap-2">
                    <ArrowLeft size={16} /> Back
                </Button>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500 font-medium">Printable Billing Document</span>
                    <Button onClick={handlePrint} className="bg-indigo-600 hover:bg-indigo-700 gap-2 shadow-sm">
                        <Printer size={18} /> Print Invoice
                    </Button>
                </div>
            </div>

            {/* Printable Document Paper */}
            <Card className="shadow-lg border-slate-200 print:shadow-none print:border-none print:m-0 print:p-0 bg-white text-slate-900 print:w-full print:rounded-none">
                {/* print:p-8 ensures a professional 1-inch margin inside the paper regardless of printer defaults */}
                <CardContent className="p-8 md:p-12 print:p-8 print:pt-4 space-y-8 print:space-y-6 font-sans">
                    
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-8 print:pb-6 border-slate-200 gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-indigo-600 text-white rounded-xl print:bg-slate-900 print:text-white print:p-2.5">
                                <Building2 size={28} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 print:text-black print:text-xl">POS Pro Store</h1>
                                <p className="text-xs text-slate-500 print:text-slate-600 font-medium mt-0.5">123 Retail Boulevard, Suite 400 • New York, NY 10001</p>
                                <p className="text-xs text-slate-500 print:text-slate-600 font-medium">Phone: (555) 019-2834 • Tax ID: XX-XXXXXXX</p>
                            </div>
                        </div>
                        <div className="text-left sm:text-right print:text-right w-full sm:w-auto">
                            <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 print:text-slate-800">TAX INVOICE</div>
                            <div className="text-xl font-mono font-bold text-slate-900 print:text-black mt-1 print:text-lg">{inv.invoice_number}</div>
                            <div className="text-xs text-slate-500 print:text-slate-600 mt-1">
                                Issued: {format(new Date(inv.issued_at || orderData.created_at), 'MMM dd, yyyy hh:mm a')}
                            </div>
                        </div>
                    </div>

                    {/* Meta Details */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 print:gap-4 bg-slate-50 print:bg-slate-50/60 p-6 print:p-4 rounded-xl print:rounded-lg border border-slate-100 print:border-slate-200">
                        <div>
                            <div className="text-xs text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">Billed To</div>
                            <div className="font-medium text-slate-900 print:text-black mt-1 print:text-sm">Walk-in Customer</div>
                            <div className="text-xs text-slate-500 print:text-slate-600 mt-0.5">Retail Counter Sale</div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">Payment Method</div>
                            <div className="font-medium text-slate-900 print:text-black mt-1 print:text-sm">{inv.payment_method || 'Cash / Card'}</div>
                            <div className="text-xs text-slate-500 print:text-slate-600 mt-0.5">Fully Paid</div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">Cashier Staff</div>
                            <div className="font-medium text-slate-900 print:text-black mt-1 print:text-sm">{cashier.name || `Staff #${orderData.user_id}`}</div>
                            <div className="text-xs text-slate-500 print:text-slate-600 mt-0.5">Shift ID: {cashier.role || 'Cashier'}</div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">Order Status</div>
                            <div className="mt-1">
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold print:text-xs ${orderData.status === 'Cancelled' ? 'bg-red-100 text-red-800 print:border print:border-red-300' : 'bg-emerald-100 text-emerald-800 print:border print:border-emerald-300'}`}>
                                    {orderData.status}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden border border-slate-200 rounded-xl print:border-slate-300 print:rounded-lg">
                        <table className="w-full text-sm text-left print:text-xs">
                            <thead className="bg-slate-100 print:bg-slate-100 text-slate-700 print:text-black font-semibold border-b border-slate-200 print:border-slate-300">
                                <tr>
                                    <th className="px-6 py-4 print:px-4 print:py-3">Item Description</th>
                                    <th className="px-6 py-4 print:px-4 print:py-3 font-mono text-xs">SKU</th>
                                    <th className="px-6 py-4 print:px-4 print:py-3 text-center">Qty</th>
                                    <th className="px-6 py-4 print:px-4 print:py-3 text-right">Unit Price</th>
                                    <th className="px-6 py-4 print:px-4 print:py-3 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 print:divide-slate-200">
                                {items.map((item, idx) => {
                                    const prod = item.products || {};
                                    const unitPrice = parseFloat(item.unit_price);
                                    const itemTotal = unitPrice * item.quantity;
                                    return (
                                        <tr key={item.id || idx} className="hover:bg-slate-50/50 print:hover:bg-transparent transition-colors">
                                            <td className="px-6 py-4 print:px-4 print:py-3 font-medium text-slate-900 print:text-black">
                                                {prod.name || `Product #${item.product_id}`}
                                            </td>
                                            <td className="px-6 py-4 print:px-4 print:py-3 font-mono text-xs text-slate-500 print:text-slate-600">
                                                {prod.sku || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 print:px-4 print:py-3 text-center font-semibold text-slate-900 print:text-black">
                                                {item.quantity}
                                            </td>
                                            <td className="px-6 py-4 print:px-4 print:py-3 text-right font-mono text-slate-600 print:text-slate-800">
                                                ${unitPrice.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 print:px-4 print:py-3 text-right font-mono font-bold text-slate-900 print:text-black">
                                                ${itemTotal.toFixed(2)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Summary Totals */}
                    <div className="flex justify-end pt-4 print:pt-2">
                        <div className="w-full sm:w-80 print:w-72 space-y-3 print:space-y-2 border-t border-slate-200 print:border-slate-300 pt-4 print:pt-3">
                            <div className="flex justify-between text-sm print:text-xs text-slate-600 print:text-slate-800 font-medium">
                                <span>Subtotal</span>
                                <span className="font-mono">${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm print:text-xs text-slate-600 print:text-slate-800 font-medium">
                                <span>Estimated Tax (8%)</span>
                                <span className="font-mono">${taxAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-lg print:text-base font-bold text-slate-900 print:text-black border-t border-slate-200 print:border-slate-300 pt-3 print:pt-2">
                                <span>Grand Total</span>
                                <span className="font-mono">${grandTotal.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer / Terms */}
                    <div className="border-t border-slate-200 print:border-slate-300 pt-8 print:pt-6 text-center space-y-1">
                        <p className="text-sm print:text-xs font-semibold text-slate-700 print:text-slate-900">Thank you for your business!</p>
                        <p className="text-xs print:text-[11px] text-slate-400 print:text-slate-500">If you have any questions about this invoice, please contact our support team at support@pospro.com</p>
                        <p className="text-xs print:text-[10px] text-slate-400 print:text-slate-500 font-mono mt-4 print:mt-2">Document generated securely by POS Pro Engine v2.1</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
