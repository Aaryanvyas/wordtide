import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  outDir: 'output',
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'wordtide',
    description: "Swap a few words on the pages you read into the language you're learning.",
    icons: { 16: 'icons/16.png', 32: 'icons/32.png', 48: 'icons/48.png', 128: 'icons/128.png' },
    permissions: ['storage', 'activeTab'],
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: { id: 'wordtide@jatinprajapati', data_collection_permissions: { required: ['none'] } },
      },
    }),
  }),
});
