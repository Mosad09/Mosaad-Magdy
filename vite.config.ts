import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const mediaDir = path.join(rootDir, 'public', 'media');

function discoverDemoVideos(): string[] {
  if (!fs.existsSync(mediaDir)) return [];
  return fs
    .readdirSync(mediaDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => fs.existsSync(path.join(mediaDir, slug, 'demo.mp4')));
}

export default defineConfig({
  base: '/Mosaad-Magdy/',
  plugins: [react(), tailwindcss()],
  define: {
    __AVAILABLE_DEMO_VIDEOS__: JSON.stringify(discoverDemoVideos()),
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    sourcemap: false,
  },
});
