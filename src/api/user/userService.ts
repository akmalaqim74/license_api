import { StatusCodes } from "http-status-codes";

import type { User } from "@/api/user/userModel";
import { userRepository } from "@/api/user/userRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class UserService {
  /**
   * Create a new user
   */
  async createUser(userData: {
    email: string;
    phoneNumber: string;
    firstName: string;
    lastName: string;
    password: string;
    profilePictureUrl?: string | null;
  }): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Check if user with email already exists
      const existingUserByEmail = await userRepository.findByEmail(userData.email);
      if (existingUserByEmail) {
        return ServiceResponse.failure(
          "User with this email already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Check if user with phone number already exists
      const existingUserByPhone = await userRepository.findByPhoneNumber(userData.phoneNumber);
      if (existingUserByPhone) {
        return ServiceResponse.failure(
          "User with this phone number already exists",
          null,
          StatusCodes.CONFLICT
        );
      }

      // Hash password
      const passwordHash = await userRepository.hashPassword(userData.password);

      // Create new user
      const userGuid = await userRepository.create({
        email: userData.email,
        phoneNumber: userData.phoneNumber,
        firstName: userData.firstName,
        lastName: userData.lastName,
        profilePictureUrl: userData.profilePictureUrl || null,
        isEmailVerified: false,
        isPhoneVerified: false,
        statusId: null,
        preferencesData: null,
        passwordHash,
      });

      return ServiceResponse.success(
        "User created successfully",
        { guid: userGuid },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating user: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating user.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve all users
   */
  async findAll(limit?: number, offset?: number): Promise<ServiceResponse<User[] | null>> {
    try {
      const users = await userRepository.findAll(limit, offset);

      return ServiceResponse.success(
        users.length === 0 ? "No users found" : "Users retrieved successfully",
        users,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving users: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving users.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Retrieve a user by GUID
   */
  async findById(guid: string): Promise<ServiceResponse<User | null>> {
    try {
      const user = await userRepository.findById(guid);

      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "User retrieved successfully",
        user,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving user: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving user.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update a user
   */
  async updateUser(guid: string, userData: Partial<{
    firstName: string;
    lastName: string;
    profilePictureUrl: string | null;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    preferencesData: Record<string, any> | null;
  }>): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if user exists
      const existingUser = await userRepository.findById(guid);

      if (!existingUser) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Update user
      await userRepository.update(guid, userData);

      return ServiceResponse.success(
        "User updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating user: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating user.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Delete a user
   */
  async deleteUser(guid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if user exists
      const existingUser = await userRepository.findById(guid);

      if (!existingUser) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Soft delete user
      await userRepository.delete(guid);

      return ServiceResponse.success(
        "User deleted successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error deleting user: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while deleting user.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Verify phone number
   */
  async verifyPhoneNumber(guid: string, verificationCode: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // TODO: Implement actual phone verification logic
      // For now, we'll just mark as verified
      const success = await userRepository.update(guid, { isPhoneVerified: true });

      if (!success) {
        return ServiceResponse.failure(
          "Failed to verify phone number",
          null,
          StatusCodes.INTERNAL_SERVER_ERROR
        );
      }

      return ServiceResponse.success(
        "Phone number verified successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error verifying phone number: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while verifying phone number.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(guid: string, verificationToken: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // TODO: Implement actual email verification logic
      // For now, we'll just mark as verified
      const success = await userRepository.update(guid, { isEmailVerified: true });

      if (!success) {
        return ServiceResponse.failure(
          "Failed to verify email",
          null,
          StatusCodes.INTERNAL_SERVER_ERROR
        );
      }

      return ServiceResponse.success(
        "Email verified successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error verifying email: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while verifying email.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(guid: string, preferences: Record<string, any>): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      const existingUser = await userRepository.findById(guid);

      if (!existingUser) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      await userRepository.update(guid, { preferencesData: preferences });

      return ServiceResponse.success(
        "Preferences updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating preferences: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating preferences.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }
}

export const userService = new UserService();