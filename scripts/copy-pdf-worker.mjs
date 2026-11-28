import { copyFile, mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const packagePath = require.resolve("pdfjs-dist/package.json");
const version = JSON.parse(await readFile(packagePath, "utf8")).version;
const directory = join(process.cwd(), "public/pdfjs");
await mkdir(directory, { recursive: true });
const source = join(dirname(packagePath), "legacy/build/pdf.worker.min.mjs");
const destination = join(directory, `worker-${version}.js`);
// تخطَّ النسخ إن كان الملف الوجهة مطابقًا للمصدر (تجنّب العمل المتكرر في postinstall/prebuild)
try {
  const [sourceBuffer, destinationBuffer] = await Promise.all([readFile(source), readFile(destination)]);
  if (sourceBuffer.equals(destinationBuffer)) {
    console.log(`[copy-pdf-worker] worker-${version}.js up to date, skipping.`);
    process.exit(0);
  }
} catch {
  // الوجهة غير موجودة — تابع النسخ
}
await copyFile(source, destination);
console.log(`[copy-pdf-worker] copied worker-${version}.js`);
