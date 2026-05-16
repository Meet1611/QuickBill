const prisma = require('../config/db');

class StockRepository {
    async findAll() {
        return await prisma.stock.findMany({
            include: { products: true }
        });
    }

    async findByProductId(product_id) {
        return await prisma.stock.findMany({
            where: { product_id: parseInt(product_id) }
        });
    }

    async findByProductAndLocation(product_id, location) {
        return await prisma.stock.findFirst({
            where: { 
                product_id: parseInt(product_id),
                location: location || null
            }
        });
    }

    async create(data) {
        return await prisma.stock.create({ data });
    }

    async update(id, quantity) {
        return await prisma.stock.update({
            where: { id: parseInt(id) },
            data: { quantity }
        });
    }
}

module.exports = new StockRepository();
