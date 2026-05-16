import api from './axios';

class OrderService {
    async create(items) {
        const response = await api.post('/orders', { items });
        return response.data;
    }

    async getAll() {
        // Cache busting added to ensure latest order history
        const response = await api.get(`/orders?t=${new Date().getTime()}`);
        return response.data.data;
    }

    async cancel(id) {
        const response = await api.put(`/orders/${id}/cancel`);
        return response.data;
    }

    async getInvoice(id) {
        const response = await api.get(`/orders/${id}/invoice?t=${new Date().getTime()}`);
        return response.data.data;
    }
}

export default new OrderService();
