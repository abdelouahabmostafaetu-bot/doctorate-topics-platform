// ألوان أغلفة الدفاتر — ملف خفيف آمن للاستيراد من مكوّنات المتصفح
export const NOTEBOOK_COLORS = [
  { name: "Teal", value: "#194a50" },
  { name: "Navy", value: "#1e3a5f" },
  { name: "Forest", value: "#1a4731" },
  { name: "Plum", value: "#3b1f6e" },
  { name: "Rust", value: "#7a2e0e" },
  { name: "Wine", value: "#6b1a3a" },
  { name: "Slate", value: "#2c3e50" },
  { name: "Olive", value: "#3d4a1a" },
] as const;

export const DEFAULT_NOTEBOOK_COLOR: string = NOTEBOOK_COLORS[0].value;

/** يقبل ألوان hex فقط حتى لا يُخزَّن أي شيء آخر داخل style */
export function safeNotebookColor(value: unknown): string {
  const text = String(value ?? "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(text) ? text : DEFAULT_NOTEBOOK_COLOR;
}
