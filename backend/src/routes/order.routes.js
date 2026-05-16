const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { protect } = require('../middlewares/auth.middleware');
const { body } = require('express-validator');

const createOrderValidation = [
    body('items').isArray({ min: 1 }).withMessage('Items must be an array with at least one item'),
    body('items.*.productId').isInt().withMessage('Each item must have a valid productId'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Each item must have a quantity of at least 1')
];

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Order management (Billing & History)
 */

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Place a new order (Sale)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Validation error or insufficient stock
 */
router.post('/', protect, createOrderValidation, orderController.create);

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Get all past orders
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of orders
 */
router.get('/', protect, orderController.getAll);

/**
 * @swagger
 * /orders/{id}/cancel:
 *   put:
 *     summary: Cancel an existing order and restore stock
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 *       400:
 *         description: Order already cancelled
 */
router.put('/:id/cancel', protect, orderController.cancel);

/**
 * @swagger
 * /orders/{id}/invoice:
 *   get:
 *     summary: Retrieve the printable invoice document for an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Complete invoice and order hierarchy
 *       404:
 *         description: Invoice not found
 */
router.get('/:id/invoice', protect, orderController.getInvoice);

module.exports = router;
