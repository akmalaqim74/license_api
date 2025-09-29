import { type Request, type Response, type NextFunction } from "express";
import { authRepository } from "@/api/auth/authRepository";
import { userRepository } from "@/api/user/userRepository";
import { logger } from "@/server";

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        guid: string;
        email: string;
        firstName: string;
        lastName: string;
        phoneNumber: string;
        profilePictureUrl: string | null;
        isEmailVerified: boolean;
        isPhoneVerified: boolean;
        preferencesData: any;
        createdAt: Date;
        updatedAt: Date;
      };
      guestSession?: {
        sessionId: string;
        isGuest: boolean;
      };
    }
  }
}

/**
 * Middleware to verify JWT access token
 */
export const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
        statusCode: 401
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        success: false,
        message: "Invalid token format. Use 'Bearer <token>'",
        statusCode: 401
      });
    }

    const token = parts[1];
    const { userGuid, isValid } = authRepository.verifyAccessToken(token);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired access token",
        statusCode: 401
      });
    }

    // Get user details
    const user = await userRepository.findById(userGuid);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
        statusCode: 401
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    logger.error(`Error verifying token: ${error}`);
    return res.status(500).json({
      success: false,
      message: "Internal server error during authentication",
      statusCode: 500
    });
  }
};

/**
 * Middleware to verify guest token
 */
export const verifyGuestToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Guest token required",
        statusCode: 401
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Guest') {
      return res.status(401).json({
        success: false,
        message: "Invalid guest token format. Use 'Guest <token>'",
        statusCode: 401
      });
    }

    const token = parts[1];
    const { sessionId, isValid } = authRepository.verifyGuestToken(token);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired guest token",
        statusCode: 401
      });
    }

    // Attach guest session to request
    req.guestSession = {
      sessionId,
      isGuest: true
    };
    
    next();
  } catch (error) {
    logger.error(`Error verifying guest token: ${error}`);
    return res.status(500).json({
      success: false,
      message: "Internal server error during guest authentication",
      statusCode: 500
    });
  }
};

/**
 * Middleware that accepts either user token or guest token
 */
export const verifyTokenOrGuest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required",
        statusCode: 401
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2) {
      return res.status(401).json({
        success: false,
        message: "Invalid token format",
        statusCode: 401
      });
    }

    const [tokenType, token] = parts;

    if (tokenType === 'Bearer') {
      // Try to verify as user token
      const { userGuid, isValid } = authRepository.verifyAccessToken(token);
      
      if (isValid) {
        const user = await userRepository.findById(userGuid);
        if (user) {
          req.user = user;
          return next();
        }
      }
    } else if (tokenType === 'Guest') {
      // Try to verify as guest token
      const { sessionId, isValid } = authRepository.verifyGuestToken(token);
      
      if (isValid) {
        req.guestSession = {
          sessionId,
          isGuest: true
        };
        return next();
      }
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      statusCode: 401
    });
  } catch (error) {
    logger.error(`Error verifying token or guest: ${error}`);
    return res.status(500).json({
      success: false,
      message: "Internal server error during authentication",
      statusCode: 500
    });
  }
};

/**
 * Optional authentication middleware - doesn't fail if no token provided
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return next(); // No token provided, continue without user
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return next(); // Invalid format, continue without user
    }

    const token = parts[1];
    const { userGuid, isValid } = authRepository.verifyAccessToken(token);

    if (isValid) {
      const user = await userRepository.findById(userGuid);
      if (user) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    logger.error(`Error in optional auth: ${error}`);
    next(); // Continue even if there's an error
  }
};