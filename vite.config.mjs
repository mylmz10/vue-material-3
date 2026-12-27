import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const isDayjs = (id) => id === 'dayjs' || id.startsWith('dayjs/');

// `vite build` writes one ES module per source file, so an app pays only for the components it imports.
// `vite build --mode umd` adds the single script for `require()` and `<script>` tags.
export default defineConfig(({ mode }) => {
  const umd = mode === 'umd';
  return {
    plugins: [vue()],
    build: {
      emptyOutDir: !umd,
      lib: {
        entry: 'src/main.js',
        name: 'VueMaterial3',
        formats: [umd ? 'umd' : 'es'],
        fileName: () => 'vue-material-3.umd.js',
        cssFileName: 'vue-material-3',
      },
      rollupOptions: {
        external: (id) => id === 'vue' || (!umd && isDayjs(id)),
        output: umd
          ? { globals: { vue: 'Vue' } }
          : {
              preserveModules: true,
              preserveModulesRoot: 'src',
              // The .mjs extension marks ES modules for every Node version without `"type": "module"`,
              // which would turn the UMD file into an ES module too.
              entryFileNames: 'es/[name].mjs',
              // Node resolves dayjs subpaths only with their extension.
              paths: (id) => (id.startsWith('dayjs/') ? `${id}.js` : id),
            },
      },
    },
  };
});
