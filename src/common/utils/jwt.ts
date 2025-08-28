// src/common/utils/jwt.ts
import { Secret } from 'jsonwebtoken';
import jwt from 'jsonwebtoken';

export const jwtConfig = {
    jwt: {
        // This is the key part - cast as any to bypass TypeScript type checking
        secret: process.env.JWT_SECRET || 'test' as any as Secret,
        expiresIn: '7d',
    },
    otp: {
        expirationTimeMs: 10 * 60 * 1000, // 10 minutes
        maxAttempts: 5,
    }
};
export const signToken = (payload: any, options?: jwt.SignOptions): string => {
    const secret = process.env.JWT_SECRET || 'test';
    return jwt.sign(payload, secret, options);
};

export const verifyToken = <T = any>(token: string): T | null => {
    try {
        const secret = process.env.JWT_SECRET || 'test';
        return jwt.verify(token, secret) as T;
    } catch (error) {
        return null;
    }
};