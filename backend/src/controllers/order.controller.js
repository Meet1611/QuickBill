const { validationResult } = require('express-validator');
const orderService = require('../services/order.service');

class OrderController {
    async create(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const userId = req.user.id;
            const items = req.body.items; // Expecting [{ productId: 1, quantity: 2 }]
            
            const order = await orderService.placeOrder(userId, items);
            res.status(201).json({ success: true, data: order });
        } catch (error) {
            next(error);
        }
    }

    async getAll(req, res, next) {
        try {
            const orders = await orderService.getAllOrders();
            res.status(200).json({ success: true, data: orders });
        } catch (error) {
            next(error);
        }
    }

    async cancel(req, res, next) {
        try {
            const orderId = req.params.id;
            const cancelledOrder = await orderService.cancelOrder(orderId);
            res.status(200).json({ success: true, data: cancelledOrder });
        } catch (error) {
            next(error);
        }
    }

    async getInvoice(req, res, next) {
        try {
            const orderId = req.params.id;
            const invoiceData = await orderService.getOrderInvoice(orderId);
            res.status(200).json({ success: true, data: invoiceData });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new OrderController();
