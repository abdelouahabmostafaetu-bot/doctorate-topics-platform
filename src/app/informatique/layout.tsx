import { notFound } from "next/navigation";

// إخفاء قسم الإعلام الآلي كليًا (يُرجع 404 لجميع مسارات /informatique/*)
export default function InformatiqueLayout() {
  notFound();
}
