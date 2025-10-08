// ================== LIBRARY IMPORTS ==================
import { Request, Response, NextFunction } from 'express';
import { supabase } from '@/database/supabase';
import { verifyToken } from '@/common/utils/jwt';

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: {
                user_id: number;
                user_guid: string;
                user_email?: string;
                user_mobile?: string;
                user_is_guest: boolean;
            };
        }
    }
}

/**
 * Middleware to verify JWT token
 */
export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify our custom JWT token
        const decoded = verifyToken(token);

        if (!decoded) {
            return res.status(401).json({ error: 'Invalid or expired token' });
        }

        req.user = decoded as any;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Authentication failed' });
    }
};

/**
 * Middleware to verify Supabase session token
 * Use this for OAuth authenticated users
 */
export const requireSupabaseAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.substring(7);

        // Verify Supabase JWT token
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            return res.status(401).json({ error: 'Invalid Supabase token' });
        }

        // User is authenticated via Supabase
        // You can attach user info to request
        req.user = {
            user_id: 0, // Will be set after syncing with dt_user
            user_guid: user.id,
            user_email: user.email,
            user_mobile: user.phone,
            user_is_guest: false,
        } as any;

        next();
    } catch (error) {
        return res.status(401).json({ error: 'Authentication failed' });
    }
};

/**
 * Optional auth - doesn't fail if no token provided
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const decoded = verifyToken(token);

            if (decoded) {
                req.user = decoded as any;
            }
        }

        next();
    } catch (error) {
        next(); // Continue even if token verification fails
    }
};

/**
 * Check if user has specific role
 */
export const requireRole = (roleName: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            // Import here to avoid circular dependency
            const { UserRole_Repository } = await import('@/api/DtUserRole/DtUserRoleRepository');

            const hasRole = await UserRole_Repository.hasRole(req.user.user_id, roleName);

            if (!hasRole) {
                return res.status(403).json({ error: `Requires ${roleName} role` });
            }

            next();
        } catch (error) {
            return res.status(500).json({ error: 'Role check failed' });
        }
    };
};

/**
 * Check if user has any of the specified roles
 */
export const requireAnyRole = (roleNames: string[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Not authenticated' });
            }

            const { UserRole_Repository } = await import('@/api/DtUserRole/DtUserRoleRepository');

            for (const roleName of roleNames) {
                const hasRole = await UserRole_Repository.hasRole(req.user.user_id, roleName);
                if (hasRole) {
                    return next();
                }
            }

            return res.status(403).json({ error: `Requires one of: ${roleNames.join(', ')}` });
        } catch (error) {
            return res.status(500).json({ error: 'Role check failed' });
        }
    };
};
