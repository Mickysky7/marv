import { readFile, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const rootDir = process.cwd();
const cleanMode = process.argv.includes('--delete');
const managedCollections = [
  {
    slug: 'projects',
    markdownDir: path.join(rootDir, 'src', 'content', 'proyectos'),
    publicDir: path.join(rootDir, 'public', 'assets', 'images', 'projects'),
    mirrorDir: path.join(rootDir, 'src', 'content', 'proyectos', 'public', 'assets', 'images', 'projects'),
  },
  {
    slug: 'stock',
    markdownDir: path.join(rootDir, 'src', 'content', 'stock'),
    publicDir: path.join(rootDir, 'public', 'assets', 'images', 'stock'),
    mirrorDir: path.join(rootDir, 'src', 'content', 'stock', 'public', 'assets', 'images', 'stock'),
  },
];

function toPosix(value) {
  return value.replace(/\\/g, '/');
}

function normalizeReference(value) {
  const normalized = value.trim().replace(/[),.;:!?]+$/, '');
  const [withoutHash] = normalized.split('#');
  const [withoutQuery] = withoutHash.split('?');
  return withoutQuery;
}

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

async function listFilesRecursively(dir) {
  if (!(await exists(dir))) {
    return [];
  }

  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFilesRecursively(fullPath)));
      continue;
    }

    if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

async function collectMarkdownReferences(markdownDir) {
  const references = new Set();
  const markdownFiles = (await listFilesRecursively(markdownDir)).filter((filePath) => filePath.endsWith('.md'));

  for (const filePath of markdownFiles) {
    const source = await readFile(filePath, 'utf8');
    const matches = source.match(/\/assets\/images\/(?:projects|stock)\/[^\s"'`)\]}]+/g) ?? [];

    for (const match of matches) {
      references.add(normalizeReference(match));
    }
  }

  return references;
}

async function collectManagedFiles(collection) {
  const files = [];
  const publicFiles = await listFilesRecursively(collection.publicDir);
  const mirrorFiles = await listFilesRecursively(collection.mirrorDir);

  for (const filePath of publicFiles) {
    const relative = toPosix(path.relative(collection.publicDir, filePath));
    files.push({
      filePath,
      url: `/assets/images/${collection.slug}/${relative}`,
      bucket: 'public',
    });
  }

  for (const filePath of mirrorFiles) {
    const relative = toPosix(path.relative(collection.mirrorDir, filePath));
    files.push({
      filePath,
      url: `/assets/images/${collection.slug}/${relative}`,
      bucket: 'content-mirror',
    });
  }

  return files;
}

async function run() {
  const allReferences = new Set();
  for (const collection of managedCollections) {
    const references = await collectMarkdownReferences(collection.markdownDir);
    for (const item of references) {
      allReferences.add(item);
    }
  }

  const orphanFiles = [];
  for (const collection of managedCollections) {
    const files = await collectManagedFiles(collection);
    for (const file of files) {
      if (!allReferences.has(file.url)) {
        orphanFiles.push(file);
      }
    }
  }

  if (orphanFiles.length === 0) {
    console.log('[clean-orphan-media] No orphan media found.');
    return;
  }

  if (!cleanMode) {
    console.log(`[clean-orphan-media] Found ${orphanFiles.length} orphan file(s):`);
    for (const orphan of orphanFiles) {
      console.log(`- ${toPosix(path.relative(rootDir, orphan.filePath))} (${orphan.bucket})`);
    }
    console.log('[clean-orphan-media] Dry run only. Use --delete to remove files.');
    return;
  }

  for (const orphan of orphanFiles) {
    await rm(orphan.filePath, { force: true });
  }

  console.log(`[clean-orphan-media] Deleted ${orphanFiles.length} orphan file(s).`);
}

await run();
