import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_STYLES_DIR = path.resolve(__dirname, '../../studio/assets/styles');
const DOWNLOADS_STYLES_DIR =
  'C:\\Users\\bpnta\\Downloads\\3D-Styles-Pack\\3D-Styles-Pack';

export const DEFAULT_STYLES_DIR =
  process.env.KANTOR_STYLES_DIR ||
  (fs.existsSync(LOCAL_STYLES_DIR) ? LOCAL_STYLES_DIR : DOWNLOADS_STYLES_DIR);

const DISPLAY_NAMES = {
  'documentary-evidence-board': 'Documentary Evidence Board',
  'ink-story-shorts': 'Ink Story Shorts',
  'mannequin-doc-3d': 'Mannequin Doc 3D',
  'mascot-explainer-reels': 'Mascot Explainer Reels',
  'photoreal-3d-explainer-shorts': 'Photoreal 3D Explainer Shorts',
  'pixel-explainer-reels': 'Pixel Explainer Reels',
  'roblox-style-story-reels': 'Roblox Style Story Reels',
  'stickman-3d-style': 'Stickman 3D Style',
};

function toTitleCase(slug) {
  return slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

/**
 * List available 3D visual styles from the styles pack directory.
 * @returns {Array<{id: string, name: string, folderPath: string, docFile: string, docPath: string}>}
 */
export function listStudioStyles() {
  if (!fs.existsSync(DEFAULT_STYLES_DIR)) return [];
  const entries = fs.readdirSync(DEFAULT_STYLES_DIR, { withFileTypes: true });
  const styles = [];

  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const folderPath = path.join(DEFAULT_STYLES_DIR, ent.name);
    const mdFiles = fs
      .readdirSync(folderPath)
      .filter((f) => f.toLowerCase().endsWith('.md'))
      .sort();
    const docFile = mdFiles[0] || '';
    const docPath = docFile ? path.join(folderPath, docFile) : folderPath;
    styles.push({
      id: ent.name,
      name: DISPLAY_NAMES[ent.name] || toTitleCase(ent.name),
      folderPath,
      docFile,
      docPath,
    });
  }

  return styles.sort((a, b) => a.name.localeCompare(b.name));
}

export function getStudioStyleById(styleId) {
  if (!styleId || styleId === 'default') return null;
  return listStudioStyles().find((s) => s.id === styleId) || null;
}
