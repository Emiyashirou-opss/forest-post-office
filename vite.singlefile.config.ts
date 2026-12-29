import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function inlineForFileProtocol(): Plugin {
  return {
    name: 'inline-for-file-protocol',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset') return;

      let html = String(htmlAsset.source);

      // Strip legacy .woff fallback URLs before CSS gets emitted/inlined (modern browsers use .woff2)
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && fileName.endsWith('.css')) {
          let css = String(item.source);
          css = css.replace(/,\s*url\([^)]+\)\s*format\(['"]woff['"]\)/g, '');
          // Escape closing style tag just in case
          css = css.replace(/<\/style/gi, '<\\/style');
          const linkRe = new RegExp(
            `<link[^>]*href=["']\\.?\\/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
            'i'
          );
          if (linkRe.test(html)) {
            html = html.replace(linkRe, () => `<style>${css}</style>`);
            delete bundle[fileName];
          }
        }
      }

      // Drop orphaned .woff asset so single HTML stays leaner
      for (const fileName of Object.keys(bundle)) {
        if (fileName.endsWith('.woff')) {
          delete bundle[fileName];
        }
      }

      // Inline JS chunks as classic <script> just before </body>
      // (browsers ignore `defer` on inline scripts, so placing before </body> guarantees #root exists!)
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && fileName.endsWith('.js')) {
          const code = item.code.replace(/<\/script/gi, '<\\/script');
          const scriptRe = new RegExp(
            `<script[^>]*src=["']\\.?\\/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*></script>`,
            'i'
          );
          if (scriptRe.test(html)) {
            html = html.replace(scriptRe, '');
            html = html.replace('</body>', () => `  <script>${code}</script>\n  </body>`);
            delete bundle[fileName];
          }
        }
      }

      // Rename emitted HTML cleanly
      htmlAsset.source = html;
      htmlAsset.fileName = 'ForestPostOffice-Preview.html';
      delete bundle['index.html'];
      bundle['ForestPostOffice-Preview.html'] = htmlAsset;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), inlineForFileProtocol()],
  build: {
    outDir: 'dist-preview',
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
  },
});
