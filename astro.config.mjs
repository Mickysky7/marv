import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { syncDecapMedia } from './scripts/sync-decap-media.mjs';

// Sync media uploaded by Decap CMS into public assets before build/dev.
function decapMediaSync() {
  return {
    name: 'decap-media-sync',
    hooks: {
      'astro:config:setup': async ({ logger }) => {
        const copied = await syncDecapMedia();
        if (copied > 0) {
          logger.info(`[decap-media-sync] copied ${copied} media file(s) into public/assets`);
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://marv.lat',
  integrations: [decapMediaSync(), tailwind()],
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
  },
});
