/**
 * Post-build script: Injects the hashed asset filenames from dist/assets/
 * into the Service Worker's precache list so they are available offline
 * from the very first visit.
 */
import fs from 'fs';
import path from 'path';

const DIST_DIR = path.resolve('dist');
const SW_PATH = path.join(DIST_DIR, 'sw.js');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');

// Read all built asset files
const assetFiles = fs.readdirSync(ASSETS_DIR).map((f) => `/assets/${f}`);

console.log('📦 Injecting precache assets into sw.js:', assetFiles);

// Read the SW template
let swContent = fs.readFileSync(SW_PATH, 'utf-8');

// Replace the placeholder with real asset paths
swContent = swContent.replace(
  "'__BUILD_ASSETS__'",
  assetFiles.map((f) => `'${f}'`).join(', ')
);

fs.writeFileSync(SW_PATH, swContent);
console.log('✅ sw.js updated with precache manifest');
