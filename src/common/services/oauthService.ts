// ================== LIBRARY IMPORTS ==================
import { supabase } from '@/database/supabase';
import { User_Repository } from '@/api/DtUser/DtUserRepository';
import { UserRole_Repository } from '@/api/DtUserRole/DtUserRoleRepository';
import { UserLog_Repository } from '@/api/DtUserLog/DtUserLogRepository';
import { signToken } from '@/common/utils/jwt';
import { logger } from '@/server';

export class OAuthService {
    /**
     * Handle OAuth callback from Supabase
     * This syncs the Supabase auth user with our dt_user table
     */
    async handleOAuthCallback(supabaseAccessToken: string, ipAddress?: string, userAgent?: string) {
        try {
            // Get user from Supabase using the access token
            const { data: { user }, error } = await supabase.auth.getUser(supabaseAccessToken);

            if (error || !user) {
                throw new Error('Invalid Supabase token');
            }

            // Extract OAuth provider info
            const provider = user.app_metadata?.provider || 'supabase';
            const oauthId = user.id;
            const email = user.email;
            const phone = user.phone;

            // Sync or create user in dt_user table
            const dtUser = await User_Repository.createOrUpdateOAuth({
                user_oauth_provider: provider,
                user_oauth_id: oauthId,
                user_email: email,
                user_mobile: phone,
            });

            // Ensure user has customer role
            const hasCustomerRole = await UserRole_Repository.hasRole(dtUser.user_id, 'customer');
            if (!hasCustomerRole) {
                await UserRole_Repository.create({
                    usro_user_id: dtUser.user_id,
                    usro_role_name: 'customer',
                    usro_is_active: true,
                });
            }

            // Log the OAuth login
            await UserLog_Repository.logAction(
                dtUser.user_id,
                'oauth_login',
                ipAddress,
                userAgent,
                { provider }
            );

            // Generate our own JWT token
            const token = signToken({
                user_id: dtUser.user_id,
                user_guid: dtUser.user_guid,
                user_email: dtUser.user_email,
                user_mobile: dtUser.user_mobile,
                user_is_guest: dtUser.user_is_guest,
            });

            return {
                user: dtUser,
                token,
                supabaseUser: user,
            };
        } catch (error) {
            logger.error(`OAuth callback error: ${error}`);
            throw error;
        }
    }

    /**
     * Initiate OAuth sign in with provider
     * Returns the OAuth URL to redirect the user to
     */
    async initiateOAuthSignIn(provider: 'google' | 'facebook' | 'github' | 'azure' | 'apple', redirectTo?: string) {
        try {
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: provider,
                options: {
                    redirectTo: redirectTo || `${process.env.FRONTEND_URL}/auth/callback`,
                }
            });

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            logger.error(`OAuth initiation error: ${error}`);
            throw error;
        }
    }

    /**
     * Sign out from Supabase
     */
    async signOut(userId: number, ipAddress?: string, userAgent?: string) {
        try {
            // Log the logout
            await UserLog_Repository.logAction(
                userId,
                'logout',
                ipAddress,
                userAgent
            );

            // Sign out from Supabase
            const { error } = await supabase.auth.signOut();

            if (error) {
                throw error;
            }

            return true;
        } catch (error) {
            logger.error(`Sign out error: ${error}`);
            throw error;
        }
    }

    /**
     * Refresh Supabase session
     */
    async refreshSession(refreshToken: string) {
        try {
            const { data, error } = await supabase.auth.refreshSession({
                refresh_token: refreshToken,
            });

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            logger.error(`Refresh session error: ${error}`);
            throw error;
        }
    }

    /**
     * Verify email with Supabase OTP
     */
    async verifyEmail(token: string, type: 'signup' | 'email_change' | 'recovery') {
        try {
            const { data, error } = await supabase.auth.verifyOtp({
                token_hash: token,
                type: type,
            });

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            logger.error(`Email verification error: ${error}`);
            throw error;
        }
    }

    /**
     * Send password reset email via Supabase
     */
    async sendPasswordResetEmail(email: string) {
        try {
            const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${process.env.FRONTEND_URL}/auth/reset-password`,
            });

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            logger.error(`Password reset email error: ${error}`);
            throw error;
        }
    }

    /**
     * Update password in Supabase
     */
    async updatePassword(newPassword: string) {
        try {
            const { data, error } = await supabase.auth.updateUser({
                password: newPassword,
            });

            if (error) {
                throw error;
            }

            return data;
        } catch (error) {
            logger.error(`Password update error: ${error}`);
            throw error;
        }
    }
}

export const OAuth_Service = new OAuthService();
