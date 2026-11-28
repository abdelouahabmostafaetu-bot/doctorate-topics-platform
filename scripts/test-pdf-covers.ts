import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildExamHtml, type PdfTopic } from "../src/lib/pdf/exam-template";

const topic: PdfTopic = {
  title: "Test", year: 2025, examType: "general", examNumber: 1,
  coefficient: null, durationMinutes: 120,
  university: { name: "Test University" }, specialty: { name: "Mathematics" },
  problems: [{ problemNumber: 1, title: "Exercise", statement: "Calculate $1+1$." }],
};

async function main() {
  const one = await buildExamHtml([topic], { toc: true });
  assert(!one.includes("data:image/jpeg;base64,"), "Single topics have no covers");
  const multiple = await buildExamHtml([topic, { ...topic, year: 2024 }], { toc: true });
  const data = [...multiple.matchAll(/src="data:image\/jpeg;base64,([^"]+)"/g)];
  assert.equal(data.length, 2);
  for (const [index, name] of ["cover", "back"].entries()) {
    const file = await readFile(`public/images/pdf-${name}.jpg`);
    assert(Buffer.from(data[index][1], "base64").equals(file));
    assert(file.length < 150_000, `${name} exceeds 150 KB`);
  }
  assert(!/https?:\/\/[^" ]*\/images\/pdf-(cover|back)/i.test(multiple));
  console.log("Local PDF cover checks passed.");
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
