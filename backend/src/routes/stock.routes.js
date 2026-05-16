const express = require('express');
const { body } = require('express-validator');
const stockController = require('../controllers/stock.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');

const router = express.Router();

const adjustStockValidation = [
    body('product_id').isInt().withMessage('Valid Product ID is required'),
    body('quantity_change').isInt().withMessage('Quantity change must be an integer (positive to add, negative to deduct)')
];

/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: Stock and inventory management
 */

/**
 * @swagger
 * /stock:
 *   get:
 *     summary: Retrieve all stock levels
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stock list
 */
router.get('/', protect, stockController.getAll);

/**
 * @swagger
 * /stock/product/{productId}:
 *   get:
 *     summary: Get stock for a specific product
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product stock
 */
router.get('/product/:productId', protect, stockController.getByProduct);

/**
 * @swagger
 * /stock/adjust:
 *   post:
 *     summary: Adjust stock levels (+ or -)
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - product_id
 *               - quantity_change
 *             properties:
 *               product_id:
 *                 type: integer
 *               quantity_change:
 *                 type: integer
 *                 description: Positive to add, negative to deduct
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Stock adjusted successfully
 */
router.post('/adjust', protect, authorize('Admin', 'Manager'), adjustStockValidation, stockController.adjust);

module.exports = router;
