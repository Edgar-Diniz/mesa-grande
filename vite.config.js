import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

// base "./" faz o build funcionar em qualquer subpasta (ex.: https://usuario.github.io/repositorio/).
export default defineConfig({
  base: "./",
  plugins: [vue(), tailwindcss()],
});
