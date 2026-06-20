import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import dbConnect from './dbConnect';
import User from '@/models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';
const TOKEN_COOKIE_NAME = 'ecommerce_token';

export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Resolves the currently authenticated user from HTTP-only cookies.
 * Works inside Next.js Server Components and API Route handlers.
 */
export async function getCurrentUser() {
  try {
    await dbConnect();
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get(TOKEN_COOKIE_NAME);
    
    if (!tokenCookie || !tokenCookie.value) {
      return null;
    }

    const decoded = verifyToken(tokenCookie.value);
    if (!decoded || !decoded.userId) {
      return null;
    }

    const user = await User.findById(decoded.userId).select('-password');
    return user;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
}

export function setAuthCookie(cookieStore, token) {
  cookieStore.set(TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

export function removeAuthCookie(cookieStore) {
  cookieStore.set(TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });
}
