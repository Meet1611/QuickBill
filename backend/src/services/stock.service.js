const stockRepository = require('../repositories/stock.repository');
const productRepository = require('../repositories/product.repository');

class StockService {
    async getAllStock() {
        return await stockRepository.findAll();
    }

    async getStockByProductId(productId) {
        return await stockRepository.findByProductId(productId);
    }

    async adjustStock(product_id, quantity_change, location = 'Main Store') {
        // Verify product exists
        const product = await productRepository.findById(product_id);
        if (!product) {
            throw Object.assign(new Error('Product not found'), { statusCode: 404 });
        }

        // Find existing stock entry
        const stockEntry = await stockRepository.findByProductAndLocation(product_id, location);

        if (stockEntry) {
            const newQuantity = stockEntry.quantity + quantity_change;
            if (newQuantity < 0) {
                throw Object.assign(new Error('Insufficient stock for this operation'), { statusCode: 400 });
            }
            return await stockRepository.update(stockEntry.id, newQuantity);
        } else {
            // Create new stock entry if it doesn't exist (only if adding positive stock)
            if (quantity_change < 0) {
                throw Object.assign(new Error('Cannot deduct from non-existent stock'), { statusCode: 400 });
            }
            return await stockRepository.create({
                product_id: parseInt(product_id),
                quantity: quantity_change,
                location
            });
        }
    }
}

module.exports = new StockService();
