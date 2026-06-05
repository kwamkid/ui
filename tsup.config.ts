import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  // Bundle the CSS import (react-image-crop / our own) into dist/index.css.
  injectStyle: false,
  // Keep peers external so consumers dedupe them.
  external: ["react", "react-dom", "react-easy-crop", "smartcrop", "lucide-react"],
  clean: true,
  treeshake: true,
});
