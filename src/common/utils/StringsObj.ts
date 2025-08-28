/**
 * Utility class for checking if values are empty
 */
export class StringsObj {
    /**
     * Checks if a value is empty (null, undefined, empty string, empty array, empty object)
     * @param value - The value to check
     * @returns True if the value is considered empty, false otherwise
     */
    public static isEmpty(value: any): boolean {
        // Check for null or undefined
        if (value === null || value === undefined) {
            return true;
        }

        // Check for empty string
        if (typeof value === 'string') {
            return value.trim() === '';
        }

        // Check for empty array
        if (Array.isArray(value)) {
            return value.length === 0;
        }

        // Check for empty object (no own properties)
        if (typeof value === 'object') {
            return Object.keys(value).length === 0;
        }

        // Numbers (including 0) and booleans (including false) are not considered empty
        return false;
    }

    /**
     * Checks if a value is not empty (opposite of isEmpty)
     * @param value - The value to check
     * @returns True if the value is not empty, false otherwise
     */
    public static isNotEmpty(value: any): boolean {
        return !this.isEmpty(value);
    }

    /**
     * Safely trims a string, handling null and undefined values
     * @param value - The string to trim
     * @returns The trimmed string or empty string if the input is null or undefined
     */
    public static safeTrim(value: string | null | undefined): string {
        if (this.isEmpty(value)) {
            return '';
        }
        return (value as string).trim();
    }

}