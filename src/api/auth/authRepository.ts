import { supabase } from "@/database/supabase";
import { userRepository } from "@/api/user/userRepository";
import { logger } from "@/server";
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export class AuthRepository {
    private readonly phoneVerificationTableName = "dt_phone_verification";

    /**
     * Authenticate user with email and password
     */
    async authenticateUser(email: string, password: string): Promise<{ user: any; isValid: boolean }> {
        try {
            const user = await userRepository.findByEmail(email);
            if (!user) {
                return { user: null, isValid: false };
            }

            const isValid = await userRepository.verifyPassword(user.guid, password);
            return { user, isValid };
        } catch (error) {
            logger.error(`Error authenticating user with email ${email}:`, error);
            throw error;
        }
    }

    /**
     * Generate JWT tokens
     */
    generateTokens(userGuid: string): { accessToken: string; refreshToken: string; expiresIn: number } {
        const accessTokenSecret = process.env.JWT_ACCESS_SECRET || 'access-secret';
        const refreshTokenSecret = process.env.JWT_REFRESH_SECRET || 'refresh-secret';
        
        const accessTokenExpiry = '15m';
        const refreshTokenExpiry = '7d';
        const expiresIn = 15 * 60; // 15 minutes in seconds

        const accessToken = jwt.sign(
            { userGuid, type: 'access' },
            accessTokenSecret,
            { expiresIn: accessTokenExpiry }
        );

        const refreshToken = jwt.sign(
            { userGuid, type: 'refresh' },
            refreshTokenSecret,
            { expiresIn: refreshTokenExpiry }
        );

        return { accessToken, refreshToken, expiresIn };
    }

    /**
     * Verify access token
     */
    verifyAccessToken(token: string): { userGuid: string; isValid: boolean } {
        try {
            const accessTokenSecret = process.env.JWT_ACCESS_SECRET || 'access-secret';
            const decoded = jwt.verify(token, accessTokenSecret) as any;
            
            if (decoded.type !== 'access') {
                return { userGuid: '', isValid: false };
            }

            return { userGuid: decoded.userGuid, isValid: true };
        } catch (error) {
            return { userGuid: '', isValid: false };
        }
    }

    /**
     * Verify refresh token
     */
    verifyRefreshToken(token: string): { userGuid: string; isValid: boolean } {
        try {
            const refreshTokenSecret = process.env.JWT_REFRESH_SECRET || 'refresh-secret';
            const decoded = jwt.verify(token, refreshTokenSecret) as any;
            
            if (decoded.type !== 'refresh') {
                return { userGuid: '', isValid: false };
            }

            return { userGuid: decoded.userGuid, isValid: true };
        } catch (error) {
            return { userGuid: '', isValid: false };
        }
    }

    /**
     * Generate guest token
     */
    generateGuestToken(sessionId: string): { guestToken: string; expiresIn: number } {
        const guestTokenSecret = process.env.JWT_GUEST_SECRET || 'guest-secret';
        const expiresIn = 24 * 60 * 60; // 24 hours in seconds

        const guestToken = jwt.sign(
            { sessionId, type: 'guest' },
            guestTokenSecret,
            { expiresIn: '24h' }
        );

        return { guestToken, expiresIn };
    }

    /**
     * Verify guest token
     */
    verifyGuestToken(token: string): { sessionId: string; isValid: boolean } {
        try {
            const guestTokenSecret = process.env.JWT_GUEST_SECRET || 'guest-secret';
            const decoded = jwt.verify(token, guestTokenSecret) as any;
            
            if (decoded.type !== 'guest') {
                return { sessionId: '', isValid: false };
            }

            return { sessionId: decoded.sessionId, isValid: true };
        } catch (error) {
            return { sessionId: '', isValid: false };
        }
    }

    /**
     * Send phone verification code
     */
    async sendPhoneVerification(phoneNumber: string): Promise<string> {
        try {
            // Generate 6-digit code
            const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            // Delete any existing verification for this phone number
            await supabase
                .from(this.phoneVerificationTableName)
                .delete()
                .eq('phone_number', phoneNumber);

            // Create new verification record
            await supabase
                .from(this.phoneVerificationTableName)
                .insert({
                    phone_number: phoneNumber,
                    verification_code: verificationCode,
                    expires_at: expiresAt.toISOString(),
                    attempts: 0,
                    is_verified: false,
                    created_at: new Date().toISOString(),
                });

            // TODO: In production, integrate with SMS service (Twilio, AWS SNS, etc.)
            logger.info(`Verification code for ${phoneNumber}: ${verificationCode}`);

            return verificationCode; // In production, don't return the code
        } catch (error) {
            logger.error(`Error sending phone verification to ${phoneNumber}:`, error);
            throw error;
        }
    }

    /**
     * Verify phone verification code
     */
    async verifyPhoneCode(phoneNumber: string, code: string): Promise<boolean> {
        try {
            // Get verification record
            const { data: verification, error } = await supabase
                .from(this.phoneVerificationTableName)
                .select('*')
                .eq('phone_number', phoneNumber)
                .eq('verification_code', code)
                .eq('is_verified', false)
                .gte('expires_at', new Date().toISOString())
                .single();

            if (error || !verification) {
                // Increment attempts if verification exists
                await supabase
                    .from(this.phoneVerificationTableName)
                    .update({ attempts: supabase.sql`attempts + 1` })
                    .eq('phone_number', phoneNumber);

                return false;
            }

            // Mark as verified
            await supabase
                .from(this.phoneVerificationTableName)
                .update({ is_verified: true })
                .eq('guid', verification.guid);

            return true;
        } catch (error) {
            logger.error(`Error verifying phone code for ${phoneNumber}:`, error);
            throw error;
        }
    }

    /**
     * Generate password reset token
     */
    generatePasswordResetToken(email: string): string {
        const resetTokenSecret = process.env.JWT_RESET_SECRET || 'reset-secret';
        
        return jwt.sign(
            { email, type: 'reset' },
            resetTokenSecret,
            { expiresIn: '1h' }
        );
    }

    /**
     * Verify password reset token
     */
    verifyPasswordResetToken(token: string): { email: string; isValid: boolean } {
        try {
            const resetTokenSecret = process.env.JWT_RESET_SECRET || 'reset-secret';
            const decoded = jwt.verify(token, resetTokenSecret) as any;
            
            if (decoded.type !== 'reset') {
                return { email: '', isValid: false };
            }

            return { email: decoded.email, isValid: true };
        } catch (error) {
            return { email: '', isValid: false };
        }
    }

    /**
     * Hash password
     */
    async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, 12);
    }

    /**
     * Compare password
     */
    async comparePassword(password: string, hash: string): Promise<boolean> {
        return await bcrypt.compare(password, hash);
    }

    /**
     * Generate session ID for guest users
     */
    generateSessionId(): string {
        return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}

export const authRepository = new AuthRepository();