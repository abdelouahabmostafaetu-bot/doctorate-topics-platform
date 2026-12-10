import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import rehypeKatex from "rehype-katex";
import {
  createRemarkNormalizeKatexMath,
  prepareNotebookSource,
  rehypeStyleMathCallouts,
  rehypeWrapDisplayMath,
  remarkVideo,
} from "@/lib/notebook-markdown";

/** يعرض نص فصل (Markdown + LaTeX) — يعمل في مكوّنات الخادم والمتصفح معًا */
export function NotebookMarkdown({ source }: { source: string }) {
  const { normalized, labels } = prepareNotebookSource(source);

  return (
    <div className="notebook-prose">
      <ReactMarkdown
        remarkPlugins={[
          remarkGfm,
          remarkMath,
          remarkVideo,
          createRemarkNormalizeKatexMath(labels),
        ]}
        rehypePlugins={[
          rehypeRaw,
          [rehypeKatex, { strict: false, throwOnError: false }],
          rehypeStyleMathCallouts,
          rehypeWrapDisplayMath,
        ]}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
