import api from './axios';

class ProductService {
    async getAll() {
        const response = await api.get(`/products?t=${new Date().getTime()}`);
        return response.data.data;
    }

    async getById(id) {
        const response = await api.get(`/products/${id}`);
        return response.data.data;
    }

    async create(productData) {
        const response = await api.post('/products', productData);
        return response.data.data;
    }

    async update(id, productData) {
        const response = await api.put(`/products/${id}`, productData);
        return response.data.data;
    }

    async delete(id) {
        const response = await api.delete(`/products/${id}`);
        return response.data;
    }
}

export default new ProductService();
