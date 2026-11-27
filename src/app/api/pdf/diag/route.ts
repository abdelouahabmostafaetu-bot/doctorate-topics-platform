import { NextResponse } from "next/server";

function gone() {
  return NextResponse.json(
    { error: "PDF diagnostics endpoint is disabled." },
    {
      status: 410,
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}

export const GET = gone;
