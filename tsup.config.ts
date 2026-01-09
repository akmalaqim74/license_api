import { defineConfig } from 'tsup'
import { copyFileSync, mkdirSync, readdirSync } from 'fs'
import { join } from 'path'

export default defineConfig({
    entry: ['src/index.ts'],
    format: ['cjs'],
    clean: true,
    sourcemap: true,
    tsconfig: 'tsconfig.json',
    onSuccess: async () => {
        // Copy views folder to dist
        const srcViews = join(process.cwd(), 'src', 'views')
        const distViews = join(process.cwd(), 'dist', 'views')

        try {
            mkdirSync(distViews, { recursive: true })
            const files = readdirSync(srcViews)

            for (const file of files) {
                if (file.endsWith('.ejs')) {
                    copyFileSync(join(srcViews, file), join(distViews, file))
                    console.log(`Copied ${file} to dist/views`)
                }
            }
        } catch (error) {
            console.error('Error copying views:', error)
        }
    }
})