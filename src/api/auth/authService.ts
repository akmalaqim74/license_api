import { StatusCodes } from "http-status-codes";

import { authRepository } from "@/api/auth/authRepository";
import { userRepository } from "@/api/user/userRepository";
import type { AuthResponse, GuestAuthResponse, GuestUserRequest, LoginRequest, RefreshResponse, RegisterRequest } from "@/api/auth/authModel";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class AuthService {
  /**
   * User registration
   */
  async register(userData: RegisterRequest): Promise<ServiceResponse<AuthResponse | null>> {
    try {
      // Check if user already exists
      const existingUser = await userRepository.findByEmail(userData.email);
      if (existingUser) {
        return ServiceResponse.failure(
          "User with this email already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Check if phone number already exists
      const existingPhone = await userRepository.findByPhoneNumber(userData.phoneNumber);
      if (existingPhone) {
        return ServiceResponse.failure(
          "User with this phone number already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Hash password
      const hashedPassword = await authRepository.hashPassword(userData.password);

      // Create user
      const userGuid = await userRepository.create({
        email: userData.email,
        phoneNumber: userData.phoneNumber,
        firstName: userData.firstName,
        lastName: userData.lastName,
        passwordHash: hashedPassword,
        profilePictureUrl: userData.profilePictureUrl || null,
        isEmailVerified: false,
        isPhoneVerified: false,
        preferencesData: null,
      });

      // Get created user
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "Failed to create user",
          null,
          StatusCodes.INTERNAL_SERVER_ERROR
        );
      }

      // Generate tokens
      const { accessToken, refreshToken, expiresIn } = authRepository.generateTokens(userGuid);

      const response: AuthResponse = {
        accessToken,
        refreshToken,
        tokenType: "Bearer",
        expiresIn,
        user: {
          guid: user.guid,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          profilePictureUrl: user.profilePictureUrl,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          preferencesData: user.preferencesData,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      };

      return ServiceResponse.success(
        "User registered successfully",
        response,
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error registering user: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while registering user.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * User login
   */
  async login(credentials: LoginRequest): Promise<ServiceResponse<AuthResponse | null>> {
    try {
      // Authenticate user
      const { user, isValid } = await authRepository.authenticateUser(credentials.email, credentials.password);

      if (!isValid || !user) {
        return ServiceResponse.failure(
          "Invalid email or password",
          null,
          StatusCodes.UNAUTHORIZED
        );
      }

      // Generate tokens
      const { accessToken, refreshToken, expiresIn } = authRepository.generateTokens(user.guid);

      const response: AuthResponse = {
        accessToken,
        refreshToken,
        tokenType: "Bearer",
        expiresIn,
        user: {
          guid: user.guid,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          profilePictureUrl: user.profilePictureUrl,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          preferencesData: user.preferencesData,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      };

      return ServiceResponse.success(
        "Login successful",
        response,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error during login: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred during login.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<ServiceResponse<RefreshResponse | null>> {
    try {
      // Verify refresh token
      const { userGuid, isValid } = authRepository.verifyRefreshToken(refreshToken);

      if (!isValid) {
        return ServiceResponse.failure(
          "Invalid refresh token",
          null,
          StatusCodes.UNAUTHORIZED
        );
      }

      // Generate new tokens
      const { accessToken, refreshToken: newRefreshToken, expiresIn } = authRepository.generateTokens(userGuid);

      const response: RefreshResponse = {
        accessToken,
        refreshToken: newRefreshToken,
        tokenType: "Bearer",
        expiresIn,
      };

      return ServiceResponse.success(
        "Token refreshed successfully",
        response,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error refreshing token: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while refreshing token.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Create guest user session
   */
  async createGuestUser(guestData: GuestUserRequest): Promise<ServiceResponse<GuestAuthResponse | null>> {
    try {
      // Generate session ID
      const sessionId = authRepository.generateSessionId();

      // Generate guest token
      const { guestToken, expiresIn } = authRepository.generateGuestToken(sessionId);

      const response: GuestAuthResponse = {
        guestToken,
        tokenType: "Guest",
        expiresIn,
        guestUser: {
          sessionId,
          firstName: guestData.firstName,
          lastName: guestData.lastName,
          phoneNumber: guestData.phoneNumber,
          email: guestData.email || null,
          isGuest: true,
        },
      };

      return ServiceResponse.success(
        "Guest session created successfully",
        response,
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating guest user: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating guest user.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Send phone verification code
   */
  async sendPhoneVerification(phoneNumber: string): Promise<ServiceResponse<{ success: boolean; code?: string } | null>> {
    try {
      const verificationCode = await authRepository.sendPhoneVerification(phoneNumber);

      // In development, return the code for testing purposes
      const isDevelopment = process.env.NODE_ENV === 'development';
      
      return ServiceResponse.success(
        "Verification code sent successfully",
        { 
          success: true,
          ...(isDevelopment && { code: verificationCode })
        },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error sending phone verification: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while sending verification code.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Verify phone code
   */
  async verifyPhoneCode(phoneNumber: string, code: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      const isValid = await authRepository.verifyPhoneCode(phoneNumber, code);

      if (!isValid) {
        return ServiceResponse.failure(
          "Invalid or expired verification code",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Update user phone verification status if user exists
      const user = await userRepository.findByPhoneNumber(phoneNumber);
      if (user && !user.isPhoneVerified) {
        await userRepository.updatePhoneVerificationStatus(user.guid, true);
      }

      return ServiceResponse.success(
        "Phone verified successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error verifying phone code: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while verifying phone code.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Forgot password - send reset token
   */
  async forgotPassword(email: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findByEmail(email);
      if (!user) {
        // Don't reveal if email exists or not for security
        return ServiceResponse.success(
          "If an account with this email exists, a password reset link has been sent",
          { success: true },
          StatusCodes.OK
        );
      }

      // Generate reset token
      const resetToken = authRepository.generatePasswordResetToken(email);

      // TODO: In production, send email with reset link
      logger.info(`Password reset token for ${email}: ${resetToken}`);

      return ServiceResponse.success(
        "If an account with this email exists, a password reset link has been sent",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error in forgot password: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while processing forgot password request.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Verify reset token
      const { email, isValid } = authRepository.verifyPasswordResetToken(token);

      if (!isValid) {
        return ServiceResponse.failure(
          "Invalid or expired reset token",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Get user
      const user = await userRepository.findByEmail(email);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Hash new password
      const hashedPassword = await authRepository.hashPassword(newPassword);

      // Update password
      await userRepository.updatePassword(user.guid, hashedPassword);

      return ServiceResponse.success(
        "Password reset successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error resetting password: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while resetting password.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(userGuid: string, currentPassword: string, newPassword: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Get user
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Verify current password
      const isCurrentPasswordValid = await userRepository.verifyPassword(userGuid, currentPassword);
      if (!isCurrentPasswordValid) {
        return ServiceResponse.failure(
          "Current password is incorrect",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // Hash new password
      const hashedPassword = await authRepository.hashPassword(newPassword);

      // Update password
      await userRepository.updatePassword(userGuid, hashedPassword);

      return ServiceResponse.success(
        "Password changed successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error changing password: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while changing password.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Logout user (in production, would invalidate tokens in database/cache)
   */
  async logout(refreshToken?: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // TODO: In production, add refresh token to blacklist or remove from database
      
      return ServiceResponse.success(
        "Logged out successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error during logout: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred during logout.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Verify access token and return user info
   */
  async verifyToken(accessToken: string): Promise<ServiceResponse<{ user: any } | null>> {
    try {
      const { userGuid, isValid } = authRepository.verifyAccessToken(accessToken);

      if (!isValid) {
        return ServiceResponse.failure(
          "Invalid access token",
          null,
          StatusCodes.UNAUTHORIZED
        );
      }

      // Get user details
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Token verified successfully",
        { user },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error verifying token: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while verifying token.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Verify guest token
   */
  async verifyGuestToken(guestToken: string): Promise<ServiceResponse<{ sessionId: string } | null>> {
    try {
      const { sessionId, isValid } = authRepository.verifyGuestToken(guestToken);

      if (!isValid) {
        return ServiceResponse.failure(
          "Invalid guest token",
          null,
          StatusCodes.UNAUTHORIZED
        );
      }

      return ServiceResponse.success(
        "Guest token verified successfully",
        { sessionId },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error verifying guest token: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while verifying guest token.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const authService = new AuthService();