// ================== LIBRARY IMPORTS ==================
import { supabase } from "@/database/supabase";
import { logger } from "@/server";

// ================== MODEL IMPORTS ==================
import {
    License,
    LicenseWithRelations,
    LicenseExtras,
    State,
    Phase,
    GeneralStatus,
    CreateLicenseInput,
    UpdateExtrasInput,
    CreateActivityLogInput,
} from "./LicenseModel";

export class LicenseRepository {
    private readonly licenseTableName = 'dt_license_lcns';
    private readonly extrasTableName = 'dt_license_extras_lcex';
    private readonly activityLogTableName = 'ht_activity_logs_aclg';
    private readonly stateTableName = 'lt_state_stt';
    private readonly phaseTableName = 'lt_phase_phs';
    private readonly statusTableName = 'lt_general_status_gsts';
    private readonly storageBucket = 'license-photos';

    // ================== LICENSE OPERATIONS ==================

    async findByLicenseNumber(licenseNumber: string): Promise<LicenseWithRelations | null> {
        try {
            const { data, error } = await supabase
                .from(this.licenseTableName)
                .select(`
                    *,
                    phase:lt_phase_phs!lcns_phs_id(*),
                    state:lt_state_stt!lcns_stt_id(*),
                    status:lt_general_status_gsts!lcns_gsts_id(*)
                `)
                .eq('lcns_number', licenseNumber)
                .single();

            if (error || !data) {
                logger.warn(`License not found: ${licenseNumber}`);
                return null;
            }

            return this.transformLicenseWithRelations(data);
        } catch (error) {
            logger.error(`Error finding license by number ${licenseNumber}: ${error}`);
            throw error;
        }
    }

    async findById(id: string): Promise<License | null> {
        try {
            const { data, error } = await supabase
                .from(this.licenseTableName)
                .select('*')
                .eq('lcns_id', id)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformLicense(data);
        } catch (error) {
            logger.error(`Error finding license by ID ${id}: ${error}`);
            throw error;
        }
    }

    async create(licenseData: Partial<License>): Promise<License | null> {
        try {
            const { data, error } = await supabase
                .from(this.licenseTableName)
                .insert(licenseData)
                .select('*')
                .single();

            if (error || !data) {
                logger.error(`Error creating license: ${error}`);
                return null;
            }

            return this.transformLicense(data);
        } catch (error) {
            logger.error(`Error creating license: ${error}`);
            throw error;
        }
    }

    async update(id: string, licenseData: Partial<License>): Promise<License | null> {
        try {
            const { data, error } = await supabase
                .from(this.licenseTableName)
                .update(licenseData)
                .eq('lcns_id', id)
                .select('*')
                .single();

            if (error || !data) {
                logger.error(`Error updating license: ${error}`);
                return null;
            }

            return this.transformLicense(data);
        } catch (error) {
            logger.error(`Error updating license: ${error}`);
            throw error;
        }
    }

    // ================== EXTRAS OPERATIONS ==================

    async getExtras(licenseId: string): Promise<LicenseExtras | null> {
        try {
            const { data, error } = await supabase
                .from(this.extrasTableName)
                .select('*')
                .eq('lcex_lcns_id', licenseId)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformExtras(data);
        } catch (error) {
            logger.error(`Error getting extras for license ${licenseId}: ${error}`);
            throw error;
        }
    }

    async updateExtras(licenseId: string, extrasData: Partial<LicenseExtras>): Promise<LicenseExtras | null> {
        try {
            // Try to update first
            const { data: updateData, error: updateError } = await supabase
                .from(this.extrasTableName)
                .update(extrasData)
                .eq('lcex_lcns_id', licenseId)
                .select('*')
                .single();

            if (!updateError && updateData) {
                return this.transformExtras(updateData);
            }

            // If update failed (no record exists), insert new record
            const { data: insertData, error: insertError } = await supabase
                .from(this.extrasTableName)
                .insert({
                    lcex_lcns_id: licenseId,
                    ...extrasData,
                })
                .select('*')
                .single();

            if (insertError || !insertData) {
                logger.error(`Error upserting extras: ${insertError}`);
                return null;
            }

            return this.transformExtras(insertData);
        } catch (error) {
            logger.error(`Error updating extras: ${error}`);
            throw error;
        }
    }

    // ================== LICENSE NUMBER GENERATION ==================

    async generateLicenseNumber(stateId: string): Promise<string | null> {
        try {
            // Get state code
            const { data: stateData, error: stateError } = await supabase
                .from(this.stateTableName)
                .select('stt_code')
                .eq('stt_id', stateId)
                .single();

            if (stateError || !stateData) {
                logger.error(`State not found: ${stateId}`);
                return null;
            }

            const stateCode = stateData.stt_code;
            const currentYear = new Date().getFullYear();

            // Call the database function to generate license number
            const { data, error } = await supabase
                .rpc('generate_license_number', {
                    p_state_code: stateCode,
                    p_year: currentYear
                });

            if (error || !data) {
                logger.error(`Error generating license number: ${error}`);
                return null;
            }

            return data as string;
        } catch (error) {
            logger.error(`Error generating license number: ${error}`);
            throw error;
        }
    }

    // ================== PHOTO UPLOAD ==================

    async uploadPhoto(file: Buffer, filename: string): Promise<string | null> {
        try {
            const { data, error } = await supabase.storage
                .from(this.storageBucket)
                .upload(filename, file, {
                    contentType: 'image/jpeg',
                    cacheControl: '3600',
                    upsert: false,
                });

            if (error) {
                logger.error(`Error uploading photo: ${error}`);
                return null;
            }

            // Get public URL
            const { data: urlData } = supabase.storage
                .from(this.storageBucket)
                .getPublicUrl(filename);

            return urlData.publicUrl;
        } catch (error) {
            logger.error(`Error uploading photo: ${error}`);
            throw error;
        }
    }

    // ================== ACTIVITY LOGGING ==================

    async logActivity(activityData: CreateActivityLogInput): Promise<boolean> {
        try {
            const { error } = await supabase
                .from(this.activityLogTableName)
                .insert(activityData);

            if (error) {
                logger.error(`Error logging activity: ${error}`);
                return false;
            }

            return true;
        } catch (error) {
            logger.error(`Error logging activity: ${error}`);
            return false;
        }
    }

    // ================== LOOKUP OPERATIONS ==================

    async getAllStates(): Promise<State[]> {
        try {
            const { data, error } = await supabase
                .from(this.stateTableName)
                .select('*')
                .eq('stt_is_active', true)
                .order('stt_name', { ascending: true });

            if (error) {
                logger.error(`Error getting states: ${error}`);
                throw error;
            }

            return data?.map(this.transformState) || [];
        } catch (error) {
            logger.error(`Error getting states: ${error}`);
            throw error;
        }
    }

    async getAllPhases(): Promise<Phase[]> {
        try {
            const { data, error } = await supabase
                .from(this.phaseTableName)
                .select('*')
                .eq('phs_is_active', true)
                .order('phs_name', { ascending: true });

            if (error) {
                logger.error(`Error getting phases: ${error}`);
                throw error;
            }

            return data?.map(this.transformPhase) || [];
        } catch (error) {
            logger.error(`Error getting phases: ${error}`);
            throw error;
        }
    }

    async getStatusByCode(code: string): Promise<GeneralStatus | null> {
        try {
            const { data, error } = await supabase
                .from(this.statusTableName)
                .select('*')
                .eq('gsts_code', code)
                .single();

            if (error || !data) {
                return null;
            }

            return this.transformStatus(data);
        } catch (error) {
            logger.error(`Error getting status by code ${code}: ${error}`);
            throw error;
        }
    }

    // ================== TRANSFORMERS ==================

    private transformLicense(data: any): License {
        return {
            lcns_id: data.lcns_id,
            lcns_number: data.lcns_number,
            lcns_name: data.lcns_name,
            lcns_photo_url: data.lcns_photo_url,
            lcns_single_since: data.lcns_single_since,
            lcns_phs_id: data.lcns_phs_id,
            lcns_stt_id: data.lcns_stt_id,
            lcns_title: data.lcns_title,
            lcns_issued_at: data.lcns_issued_at,
            lcns_expires_at: data.lcns_expires_at,
            lcns_gsts_id: data.lcns_gsts_id,
            created_at: data.created_at,
            updated_at: data.updated_at,
        };
    }

    private transformLicenseWithRelations(data: any): LicenseWithRelations {
        return {
            ...this.transformLicense(data),
            phase: data.phase ? this.transformPhase(data.phase) : null,
            state: data.state ? this.transformState(data.state) : null,
            status: data.status ? this.transformStatus(data.status) : null,
            extras: null, // Will be fetched separately
        };
    }

    private transformExtras(data: any): LicenseExtras {
        return {
            lcex_id: data.lcex_id,
            lcex_lcns_id: data.lcex_lcns_id,
            lcex_situationships_count: data.lcex_situationships_count,
            lcex_dating_apps_count: data.lcex_dating_apps_count,
            lcex_ghosted_count: data.lcex_ghosted_count,
            lcex_self_focus_count: data.lcex_self_focus_count,
            lcex_bonus_titles: data.lcex_bonus_titles,
            created_at: data.created_at,
            updated_at: data.updated_at,
        };
    }

    private transformState(data: any): State {
        return {
            stt_id: data.stt_id,
            stt_code: data.stt_code,
            stt_name: data.stt_name,
            stt_is_active: data.stt_is_active,
            created_at: data.created_at,
            updated_at: data.updated_at,
        };
    }

    private transformPhase(data: any): Phase {
        return {
            phs_id: data.phs_id,
            phs_code: data.phs_code,
            phs_name: data.phs_name,
            phs_description: data.phs_description,
            phs_is_active: data.phs_is_active,
            created_at: data.created_at,
            updated_at: data.updated_at,
        };
    }

    private transformStatus(data: any): GeneralStatus {
        return {
            gsts_id: data.gsts_id,
            gsts_code: data.gsts_code,
            gsts_name: data.gsts_name,
            gsts_is_active: data.gsts_is_active,
            created_at: data.created_at,
            updated_at: data.updated_at,
        };
    }
}

export const License_Repository = new LicenseRepository();
