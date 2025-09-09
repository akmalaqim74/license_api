import { StatusCodes } from "http-status-codes";

import type { UserAddress } from "@/api/userAddress/userAddressModel";
import { userAddressRepository } from "@/api/userAddress/userAddressRepository";
import { userRepository } from "@/api/user/userRepository";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { logger } from "@/server";

export class UserAddressService {
  private readonly maxAddressesPerUser = 10; // Limit addresses per user

  /**
   * Create a new user address
   */
  async createUserAddress(userGuid: string, addressData: {
    label: string;
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
    latitude?: number | null;
    longitude?: number | null;
    isDefault?: boolean;
  }): Promise<ServiceResponse<{ guid: string } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check address limit per user
      const addressCount = await userAddressRepository.countUserAddresses(userGuid);
      if (addressCount >= this.maxAddressesPerUser) {
        return ServiceResponse.failure(
          `Maximum ${this.maxAddressesPerUser} addresses allowed per user`,
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // If this is the user's first address, make it default
      const isFirstAddress = addressCount === 0;
      const shouldBeDefault = isFirstAddress || addressData.isDefault;

      // Create address
      const addressGuid = await userAddressRepository.create({
        userGuid,
        ...addressData,
        isDefault: shouldBeDefault,
      });

      return ServiceResponse.success(
        "User address created successfully",
        { guid: addressGuid },
        StatusCodes.CREATED
      );
    } catch (ex) {
      const errorMessage = `Error creating user address: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while creating user address.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get all addresses for a user
   */
  async getUserAddresses(userGuid: string, includeDeleted: boolean = false): Promise<ServiceResponse<UserAddress[] | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      const addresses = await userAddressRepository.findByUser(userGuid, includeDeleted);

      return ServiceResponse.success(
        addresses.length === 0 ? "No addresses found for this user" : "User addresses retrieved successfully",
        addresses,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving user addresses: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving user addresses.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get a specific address for a user
   */
  async getUserAddress(userGuid: string, addressGuid: string): Promise<ServiceResponse<UserAddress | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      const address = await userAddressRepository.findByGuid(userGuid, addressGuid);

      if (!address) {
        return ServiceResponse.failure(
          "Address not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "User address retrieved successfully",
        address,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving user address: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving user address.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get user's default address
   */
  async getUserDefaultAddress(userGuid: string): Promise<ServiceResponse<UserAddress | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      const defaultAddress = await userAddressRepository.findDefaultAddress(userGuid);

      if (!defaultAddress) {
        return ServiceResponse.failure(
          "No default address found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      return ServiceResponse.success(
        "Default address retrieved successfully",
        defaultAddress,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error retrieving default address: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while retrieving default address.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Update user address
   */
  async updateUserAddress(userGuid: string, addressGuid: string, updateData: {
    label?: string;
    addressLine1?: string;
    addressLine2?: string | null;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    latitude?: number | null;
    longitude?: number | null;
    isDefault?: boolean;
  }): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if address exists and belongs to user
      const existingAddress = await userAddressRepository.findByGuid(userGuid, addressGuid);
      if (!existingAddress) {
        return ServiceResponse.failure(
          "Address not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Update address
      await userAddressRepository.update(userGuid, addressGuid, updateData);

      return ServiceResponse.success(
        "User address updated successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error updating user address: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while updating user address.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Set address as default
   */
  async setDefaultAddress(userGuid: string, addressGuid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if address exists and belongs to user
      const existingAddress = await userAddressRepository.findByGuid(userGuid, addressGuid);
      if (!existingAddress) {
        return ServiceResponse.failure(
          "Address not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Set as default
      await userAddressRepository.setAsDefault(userGuid, addressGuid);

      return ServiceResponse.success(
        "Address set as default successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error setting default address: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while setting default address.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Delete user address
   */
  async deleteUserAddress(userGuid: string, addressGuid: string): Promise<ServiceResponse<{ success: boolean } | null>> {
    try {
      // Check if user exists
      const user = await userRepository.findById(userGuid);
      if (!user) {
        return ServiceResponse.failure(
          "User not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Check if address exists and belongs to user
      const existingAddress = await userAddressRepository.findByGuid(userGuid, addressGuid);
      if (!existingAddress) {
        return ServiceResponse.failure(
          "Address not found",
          null,
          StatusCodes.NOT_FOUND
        );
      }

      // Don't allow deletion if it's the only address or if it's the default address and there are others
      const userAddresses = await userAddressRepository.findByUser(userGuid);
      
      if (userAddresses.length === 1) {
        return ServiceResponse.failure(
          "Cannot delete the only address. Please add another address first.",
          null,
          StatusCodes.BAD_REQUEST
        );
      }

      // If deleting the default address, set another address as default
      if (existingAddress.isDefault && userAddresses.length > 1) {
        const otherAddress = userAddresses.find(addr => addr.guid !== addressGuid);
        if (otherAddress) {
          await userAddressRepository.setAsDefault(userGuid, otherAddress.guid);
        }
      }

      // Delete address
      await userAddressRepository.delete(userGuid, addressGuid);

      return ServiceResponse.success(
        "User address deleted successfully",
        { success: true },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error deleting user address: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while deleting user address.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Geocode address (convert address to coordinates)
   * Note: This is a placeholder implementation. In production, you would integrate with
   * a geocoding service like Google Maps Geocoding API, Mapbox, or similar.
   */
  async geocodeAddress(addressData: {
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
  }): Promise<ServiceResponse<{ latitude: number; longitude: number; formattedAddress: string } | null>> {
    try {
      // This is a mock implementation
      // In production, you would call a real geocoding service
      const mockResponse = {
        latitude: 3.1390 + (Math.random() - 0.5) * 0.1, // Around Kuala Lumpur with some variance
        longitude: 101.6869 + (Math.random() - 0.5) * 0.1,
        formattedAddress: `${addressData.addressLine1}, ${addressData.city}, ${addressData.state} ${addressData.postalCode}, ${addressData.country || 'Malaysia'}`,
      };

      logger.info(`Geocoding request for: ${mockResponse.formattedAddress}`);
      
      return ServiceResponse.success(
        "Address geocoded successfully",
        mockResponse,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error geocoding address: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while geocoding address.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Reverse geocode (convert coordinates to address)
   * Note: This is a placeholder implementation. In production, you would integrate with
   * a reverse geocoding service.
   */
  async reverseGeocode(latitude: number, longitude: number): Promise<ServiceResponse<{ formattedAddress: string } | null>> {
    try {
      // This is a mock implementation
      // In production, you would call a real reverse geocoding service
      const mockAddress = `Jalan Mock ${Math.floor(Math.random() * 100)}, 50000 Kuala Lumpur, Malaysia`;

      logger.info(`Reverse geocoding request for coordinates: ${latitude}, ${longitude}`);
      
      return ServiceResponse.success(
        "Coordinates reverse geocoded successfully",
        { formattedAddress: mockAddress },
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error reverse geocoding coordinates: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while reverse geocoding coordinates.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Find addresses within delivery radius
   */
  async findAddressesWithinRadius(
    centerLatitude: number,
    centerLongitude: number,
    radiusKm: number
  ): Promise<ServiceResponse<UserAddress[] | null>> {
    try {
      const addresses = await userAddressRepository.findAddressesWithinRadius(
        centerLatitude,
        centerLongitude,
        radiusKm
      );

      return ServiceResponse.success(
        "Addresses within radius retrieved successfully",
        addresses,
        StatusCodes.OK
      );
    } catch (ex) {
      const errorMessage = `Error finding addresses within radius: ${(ex as Error).message}`;
      logger.error(errorMessage);
      return ServiceResponse.failure(
        "An error occurred while finding addresses within radius.",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Validate address completeness and format
   */
  private validateAddressFormat(addressData: {
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
  }): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Malaysian postal code format (5 digits)
    if (!/^\d{5}$/.test(addressData.postalCode)) {
      errors.push("Postal code must be 5 digits");
    }

    // Basic address line validation
    if (addressData.addressLine1.length < 5) {
      errors.push("Address line 1 must be at least 5 characters");
    }

    // City validation
    if (addressData.city.length < 2) {
      errors.push("City name must be at least 2 characters");
    }

    // State validation
    if (addressData.state.length < 2) {
      errors.push("State name must be at least 2 characters");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export const userAddressService = new UserAddressService();