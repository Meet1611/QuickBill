const prisma = require('../config/db');

class UserRepository {
    async findByEmail(email) {
        return await prisma.users.findUnique({
            where: { email },
        });
    }

    async create(userData) {
        return await prisma.users.create({
            data: userData,
        });
    }

    async findById(id) {
        return await prisma.users.findUnique({
            where: { id: parseInt(id) },
            select: { id: true, name: true, email: true, role: true }
        });
    }

    async findAll() {
        return await prisma.users.findMany({
            select: { id: true, name: true, email: true, role: true },
            orderBy: { id: 'desc' }
        });
    }

    async delete(id) {
        return await prisma.users.delete({
            where: { id: parseInt(id) }
        });
    }
}

module.exports = new UserRepository();
