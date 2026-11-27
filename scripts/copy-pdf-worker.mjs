import { copyFile, mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const packagePath = require.resolve("pdfjs-dist/package.json");
const version = JSON.parse(await readFile(packagePath, "utf8")).version;
const directory = join(process.cwd(), "public/pdfjs");
await mkdir(directory, { recursive: true });
await copyFile(join(dirname(packagePath), "legacy/build/pdf.worker.min.mjs"), join(directory, `worker-${version}.js`));
