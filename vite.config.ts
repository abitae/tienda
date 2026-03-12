import path from 'path';
import { fileURLToPath } from 'url';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Corrige imports relativos sin extensión en react-smooth/es6 (./Animate → ./Animate.js) */
function reactSmoothResolver() {
    const reactSmoothDir = path.resolve(__dirname, 'node_modules/react-smooth/es6');
    return {
        name: 'react-smooth-resolver',
        resolveId(id: string, importer?: string) {
            if (!importer || !importer.replace(/\\/g, '/').includes('react-smooth/es6/')) return null;
            if (!id.startsWith('.')) return null;
            const resolved = path.resolve(path.dirname(importer), `${id}.js`);
            if (!resolved.startsWith(reactSmoothDir)) return null;
            return resolved;
        },
    };
}

export default defineConfig({
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'resources/js'),
            '@radix-ui/react-alert-dialog': path.resolve(__dirname, 'resources/js/components/ui/alert-dialog.tsx'),
        },
    },
    plugins: [
        reactSmoothResolver(),
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react({
            babel: {
                plugins: ['babel-plugin-react-compiler'],
            },
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ],
    esbuild: {
        jsx: 'automatic',
    },
});
