const { validationResult } = require('express-validator');
const stockService = require('../services/stock.service');

class StockController {
    async getAll(req, res, next) {
        try {
            const stock = await stockService.getAllStock();
            res.status(200).json({ success: true, data: stock });
        } catch (error) {
            next(error);
        }
    }

    async getByProduct(req, res, next) {
        try {
            const stock = await stockService.getStockByProductId(req.params.productId);
            res.status(200).json({ success: true, data: stock });
        } catch (error) {
            next(error);
        }
    }

    async adjust(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const { product_id, quantity_change, location } = req.body;
            const updatedStock = await stockService.adjustStock(product_id, quantity_change, location);
            
            res.status(200).json({ success: true, data: updatedStock });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new StockController();
