const { validationResult } = require('express-validator');
const productService = require('../services/product.service');

class ProductController {
    async getAll(req, res, next) {
        try {
            const products = await productService.getAllProducts();
            res.status(200).json({ success: true, data: products });
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const product = await productService.getProductById(req.params.id);
            res.status(200).json({ success: true, data: product });
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const { name, sku, price, category_id } = req.body;
            const product = await productService.createProduct({ name, sku, price, category_id });
            res.status(201).json({ success: true, data: product });
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const product = await productService.updateProduct(req.params.id, req.body);
            res.status(200).json({ success: true, data: product });
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            await productService.deleteProduct(req.params.id);
            res.status(200).json({ success: true, message: 'Product deleted successfully' });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ProductController();
