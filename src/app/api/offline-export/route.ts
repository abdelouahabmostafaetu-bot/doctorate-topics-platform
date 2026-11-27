import { NextResponse } from "next/server";

function gone() {
  return NextResponse.json(
    { error: "Offline bulk exam export is disabled." },
    {
      status: 410,
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}

export const GET = gone;
