import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_EXPIRES_IN = '1h';

export const hashPassword = async (password) => {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
}

export const generateToken = (userId) => {
    return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });    
}

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    console.error('Token verification failed:', err);
  }
}