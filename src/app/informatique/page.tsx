import type { Metadata } from "next";
import InformatiqueTopicsPage from "./topics/page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "مواضيع دكتوراه الإعلام الآلي في الجزائر | DocMath DZ",
  description:
    "تصفح مواضيع مسابقات دكتوراه الإعلام الآلي في الجزائر مع التصفية حسب الجامعة والسنة والتخصص، بقارئ مباشر للصور وPDF.",
  alternates: { canonical: "https://docmathdz.dev/informatique" },
};

// دخول /informatique يفتح مباشرة صفحة تصفح المواضيع، دون صفحة وسيطة أو أزرار.
export default async function InformatiquePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  return <InformatiqueTopicsPage searchParams={searchParams} />;
}
