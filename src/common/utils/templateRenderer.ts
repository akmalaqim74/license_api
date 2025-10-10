import * as fs from 'fs';
import * as path from 'path';

export class TemplateRenderer {
    private static templateCache: Map<string, string> = new Map();

    /**
     * Load and render an HTML template with data
     * @param templatePath - Relative path from src/templates/
     * @param data - Object containing key-value pairs to replace in template
     * @returns Rendered HTML string
     */
    static render(templatePath: string, data: Record<string, any> = {}): string {
        const fullPath = path.join(__dirname, '../../templates', templatePath);

        // Load template (with caching in production)
        let template = this.loadTemplate(fullPath);

        // Replace all placeholders {{key}} with values
        for (const [key, value] of Object.entries(data)) {
            const placeholder = new RegExp(`{{${key}}}`, 'g');
            template = template.replace(placeholder, String(value ?? ''));
        }

        return template;
    }

    /**
     * Load template from file system
     */
    private static loadTemplate(fullPath: string): string {
        // In production, use cache
        if (process.env.NODE_ENV === 'production' && this.templateCache.has(fullPath)) {
            return this.templateCache.get(fullPath)!;
        }

        // Read template file
        const template = fs.readFileSync(fullPath, 'utf-8');

        // Cache in production
        if (process.env.NODE_ENV === 'production') {
            this.templateCache.set(fullPath, template);
        }

        return template;
    }

    /**
     * Clear template cache (useful for development/testing)
     */
    static clearCache(): void {
        this.templateCache.clear();
    }
}
