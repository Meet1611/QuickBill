import api from './axios';

class StockService {
    async getAll() {
        const response = await api.get(`/stock?t=${new Date().getTime()}`);
        return response.data.data;
    }

    async getByProductId(productId) {
        const response = await api.get(`/stock/product/${productId}`);
        return response.data.data;
    }

    async adjust(productId, quantityChange, location = 'Main Store') {
        const response = await api.post('/stock/adjust', {
            product_id: productId,
            quantity_change: quantityChange,
            location
        });
        return response.data.data;
    }
}

export default new StockService();
