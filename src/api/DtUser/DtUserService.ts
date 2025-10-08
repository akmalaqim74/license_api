import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { DtUserDto, UpdateDtUserInput, RegisterUserInput, LoginUserInput, GuestLoginInput, OAuthLoginInput } from "./DtUserModel";
import { User_Repository } from "./DtUserRepository";
import { signToken } from "@/common/utils/jwt";

// ==================== UTILITY IMPORTS ====================
import { StringsObj } from "@/common/utils/StringsObj";

class DtUserService {
    /**
     * Register a new user
     */
    async register(registerData: RegisterUserInput): Promise<ServiceResponse<{ user: DtUserDto; token: string } | null>> {
        try {
            // Check if user already exists
            if (registerData.user_email) {
                const existingUser = await User_Repository.findByEmail(registerData.user_email);
                if (existingUser) {
                    return ServiceResponse.failure(
                        "User with this email already exists",
                        null,
                        StatusCodes.CONFLICT
                    );
                }
            }

            if (registerData.user_mobile) {
                const existingUser = await User_Repository.findByMobile(registerData.user_mobile);
                if (existingUser) {
                    return ServiceResponse.failure(
                        "User with this mobile already exists",
                        null,
                        StatusCodes.CONFLICT
                    );
                }
            }

            // Create new user
            const newUser = await User_Repository.createWithPassword(
                registerData.user_email,
                registerData.user_mobile,
                registerData.user_password
            );

            // Generate JWT token
            const token = signToken({
                user_id: newUser.user_id,
                user_guid: newUser.user_guid,
                user_email: newUser.user_email,
                user_mobile: newUser.user_mobile,
                user_is_guest: newUser.user_is_guest,
            });

            return ServiceResponse.success(
                "User registered successfully",
                { user: newUser, token },
                StatusCodes.CREATED
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error registering user",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Login user
     */
    async login(loginData: LoginUserInput): Promise<ServiceResponse<{ user: DtUserDto; token: string } | null>> {
        try {
            // Find user by email or mobile
            const userData = await User_Repository.findByEmailOrMobile(loginData.user_identifier);

            if (!userData) {
                return ServiceResponse.failure(
                    "Invalid credentials",
                    null,
                    StatusCodes.UNAUTHORIZED
                );
            }

            // Verify password
            if (!userData.user_hash_password) {
                return ServiceResponse.failure(
                    "This account uses OAuth login",
                    null,
                    StatusCodes.BAD_REQUEST
                );
            }

            const isPasswordValid = await User_Repository.verifyPassword(
                loginData.user_password,
                userData.user_hash_password
            );

            if (!isPasswordValid) {
                return ServiceResponse.failure(
                    "Invalid credentials",
                    null,
                    StatusCodes.UNAUTHORIZED
                );
            }

            // Update last login
            await User_Repository.updateLastLogin(userData.user_id);

            // Transform user data (remove password)
            const user = await User_Repository.findById(userData.user_id);

            if (!user) {
                return ServiceResponse.failure(
                    "User not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }

            // Generate JWT token
            const token = signToken({
                user_id: user.user_id,
                user_guid: user.user_guid,
                user_email: user.user_email,
                user_mobile: user.user_mobile,
                user_is_guest: user.user_is_guest,
            });

            return ServiceResponse.success(
                "Login successful",
                { user, token },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error logging in",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Guest login
     */
    async guestLogin(guestData: GuestLoginInput): Promise<ServiceResponse<{ user: DtUserDto; token: string } | null>> {
        try {
            const user = await User_Repository.createOrUpdateGuest(guestData);

            // Generate JWT token
            const token = signToken({
                user_id: user.user_id,
                user_guid: user.user_guid,
                user_email: user.user_email,
                user_mobile: user.user_mobile,
                user_is_guest: user.user_is_guest,
            });

            return ServiceResponse.success(
                "Guest login successful",
                { user, token },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error with guest login",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * OAuth login
     */
    async oauthLogin(oauthData: OAuthLoginInput): Promise<ServiceResponse<{ user: DtUserDto; token: string } | null>> {
        try {
            const user = await User_Repository.createOrUpdateOAuth(oauthData);

            // Generate JWT token
            const token = signToken({
                user_id: user.user_id,
                user_guid: user.user_guid,
                user_email: user.user_email,
                user_mobile: user.user_mobile,
                user_is_guest: user.user_is_guest,
            });

            return ServiceResponse.success(
                "OAuth login successful",
                { user, token },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error with OAuth login",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Find user by ID
     */
    async findById(id: number): Promise<ServiceResponse<DtUserDto | null>> {
        try {
            const user = await User_Repository.findById(id);
            if (!user) {
                return ServiceResponse.failure(
                    "User not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User found",
                user,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding user",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Find user by GUID
     */
    async findByGuid(guid: string): Promise<ServiceResponse<DtUserDto | null>> {
        try {
            const user = await User_Repository.findByGuid(guid);
            if (!user) {
                return ServiceResponse.failure(
                    "User not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User found",
                user,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error finding user",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Find all users
     */
    async findAll(page: number = 1, limit: number = 10): Promise<ServiceResponse<{ data: DtUserDto[], total: number, page: number, limit: number }>> {
        try {
            const result = await User_Repository.findAll(page, limit);
            return ServiceResponse.success(
                "Users retrieved successfully",
                {
                    data: result.data,
                    total: result.total,
                    page,
                    limit
                },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error retrieving users",
                { data: [], total: 0, page, limit },
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Update user
     */
    async update(id: number, userData: UpdateDtUserInput): Promise<ServiceResponse<DtUserDto | null>> {
        try {
            const updatedUser = await User_Repository.update(id, userData);
            if (!updatedUser) {
                return ServiceResponse.failure(
                    "User not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User updated successfully",
                updatedUser,
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating user",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Update user password
     */
    async updatePassword(id: number, newPassword: string): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const updated = await User_Repository.updatePassword(id, newPassword);
            if (!updated) {
                return ServiceResponse.failure(
                    "Failed to update password",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }
            return ServiceResponse.success(
                "Password updated successfully",
                { message: "Password updated successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error updating password",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    /**
     * Delete user (soft delete)
     */
    async delete(id: number): Promise<ServiceResponse<{ message: string } | null>> {
        try {
            const deleted = await User_Repository.delete(id);
            if (!deleted) {
                return ServiceResponse.failure(
                    "User not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }
            return ServiceResponse.success(
                "User deleted successfully",
                { message: "User deleted successfully" },
                StatusCodes.OK
            );
        } catch (error) {
            return ServiceResponse.failure(
                "Error deleting user",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }
}

export const User_Service = new DtUserService();
