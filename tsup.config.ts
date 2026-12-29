import { copyFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "tsup";

const PEERS = [
  "react",
  "react-dom",
  "react-easy-crop",
  "smartcrop",
  "lucide-react",
  // motion engines: optional peers, each used by one entry only
  "motion",
  "@base-ui/react",
  "sonner",
  "@number-flow/react",
];

export default defineConfig({
  entry: {
    index: "src/index.ts",
    motion: "src/motion/index.ts",
    "motion-sheet": "src/motion/sheet.tsx",
    "motion-overlay": "src/motion/overlay.tsx",
    "motion-list": "src/motion/list.tsx",
    "motion-toast": "src/motion/toast.tsx",
    "motion-number": "src/motion/number.tsx",
  },
  format: ["esm"],
  dts: true,
  // Bundle the CSS import (react-image-crop / our own) into dist/index.css.
  injectStyle: false,
  // Keep peers (and their subpaths, e.g. motion/react) external so consumers dedupe them.
  external: PEERS.flatMap((p) => [p, new RegExp(`^${p.replace("/", "\\/")}/`)]),
  clean: true,
  treeshake: true,
  onSuccess: async () => {
    copyFileSync("src/motion/motion.css", "dist/motion.css");
    // Every component here is a client component (Next App Router). The treeshake pass drops
    // directives, so stamp "use client" on every emitted JS file after the build.
    for (const f of readdirSync("dist")) {
      if (!f.endsWith(".js")) continue;
      const path = `dist/${f}`;
      const code = readFileSync(path, "utf8");
      if (!code.startsWith('"use client"')) writeFileSync(path, `"use client";\n${code}`);
    }
  },
});
