const orderRepository = require('../repositories/order.repository');
const productRepository = require('../repositories/product.repository');
const prisma = require('../config/db'); // Needed to fetch stock manually before transaction

class OrderService {
    
    async placeOrder(userId, items) {
        if (!items || items.length === 0) {
            throw Object.assign(new Error('Order must contain at least one item'), { statusCode: 400 });
        }

        let totalAmount = 0;
        const orderItemsToSave = [];
        const stockUpdates = [];

        // Validate each item
        for (const item of items) {
            const { productId, quantity } = item;
            
            if (quantity <= 0) {
                throw Object.assign(new Error('Quantity must be greater than 0'), { statusCode: 400 });
            }

            // Fetch product to get exact current price (Locking the price permanently)
            const product = await productRepository.findById(productId);
            if (!product) {
                throw Object.assign(new Error(`Product ID ${productId} not found`), { statusCode: 404 });
            }

            // Fetch stock
            const stockRecord = await prisma.stock.findFirst({
                where: { product_id: productId }
            });

            const currentStock = stockRecord ? stockRecord.quantity : 0;

            // Strict Stock Enforcement (Blocked Clearly)
            if (currentStock < quantity) {
                throw Object.assign(new Error(`Insufficient stock for ${product.name}. Requested: ${quantity}, Available: ${currentStock}`), { statusCode: 400 });
            }

            // Calculate cost
            const unitPrice = parseFloat(product.price);
            totalAmount += unitPrice * quantity;

            orderItemsToSave.push({
                productId,
                quantity,
                unitPrice
            });

            stockUpdates.push({
                stockId: stockRecord.id,
                newQuantity: currentStock - quantity
            });
        }

        // Execute Transaction
        const order = await orderRepository.createOrderTransaction(userId, totalAmount, orderItemsToSave, stockUpdates);
        return order;
    }

    async getAllOrders() {
        return await orderRepository.getAll();
    }

    async cancelOrder(orderId) {
        const order = await orderRepository.getById(orderId);
        if (!order) {
            throw Object.assign(new Error('Order not found'), { statusCode: 404 });
        }

        if (order.status === 'Cancelled') {
            throw Object.assign(new Error('Order is already cancelled'), { statusCode: 400 });
        }

        // Prepare stock restorations based on what was sold
        const stockRestorations = order.order_items.map(item => ({
            productId: item.product_id,
            quantity: item.quantity
        }));

        // Execute Transaction
        const cancelledOrder = await orderRepository.cancelOrderTransaction(orderId, stockRestorations);
        return cancelledOrder;
    }

    async getOrderInvoice(orderId) {
        const order = await orderRepository.getById(orderId);
        if (!order) {
            throw Object.assign(new Error('Order not found'), { statusCode: 404 });
        }
        if (!order.invoices) {
            // Auto-attach fallback invoice details for legacy orders created before the invoice module
            order.invoices = {
                invoice_number: `INV-LEGACY-${order.id.toString().padStart(4, '0')}`,
                amount_paid: order.total_amount,
                payment_method: 'Cash / Card',
                issued_at: order.created_at
            };
        }
        return order;
    }
}

module.exports = new OrderService();
