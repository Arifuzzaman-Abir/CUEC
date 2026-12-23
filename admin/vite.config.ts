import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '..');

function cuecChildDashboardBridge(): Plugin {
  const bridgesDir = path.resolve(__dirname, 'frontend/src/bridges');
  const childDirs = [
    path.resolve(WORKSPACE_ROOT, 'cuccContro'),
    path.resolve(WORKSPACE_ROOT, 'cuecContro'),
    path.resolve(WORKSPACE_ROOT, 'user'),
  ];

  return {
    name: 'cuec-child-dashboard-bridge',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer) return null;
      const normalizedImporter = path.resolve(importer);
      const isChildModule = childDirs.some(dir => normalizedImporter.startsWith(dir + path.sep));
      if (!isChildModule) return null;

      if (source === '../auth.js' || source === './auth.js') {
        return path.resolve(bridgesDir, 'childAuthBridge.ts');
      }
      if (source === '../api.js' || source === './api.js') {
        return path.resolve(bridgesDir, 'childApiBridge.ts');
      }
      return null;
    },
  };
}

export default defineConfig(() => {
  return {
    root: path.resolve(__dirname, 'frontend'),
    plugins: [cuecChildDashboardBridge(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'frontend/src'),
        '@cucc-dashboard': path.resolve(WORKSPACE_ROOT, 'cuccContro/frontend/js/pages/AdminDashboard.jsx'),
        '@cuec-dashboard': path.resolve(WORKSPACE_ROOT, 'cuecContro/frontend/js/pages/AdminDashboard.jsx'),
        '@user-dashboard': path.resolve(WORKSPACE_ROOT, 'user/frontend/js/pages/StudentDashboard.jsx'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      fs: {
        allow: [WORKSPACE_ROOT],
      },
    },
    build: {
      outDir: path.resolve(__dirname, 'dist'),
      emptyOutDir: true,
    },
  };
});
