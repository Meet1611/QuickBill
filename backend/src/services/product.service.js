const productRepository = require('../repositories/product.repository');

class ProductService {
    async getAllProducts() {
        return await productRepository.findAll();
    }

    async getProductById(id) {
        const product = await productRepository.findById(id);
        if (!product) {
            throw Object.assign(new Error('Product not found'), { statusCode: 404 });
        }
        return product;
    }

    async createProduct(data) {
        const existingSku = await productRepository.findBySku(data.sku);
        if (existingSku) {
            throw Object.assign(new Error('A product with this SKU already exists'), { statusCode: 400 });
        }

        const existingName = await productRepository.findByName(data.name);
        if (existingName) {
            throw Object.assign(new Error('A product with this Name already exists'), { statusCode: 400 });
        }

        return await productRepository.create(data);
    }

    async updateProduct(id, data) {
        await this.getProductById(id); // Throws 404 if not found
        
        if (data.sku) {
            const existingSku = await productRepository.findBySku(data.sku);
            if (existingSku && existingSku.id !== parseInt(id)) {
                throw Object.assign(new Error('Another product with this SKU already exists'), { statusCode: 400 });
            }
        }

        if (data.name) {
            const existingName = await productRepository.findByName(data.name);
            if (existingName && existingName.id !== parseInt(id)) {
                throw Object.assign(new Error('Another product with this Name already exists'), { statusCode: 400 });
            }
        }

        return await productRepository.update(id, data);
    }

    async deleteProduct(id) {
        await this.getProductById(id); // Throws 404 if not found
        return await productRepository.delete(id);
    }
}

module.exports = new ProductService();
