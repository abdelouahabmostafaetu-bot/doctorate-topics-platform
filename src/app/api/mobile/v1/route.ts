import { mobileJson, mobileOptions } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

export function GET() {
  return mobileJson({
    name: "DocMath DZ Mobile API",
    version: "v1",
    readOnly: true,
    endpoints: {
      home: "/api/mobile/v1/home",
      topics: "/api/mobile/v1/topics?q=&university=&year=&specialty=&examType=&page=1&limit=20",
      topic: "/api/mobile/v1/topics/{slug}",
      universities: "/api/mobile/v1/universities",
      specialties: "/api/mobile/v1/specialties",
      announcements: "/api/mobile/v1/announcements?limit=30",
      lectures: "/api/mobile/v1/lectures",
    },
  });
}
