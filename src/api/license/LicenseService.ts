import { ServiceResponse } from "@/common/models/serviceResponse";
import { StatusCodes } from "http-status-codes";
import { License_Repository } from "./LicenseRepository";
import {
    CreateLicenseInput,
    RenewLicenseInput,
    UpdateExtrasInput,
    LicenseWithRelations,
    LicenseExtras,
    State,
    Phase,
} from "./LicenseModel";
import { logger } from "@/server";

class LicenseService {
    // ================== MAIN OPERATIONS ==================

    async register(
        input: CreateLicenseInput,
        file?: Express.Multer.File,
        ipAddress?: string,
        userAgent?: string
    ): Promise<ServiceResponse<LicenseWithRelations | null>> {
        try {
            // 1. Upload photo if provided
            let photoUrl: string | null = null;
            if (file) {
                const filename = `license_${Date.now()}_${file.originalname}`;
                photoUrl = await License_Repository.uploadPhoto(file.buffer, filename);
                if (!photoUrl) {
                    return ServiceResponse.failure(
                        "Failed to upload photo",
                        null,
                        StatusCodes.INTERNAL_SERVER_ERROR
                    );
                }
            }

            // 2. Generate license number
            const licenseNumber = await License_Repository.generateLicenseNumber(input.state_id);
            if (!licenseNumber) {
                return ServiceResponse.failure(
                    "Failed to generate license number",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }

            // 3. Calculate title based on single_since duration
            const singleSince = new Date(input.single_since);
            const title = this.calculateTitle(singleSince);

            // 4. Get active status
            const activeStatus = await License_Repository.getStatusByCode('active');
            if (!activeStatus) {
                return ServiceResponse.failure(
                    "Active status not found",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }

            // 5. Set issued_at and expires_at
            const issuedAt = new Date();
            const expiresAt = new Date();
            expiresAt.setFullYear(expiresAt.getFullYear() + 1); // +1 year

            // 6. Create license
            const licenseData = {
                lcns_number: licenseNumber,
                lcns_name: input.name,
                lcns_photo_url: photoUrl,
                lcns_single_since: input.single_since,
                lcns_phs_id: input.phase_id,
                lcns_stt_id: input.state_id,
                lcns_title: title,
                lcns_issued_at: issuedAt.toISOString(),
                lcns_expires_at: expiresAt.toISOString(),
                lcns_gsts_id: activeStatus.gsts_id,
            };

            const license = await License_Repository.create(licenseData);
            if (!license) {
                return ServiceResponse.failure(
                    "Failed to create license",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }

            // 7. Log activity
            await License_Repository.logActivity({
                aclg_lcns_id: license.lcns_id,
                aclg_action: 'created',
                aclg_ip_address: ipAddress,
                aclg_user_agent: userAgent,
                aclg_metadata: {
                    license_number: licenseNumber,
                    name: input.name,
                },
            });

            // 8. Return created license with relations
            const createdLicense = await License_Repository.findByLicenseNumber(licenseNumber);
            if (!createdLicense) {
                return ServiceResponse.failure(
                    "License created but failed to retrieve",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }

            return ServiceResponse.success(
                "License registered successfully",
                createdLicense,
                StatusCodes.CREATED
            );
        } catch (error) {
            logger.error(`Error registering license: ${error}`);
            return ServiceResponse.failure(
                "Error registering license",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async renew(
        licenseNumber: string,
        input?: RenewLicenseInput,
        ipAddress?: string,
        userAgent?: string
    ): Promise<ServiceResponse<LicenseWithRelations | null>> {
        try {
            // 1. Find existing license
            const existingLicense = await License_Repository.findByLicenseNumber(licenseNumber);
            if (!existingLicense) {
                return ServiceResponse.failure(
                    "License not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }

            // 2. Recalculate title
            const singleSince = new Date(existingLicense.lcns_single_since);
            const title = this.calculateTitle(singleSince);

            // 3. Update expires_at (+1 year from now)
            const expiresAt = new Date();
            expiresAt.setFullYear(expiresAt.getFullYear() + 1);

            // 4. Get renewed status
            const renewedStatus = await License_Repository.getStatusByCode('renewed');
            const statusId = renewedStatus?.gsts_id || existingLicense.lcns_gsts_id;

            // 5. Update license
            const updateData: any = {
                lcns_title: title,
                lcns_expires_at: expiresAt.toISOString(),
                lcns_gsts_id: statusId,
            };

            // Update phase if provided
            if (input?.phase_id) {
                updateData.lcns_phs_id = input.phase_id;
            }

            const updatedLicense = await License_Repository.update(existingLicense.lcns_id, updateData);
            if (!updatedLicense) {
                return ServiceResponse.failure(
                    "Failed to renew license",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }

            // 6. Log activity
            await License_Repository.logActivity({
                aclg_lcns_id: existingLicense.lcns_id,
                aclg_action: 'renewed',
                aclg_ip_address: ipAddress,
                aclg_user_agent: userAgent,
                aclg_metadata: {
                    license_number: licenseNumber,
                    phase_updated: !!input?.phase_id,
                },
            });

            // 7. Return updated license with relations
            const renewedLicense = await License_Repository.findByLicenseNumber(licenseNumber);
            return ServiceResponse.success(
                "License renewed successfully",
                renewedLicense,
                StatusCodes.OK
            );
        } catch (error) {
            logger.error(`Error renewing license: ${error}`);
            return ServiceResponse.failure(
                "Error renewing license",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async updateExtras(
        licenseNumber: string,
        input: UpdateExtrasInput,
        ipAddress?: string,
        userAgent?: string
    ): Promise<ServiceResponse<LicenseExtras | null>> {
        try {
            // 1. Find license
            const license = await License_Repository.findByLicenseNumber(licenseNumber);
            if (!license) {
                return ServiceResponse.failure(
                    "License not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }

            // 2. Get existing extras
            const existingExtras = await License_Repository.getExtras(license.lcns_id);

            // 3. Merge with new data
            const extrasData: any = {
                lcex_situationships_count: input.situationships_count ?? existingExtras?.lcex_situationships_count ?? 0,
                lcex_dating_apps_count: input.dating_apps_count ?? existingExtras?.lcex_dating_apps_count ?? 0,
                lcex_ghosted_count: input.ghosted_count ?? existingExtras?.lcex_ghosted_count ?? 0,
                lcex_self_focus_count: input.self_focus_count ?? existingExtras?.lcex_self_focus_count ?? 0,
            };

            // 4. Calculate bonus titles
            const bonusTitles = this.calculateBonusTitles(extrasData);
            extrasData.lcex_bonus_titles = bonusTitles.length > 0 ? bonusTitles : null;

            // 5. Update extras
            const updatedExtras = await License_Repository.updateExtras(license.lcns_id, extrasData);
            if (!updatedExtras) {
                return ServiceResponse.failure(
                    "Failed to update extras",
                    null,
                    StatusCodes.INTERNAL_SERVER_ERROR
                );
            }

            // 6. Log activity
            await License_Repository.logActivity({
                aclg_lcns_id: license.lcns_id,
                aclg_action: 'extras_updated',
                aclg_ip_address: ipAddress,
                aclg_user_agent: userAgent,
                aclg_metadata: {
                    license_number: licenseNumber,
                    bonus_titles_earned: bonusTitles,
                },
            });

            return ServiceResponse.success(
                "Extras updated successfully",
                updatedExtras,
                StatusCodes.OK
            );
        } catch (error) {
            logger.error(`Error updating extras: ${error}`);
            return ServiceResponse.failure(
                "Error updating extras",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async getByLicenseNumber(
        licenseNumber: string,
        logView: boolean = true,
        ipAddress?: string,
        userAgent?: string
    ): Promise<ServiceResponse<LicenseWithRelations | null>> {
        try {
            // 1. Get license with relations
            const license = await License_Repository.findByLicenseNumber(licenseNumber);
            if (!license) {
                return ServiceResponse.failure(
                    "License not found",
                    null,
                    StatusCodes.NOT_FOUND
                );
            }

            // 2. Get extras if exists
            const extras = await License_Repository.getExtras(license.lcns_id);
            license.extras = extras;

            // 3. Log view activity if requested
            if (logView) {
                await License_Repository.logActivity({
                    aclg_lcns_id: license.lcns_id,
                    aclg_action: 'viewed',
                    aclg_ip_address: ipAddress,
                    aclg_user_agent: userAgent,
                    aclg_metadata: {
                        license_number: licenseNumber,
                    },
                });
            }

            return ServiceResponse.success(
                "License retrieved successfully",
                license,
                StatusCodes.OK
            );
        } catch (error) {
            logger.error(`Error getting license: ${error}`);
            return ServiceResponse.failure(
                "Error retrieving license",
                null,
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    // ================== LOOKUP OPERATIONS ==================

    async getStates(): Promise<ServiceResponse<State[]>> {
        try {
            const states = await License_Repository.getAllStates();
            return ServiceResponse.success(
                "States retrieved successfully",
                states,
                StatusCodes.OK
            );
        } catch (error) {
            logger.error(`Error getting states: ${error}`);
            return ServiceResponse.failure(
                "Error retrieving states",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    async getPhases(): Promise<ServiceResponse<Phase[]>> {
        try {
            const phases = await License_Repository.getAllPhases();
            return ServiceResponse.success(
                "Phases retrieved successfully",
                phases,
                StatusCodes.OK
            );
        } catch (error) {
            logger.error(`Error getting phases: ${error}`);
            return ServiceResponse.failure(
                "Error retrieving phases",
                [],
                StatusCodes.INTERNAL_SERVER_ERROR
            );
        }
    }

    // ================== CALCULATION HELPERS ==================

    private calculateTitle(singleSince: Date): string {
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - singleSince.getTime());
        const diffMonths = diffTime / (1000 * 60 * 60 * 24 * 30.44); // Average days per month
        const diffYears = diffMonths / 12;

        if (diffMonths < 6) {
            return "Newly Released";
        } else if (diffMonths < 12) {
            return "Junior Single";
        } else if (diffYears < 2) {
            return "Certified Single";
        } else if (diffYears < 3) {
            return "Senior Single";
        } else if (diffYears < 5) {
            return "Single Veteran";
        } else if (diffYears < 10) {
            return "Legendary Album 💿";
        } else {
            return "Single Sage ✨";
        }
    }

    private calculateBonusTitles(extras: {
        lcex_situationships_count?: number | null;
        lcex_dating_apps_count?: number | null;
        lcex_ghosted_count?: number | null;
        lcex_self_focus_count?: number | null;
    }): string[] {
        const bonusTitles: string[] = [];

        if ((extras.lcex_situationships_count ?? 0) >= 5) {
            bonusTitles.push("Professional Situationshipper");
        }

        if ((extras.lcex_dating_apps_count ?? 0) >= 5) {
            bonusTitles.push("App Archaeologist");
        }

        if ((extras.lcex_ghosted_count ?? 0) >= 3) {
            bonusTitles.push("Phantom Zone Survivor");
        }

        if ((extras.lcex_self_focus_count ?? 0) >= 10) {
            bonusTitles.push("Self-Growth Guru");
        }

        return bonusTitles;
    }
}

export const License_Service = new LicenseService();
