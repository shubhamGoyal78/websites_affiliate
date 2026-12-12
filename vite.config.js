import { readFileSync } from "node:fs";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const NOT_PREBUNDLED = new Set(["react", "react-dom", "@tanstack/react-start", "@tanstack/react-router", "@tanstack/react-router-ssr-query", "tailwindcss-animate"]);
const { dependencies } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const PREBUNDLE = Object.keys(dependencies).filter((name) => !NOT_PREBUNDLED.has(name));

const BROWSER_PREBUNDLE = [
  "@tanstack/react-router", "@tanstack/react-router/ssr/client", "@tanstack/router-core", "@tanstack/router-core/isServer",
  "@tanstack/router-core/ssr/client",
  "@tanstack/router-core/scroll-restoration-script", "@tanstack/history", "@tanstack/start-fn-stubs",
  "seroval", "seroval-plugins/web", "cookie-es",
];

const jsxInJsFiles = {
  rolldownOptions: { moduleTypes: { ".js": "jsx" } }
};

export default defineConfig({
  resolve: {
    alias: {
      "@/": "/src/",
    },
  },
  optimizeDeps: { include: [...PREBUNDLE, ...BROWSER_PREBUNDLE], ...jsxInJsFiles },
  environments: {
    ssr: {
      optimizeDeps: { include: PREBUNDLE, ...jsxInJsFiles },
    },
  },
  plugins: [
    tanstackStart({
      srcDirectory: "src",
      // Disable route-level code splitting so no ?tsr-split URLs are generated.
      // Those URLs contain "split" which Brave's ad blocker flags as a tracker.
      router: {
        codeSplittingOptions: { defaultBehavior: [] },
      },
    }),
    react(),
  ],
});
