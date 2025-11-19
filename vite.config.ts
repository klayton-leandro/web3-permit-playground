import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(), // Suporte ao React
    tsconfigPaths() // Suporte para caminhos do tsconfig.json
  ],
  resolve: {
    alias: [
      { find: "hook", replacement: "/src/hook" },
      { find: "consts", replacement: "/src/consts" },
      { find: "components", replacement: "/src/components" },
      { find: "services", replacement: "/src/services" },
      { find: "envs", replacement: "/src/envs" },
      { find: "utils", replacement: "/src/utils" },
      { find: "types", replacement: "/src/types" },
    ],
  },
  build: {
    outDir: path.resolve(__dirname, "dist"),
    rollupOptions: {
      input: "./src/main.tsx",
      output: {
        format: "es",
        entryFileNames: "bundle.js",
      },
      plugins: [
        {
          name: "externalize-deps",
          resolveId(source) {
            if (source.includes("node_modules")) {
              return { id: source, external: true };
            }
          },
        },
      ],
    },
    terserOptions: {
      format: {
        comments: false,
      },
      compress: {
        drop_console: true,
      },
      mangle: {
        safari10: true,
      },
    },
  },
});
