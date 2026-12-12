import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/websites_affiliate/",
  resolve: {
    alias: {
      "@/lib/server-fns": "/src/lib/client-fns.js",
      "@/": "/src/",
    },
  },
  define: {
    "import.meta.env.VITE_API_BASE": JSON.stringify(
      process.env.VITE_API_BASE || "https://pickwise.45-196-196-194.sslip.io"
    ),
    "import.meta.env.VITE_BASE_PATH": JSON.stringify("/websites_affiliate"),
  },
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: false,
    }),
    react(),
  ],
  build: {
    outDir: "dist-pages",
    emptyOutDir: true,
    rollupOptions: {
      input: "pages.html",
    },
  },
});
