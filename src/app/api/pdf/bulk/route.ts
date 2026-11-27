import { NextResponse } from "next/server";

function gone() {
  return NextResponse.json(
    { error: "Bulk exam PDF downloads are disabled." },
    {
      status: 410,
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}

export const GET = gone;
export const POST = gone;
