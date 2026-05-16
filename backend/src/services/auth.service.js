const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');

class AuthService {
    generateToken(userId, role) {
        return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
            expiresIn: '30d',
        });
    }

    async register(name, email, password, role = 'Cashier') {
        const userExists = await userRepository.findByEmail(email);

        if (userExists) {
            throw Object.assign(new Error('User already exists'), { statusCode: 400 });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await userRepository.create({
            name,
            email,
            password: hashedPassword,
            role,
        });

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: this.generateToken(user.id, user.role),
        };
    }

    async login(email, password) {
        const user = await userRepository.findByEmail(email);

        if (!user) {
            throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
        }

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: this.generateToken(user.id, user.role),
        };
    }

    async getAllUsers() {
        return await userRepository.findAll();
    }

    async deleteUser(id) {
        const user = await userRepository.findById(id);
        if (!user) {
            throw Object.assign(new Error('User not found'), { statusCode: 404 });
        }
        if (user.role === 'Admin') {
            throw Object.assign(new Error('Cannot delete an Administrator account'), { statusCode: 400 });
        }
        await userRepository.delete(id);
        return { success: true, message: 'User deleted successfully' };
    }
}

module.exports = new AuthService();
