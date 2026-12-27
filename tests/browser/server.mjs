import { rm } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

// Suites may run at the same time. Sharing one dependency cache left a server waiting forever on close.
const cacheDir = path.resolve(`node_modules/.vite/fixture-${process.pid}`);

export const startFixtureServer = async () => {
  const server = await createServer({
    cacheDir,
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    optimizeDeps: {
      noDiscovery: true,
      include: ['vue', 'dayjs', 'dayjs/plugin/customParseFormat', 'dayjs/plugin/isToday', 'dayjs/plugin/localeData', 'dayjs/plugin/weekday', 'dayjs/locale/en', 'dayjs/locale/tr'],
    },
    logLevel: 'error',
  });
  await server.listen();
  return server;
};

export const stopFixtureServer = async (server) => {
  server.httpServer?.closeAllConnections();
  await server.close();
  await rm(cacheDir, { recursive: true, force: true });
};
