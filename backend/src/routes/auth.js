import express from 'express';
import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

//register user
router.post('/register', async (req, res) => {
    const { email, displayName, password } = req.body;
    if (!email || !displayName || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return res.status(400).json({ message: 'User Already Exists' });
        const passwordHash = await hashPassword(password);
        const user = await prisma.user.create({
            data: { email, displayName, passwordHash }
        })
        const token = generateToken(user.id);
        res.json({ token, user: { id: user.id, displayNmae: user.displayName, email: user.email } })
    } catch (error) {
        console.error("Register error:", error);
        return res.status(500).json({ error: "Something went wrong" });
    }
})

//login user
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Fields are empty' })
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid Credentials!!!' });
    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) return res.status(401).json({ message: 'Invalid Credentials!!!' });
    const token = generateToken(user.id);
    res.json({ token, user: { id: user.id, displayName: user.displayName, email: user.email } });
})

export default router; 