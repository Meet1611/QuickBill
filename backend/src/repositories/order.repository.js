const prisma = require('../config/db');

class OrderRepository {
    
    // Executes the creation of an order, its items, and stock deductions within a single transaction
    async createOrderTransaction(userId, totalAmount, orderItems, stockUpdates) {
        return await prisma.$transaction(async (tx) => {
            // 1. Create the Order
            const order = await tx.orders.create({
                data: {
                    user_id: userId,
                    total_amount: totalAmount,
                    status: 'Confirmed'
                }
            });

            // 2. Create the Order Items (Linking them to the newly created order)
            const itemsData = orderItems.map(item => ({
                order_id: order.id,
                product_id: item.productId,
                quantity: item.quantity,
                unit_price: item.unitPrice
            }));
            
            await tx.order_items.createMany({
                data: itemsData
            });

            // 3. Deduct the Stock
            for (const update of stockUpdates) {
                await tx.stock.update({
                    where: { id: update.stockId },
                    data: { quantity: update.newQuantity }
                });
            }

            // 4. Create the Invoice Document
            const invoiceNum = `INV-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${order.id.toString().padStart(4, '0')}`;
            await tx.invoices.create({
                data: {
                    order_id: order.id,
                    invoice_number: invoiceNum,
                    amount_paid: totalAmount,
                    payment_method: 'Cash / Card'
                }
            });

            return order;
        });
    }

    // Retrieves all orders with their items, product details, and invoices
    async getAll() {
        return await prisma.orders.findMany({
            include: {
                order_items: {
                    include: {
                        products: true
                    }
                },
                invoices: true,
                users: {
                    select: { name: true, email: true }
                }
            },
            orderBy: {
                created_at: 'desc'
            }
        });
    }

    async getById(id) {
        return await prisma.orders.findUnique({
            where: { id: parseInt(id) },
            include: {
                order_items: {
                    include: {
                        products: true
                    }
                },
                invoices: true,
                users: {
                    select: { name: true, email: true, role: true }
                }
            }
        });
    }

    // Executes the cancellation of an order and restores the stock within a transaction
    async cancelOrderTransaction(orderId, stockRestorations) {
        return await prisma.$transaction(async (tx) => {
            // 1. Mark order as Cancelled
            const order = await tx.orders.update({
                where: { id: parseInt(orderId) },
                data: { status: 'Cancelled' }
            });

            // 2. Restore the Stock
            for (const restore of stockRestorations) {
                // Find existing stock record or create one if it somehow got deleted
                const existingStock = await tx.stock.findFirst({
                    where: { product_id: restore.productId }
                });

                if (existingStock) {
                    await tx.stock.update({
                        where: { id: existingStock.id },
                        data: { quantity: existingStock.quantity + restore.quantity }
                    });
                } else {
                    await tx.stock.create({
                        data: {
                            product_id: restore.productId,
                            quantity: restore.quantity,
                            location: 'Main Store'
                        }
                    });
                }
            }

            return order;
        });
    }
}

module.exports = new OrderRepository();
