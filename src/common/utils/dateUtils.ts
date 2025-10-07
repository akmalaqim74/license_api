// dateUtils.ts

export class DateUtils {
    static fromISOString(timestamp: string | null | undefined): Date | null {
        if (!timestamp) return null;
        return new Date(timestamp);
    }

    static toISOString(date: Date | null | undefined): string | null {
        if (!date) return null;
        return date.toISOString();
    }

    // Get current Malaysian time (UTC+8)
    static getMalaysianTime(): string {
        return new Date(Date.now() + (8 * 60 * 60 * 1000)).toISOString();
    }

    static convertSupabaseTimestamps(data: any): any {
        const convertedData = { ...data };

        if (data?.created_at) {
            convertedData.createdAt = this.fromISOString(data.created_at) || new Date();
        }

        if (data?.updated_at) {
            convertedData.updatedAt = this.fromISOString(data.updated_at);
        }

        if (data?.deleted_at) {
            convertedData.deletedAt = this.fromISOString(data.deleted_at);
        }

        return convertedData;
    }

    static prepareForSupabase(data: any): any {
        const preparedData = { ...data };

        if (data?.createdAt) {
            preparedData.created_at = this.toISOString(data.createdAt);
            delete preparedData.createdAt;
        }

        if (data?.updatedAt) {
            preparedData.updated_at = this.toISOString(data.updatedAt);
            delete preparedData.updatedAt;
        }

        if (data?.deletedAt) {
            preparedData.deleted_at = this.toISOString(data.deletedAt);
            delete preparedData.deletedAt;
        }

        return preparedData;
    }
}
export function calculateTtlUntilNextMidnight(referenceDate: Date = new Date()): number {
    const now = referenceDate;
    const midnight = new Date(now);
    midnight.setDate(now.getDate() + 1);
    midnight.setHours(0, 0, 0, 0);
    const ttl = midnight.getTime() - now.getTime();
    return ttl > 0 ? ttl : 0; // Ensure non-negative TTL
}