import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative base so the build works from a GitHub Pages project path
  // (https://naomi448.github.io/privacy-xray-anomapay/).
  base: "./",
  plugins: [react()],
  // The AnomaPay SDK ships WASM (arm-bindings). Vite handles .wasm assets
  // natively; keep the SDK in its own chunk via dynamic import in the app.
  assetsInclude: ["**/*.wasm"],
});
