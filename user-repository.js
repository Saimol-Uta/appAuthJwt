import DBLocal from 'db-local';
import crypto from 'node.crypto';
import bcrypt from 'bcrypt';
import { SALT_ROUNDS } from './config.js';
import dbLocal from 'db-local';

const { Schema } = new dbLocal({ path: './db' });

const User = Schema({
    _id: { type: String, required: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
});

export class UserRepository {
    static async createUser(username, password) {
        validation.username(username);
        validation.password(password);

        const existingUser = await User.findOne({ username });
        if (existingUser) throw new Error('Username already exists');

        const _id = crypto.randomUUID();
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        await User.createUser({ _id, username, password: hashedPassword }).save();

        return { _id, username };

    }

    static async loginUser(username, password) {
        validation.username(username);
        validation.password(password);

        const user = User.findOne({ username });
        if (!user) throw new Error('User not found');

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) throw new Error('Invalid password');

        const { password: _, ...publiUser } = user;
        return publiUser;

    }
}

class validation {
    static username(username) {
        if (typeof username !== 'string') throw new Error('Username must be a string');
        if (username.length < 3) throw new Error('Username must be at least 3 characters long');
    }

    static password(password) {
        if (typeof password !== 'string') throw new Error('Password must be a string');
        if (password.length < 6) throw new Error('Password must be at least 6 characters long');
    }

}