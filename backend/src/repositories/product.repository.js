const prisma = require('../config/db');

class ProductRepository {
    async findAll() {
        return await prisma.products.findMany({
            include: { categories: true, stock: true }
        });
    }

    async findById(id) {
        return await prisma.products.findUnique({
            where: { id: parseInt(id) },
            include: { categories: true, stock: true }
        });
    }

    async findBySku(sku) {
        return await prisma.products.findUnique({
            where: { sku }
        });
    }

    async findByName(name) {
        return await prisma.products.findFirst({
            where: { name }
        });
    }

    async create(data) {
        return await prisma.products.create({ data });
    }

    async update(id, data) {
        return await prisma.products.update({
            where: { id: parseInt(id) },
            data
        });
    }

    async delete(id) {
        // Run as a transaction: Delete associated stock first, then the product.
        // This prevents the Foreign Key Constraint Failed error (P2003).
        return await prisma.$transaction([
            prisma.stock.deleteMany({
                where: { product_id: parseInt(id) }
            }),
            prisma.products.delete({
                where: { id: parseInt(id) }
            })
        ]);
    }
}

module.exports = new ProductRepository();
