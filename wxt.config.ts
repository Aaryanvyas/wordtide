import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  outDir: 'output',
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'wordtide',
    description: "Swap a few words on the pages you read into the language you're learning.",
    permissions: ['storage', 'activeTab'],
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: { id: 'wordtide@jatinprajapati', data_collection_permissions: { required: ['none'] } },
      },
    }),
  }),
});
