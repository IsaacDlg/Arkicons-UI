import { resolve, join } from 'node:path';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { catalogCategories, catalogProducts } from './src/data/catalogProducts.mjs';

function sitemapPlugin(siteUrl, command) {
    return {
        name: 'arkicons-sitemap',
        closeBundle() {
            if (command !== 'build') return;
            if (!siteUrl) {
                console.warn('VITE_SITE_URL no está definido; se omiten canonical y sitemap hasta conocer el dominio público.');
                return;
            }

            const baseUrl = siteUrl.replace(/\/$/, '');
            const paths = [
                '/',
                '/productos',
                ...catalogCategories.map((category) => `/productos/categoria/${category.id}`),
                ...catalogProducts.map((product) => product.href),
                '/nosotros',
                '/contacto',
            ];
            const lastmod = new Date().toISOString().slice(0, 10);
            const entries = [...new Set(paths)].map((path) => `  <url><loc>${baseUrl}${path}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n');
            const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
            const dist = resolve(process.cwd(), 'dist');
            writeFileSync(resolve(dist, 'sitemap.xml'), sitemap, 'utf8');

            const robotsPath = resolve(dist, 'robots.txt');
            let robots = readFileSync(robotsPath, 'utf8').replace(/^Sitemap:.*\r?\n?/gim, '').trimEnd();
            robots += `\nSitemap: ${baseUrl}/sitemap.xml\n`;
            writeFileSync(robotsPath, robots, 'utf8');
        },
    };
}

function githubPagesPlugin(enabled, base) {
    return {
        name: 'arkicons-github-pages-assets',
        closeBundle() {
            if (!enabled) return;
            const dist = resolve(process.cwd(), 'dist');
            const visit = (directory) => {
                for (const entry of readdirSync(directory, { withFileTypes: true })) {
                    const filePath = join(directory, entry.name);
                    if (entry.isDirectory()) {
                        visit(filePath);
                        continue;
                    }
                    if (!/\.(html|js|css|mjs|json|xml)$/i.test(entry.name)) continue;
                    const content = readFileSync(filePath, 'utf8')
                        .replaceAll('"/images/', `"${base}images/`)
                        .replaceAll("'/images/", `'${base}images/`)
                        .replaceAll('`/images/', `\`${base}images/`)
                        .replaceAll('url(/images/', `url(${base}images/`)
                        .replaceAll('"/showroom/', `"${base}showroom/`)
                        .replaceAll("'/showroom/", `'${base}showroom/`)
                        .replaceAll('`/showroom/', `\`${base}showroom/`)
                        .replaceAll('url(/showroom/', `url(${base}showroom/`);
                    writeFileSync(filePath, content, 'utf8');
                }
            };
            visit(dist);
            copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'));
            writeFileSync(resolve(dist, '.nojekyll'), '', 'utf8');
        },
    };
}

export default defineConfig(({ mode, command }) => {
    const { VITE_SITE_URL = '' } = loadEnv(mode, process.cwd(), 'VITE_');
    const siteUrl = /^https:\/\//i.test(VITE_SITE_URL) && !/localhost|127\.0\.0\.1/i.test(VITE_SITE_URL) ? VITE_SITE_URL : '';
    const isGitHubPages = process.env.GITHUB_PAGES === 'true';
    const base = isGitHubPages ? '/Arkicons-UI/' : '/';
    return {
        base,
        plugins: [react(), githubPagesPlugin(isGitHubPages, base), sitemapPlugin(siteUrl, command)],
    };
});
