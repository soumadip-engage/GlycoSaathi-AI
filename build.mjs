import { build } from "esbuild";
import { cpSync, mkdirSync, copyFileSync } from "node:fs";
cpSync("public", "dist", { recursive: true });
mkdirSync("dist/ocr", { recursive: true });
for (const file of [
  "tesseract.js/dist/worker.min.js",
  "tesseract.js/dist/tesseract.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
])
  copyFileSync("node_modules/" + file, "dist/ocr/" + file.split("/").pop());
await build({
  entryPoints: ["app/main.tsx"],
  outfile: "dist/bundle.js",
  bundle: true,
  external: ["/*.webp"],
  minify: true,
  jsx: "automatic",
  format: "esm",
  define: { "process.env.NODE_ENV": '"production"' },
});
copyFileSync(
  "node_modules/@zxing/library/umd/index.min.js",
  "dist/ocr/zxing.js",
);
copyFileSync(
  "node_modules/@zxing/library/LICENSE",
  "dist/ocr/zxing-license.txt",
);
