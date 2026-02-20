import { copyFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = process.cwd();
const contentDir = path.join(rootDir, 'src', 'content');
const publicDir = path.join(rootDir, 'public');
const publicMarker = `${path.sep}public${path.sep}`;
const assetsPrefix = ['assets', 'images'];

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await listFiles(fullPath)));
      continue;
    }

    if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

function getDestinationPath(sourcePath) {
  const markerIndex = sourcePath.lastIndexOf(publicMarker);
  if (markerIndex === -1) {
    return null;
  }

  const relFromPublic = sourcePath.slice(markerIndex + publicMarker.length);
  const parts = relFromPublic.split(path.sep).filter(Boolean);

  if (parts.length < 3) {
    return null;
  }

  if (parts[0] !== assetsPrefix[0] || parts[1] !== assetsPrefix[1]) {
    return null;
  }

  return path.join(publicDir, ...parts);
}

export async function syncDecapMedia() {
  let copied = 0;

  try {
    const files = await listFiles(contentDir);

    for (const sourcePath of files) {
      const destinationPath = getDestinationPath(sourcePath);
      if (!destinationPath) {
        continue;
      }

      await mkdir(path.dirname(destinationPath), { recursive: true });
      await copyFile(sourcePath, destinationPath);
      copied += 1;
    }

    return copied;
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      return 0;
    }

    throw error;
  }
}

const entryScript = process.argv[1] ? path.resolve(process.argv[1]) : '';
const currentScript = fileURLToPath(import.meta.url);

if (entryScript === currentScript) {
  const copied = await syncDecapMedia();
  if (copied > 0) {
    console.log(`[sync-decap-media] Copied ${copied} file(s) to public assets.`);
  }
}
