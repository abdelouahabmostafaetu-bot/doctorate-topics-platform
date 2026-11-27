import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { durationFromExamType } from "@/lib/exam-duration";
import {
  allocateManualLegacyId,
  ensureSpecialty,
  ensureUniversity,
  parseProblems,
  uniqueTopicSlug,
} from "@/lib/topic-helpers";
import { TOPICS_TAG } from "@/lib/topic-cache";

export const dynamic = "force-dynamic";

const SITE = "https://docmathdz.dev";
const INFO = { name: "docmathdz-mcp", version: "2.0.0" };
const MAX_ITEMS = 50;

type Json = Record<string, unknown>;

const BULK_TOOL = {
  name: "add_exams_bulk",
  description:
    "Import and publish official university exam topics in bulk directly into the DocMath DZ catalog (MongoDB).",
  inputSchema: {
    type: "object",
    properties: {
      defaults: {
        type: "object",
        properties: {
          university: { type: "string" },
          universityAr: { type: "string" },
          specialty: { type: "string" },
          specialtyAr: { type: "string" },
          examType: { type: "string", enum: ["general", "specialty"] },
          status: { type: "string", enum: ["draft", "published"] },
          durationMinutes: { type: "integer" },
          coefficient: { type: "integer" },
          sourceNote: { type: "string" },
        },
      },
      stopOnError: { type: "boolean" },
      exams: {
        type: "array",
        minItems: 1,
        maxItems: MAX_ITEMS,
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            university: { type: "string" },
            universityAr: { type: "string" },
            specialty: { type: "string" },
            specialtyAr: { type: "string" },
            year: { type: "integer" },
            examType: { type: "string", enum: ["general", "specialty"] },
            examNumber: { type: "integer" },
            status: { type: "string", enum: ["draft", "published"] },
            durationMinutes: { type: "integer" },
            coefficient: { type: "integer" },
            sourceNote: { type: "string" },
            sourceUrl: { type: "string" },
            problems: { type: "array", items: { type: "object" } },
          },
          required: ["year", "specialty"],
        },
      },
    },
    required: ["exams"],
  },
};

function isAuthorized(req: NextRequest): boolean {
  const secret = (process.env.MCP_SECRET || "").trim();
  const bearer = (req.headers.get("authorization") || "")
    .replace(/^Bearer\s+/i, "")
    .trim();
  return (
    Boolean(secret) &&
    (bearer === secret || req.nextUrl.searchParams.get("key") === secret)
  );
}

function rpc(id: unknown, payload: Json, status = 200) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, ...payload }, { status });
}

async function resolveUniversity(name: string, nameAr?: string) {
  const clean = name.trim();
  return (
    (await prisma.university.findFirst({
      where: {
        OR: [
          { name: { equals: clean, mode: "insensitive" } },
          { slug: slugify(clean) },
          { nameAr: clean },
        ],
      },
    })) || ensureUniversity({ name: clean, nameAr: nameAr || clean })
  );
}

async function resolveSpecialty(name: string, nameAr?: string) {
  const clean = name.trim();
  return (
    (await prisma.specialty.findFirst({
      where: {
        OR: [
          { name: { equals: clean, mode: "insensitive" } },
          { slug: slugify(clean) },
          { nameAr: clean },
        ],
      },
    })) || ensureSpecialty({ name: clean, nameAr: nameAr || clean })
  );
}

async function importExam(raw: Json) {
  const year = Number(raw.year);
  const examType = String(raw.examType || "specialty");
  const universityName = String(raw.university || "").trim();
  const specialtyName = String(raw.specialty || "").trim();

  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    throw new Error("invalid year");
  }
  if (!universityName || !specialtyName) {
    throw new Error("university and specialty are required");
  }
  if (examType !== "general" && examType !== "specialty") {
    throw new Error("examType must be general or specialty");
  }

  const [uni, spec] = await Promise.all([
    resolveUniversity(
      universityName,
      raw.universityAr ? String(raw.universityAr) : undefined,
    ),
    resolveSpecialty(
      specialtyName,
      raw.specialtyAr ? String(raw.specialtyAr) : undefined,
    ),
  ]);

  const examNumber = raw.examNumber == null ? null : Number(raw.examNumber);
  const existing = await prisma.topic.findFirst({
    where: {
      universityId: uni.id,
      specialtyId: spec.id,
      year,
      examType,
      examNumber,
    },
  });

  const source = String(
    raw.sourceUrl || raw.sourceNote || raw.pdfUrl || `MCP — ${uni.name} ${year}`,
  ).trim();
  const problems = Array.isArray(raw.problems)
    ? parseProblems(JSON.stringify(raw.problems))
    : undefined;

  if (existing) {
    const updated = await prisma.topic.update({
      where: { id: existing.id },
      data: {
        source,
        ...(problems && problems.length > 0 ? { problems } : {}),
      },
    });
    return {
      action: "updated",
      slug: updated.slug,
      url: `${SITE}/topics/${updated.slug}`,
    };
  }

  const slug = await uniqueTopicSlug(
    `${uni.name}-${year}-${examType}-${examNumber ?? "01"}`,
  );
  const parsedDuration = Number(raw.durationMinutes);
  const created = await prisma.topic.create({
    data: {
      slug,
      title:
        String(raw.title || "").trim() ||
        `مسابقة الدكتوراه ${year} — ${uni.nameAr}`,
      examType,
      year,
      examNumber,
      coefficient: raw.coefficient == null ? null : Number(raw.coefficient),
      durationMinutes:
        Number.isFinite(parsedDuration) && parsedDuration > 0
          ? parsedDuration
          : durationFromExamType(examType),
      universityId: uni.id,
      specialtyId: spec.id,
      source,
      problems: problems ?? [],
      files: [],
      legacyId: await allocateManualLegacyId(),
      status: raw.status === "published" ? "published" : "draft",
    },
  });

  return {
    action: "created",
    slug: created.slug,
    url: `${SITE}/topics/${created.slug}`,
  };
}

async function runBulk(args: Json) {
  const list = args.exams;
  if (!Array.isArray(list) || !list.length || list.length > MAX_ITEMS) {
    throw new Error(`exams must contain 1-${MAX_ITEMS} items`);
  }
  const defaults =
    args.defaults && typeof args.defaults === "object" && !Array.isArray(args.defaults)
      ? (args.defaults as Json)
      : {};
  const added: Json[] = [];
  const failed: Json[] = [];

  for (let index = 0; index < list.length; index++) {
    const item = { ...defaults, ...(list[index] as Json) };
    try {
      added.push({ index, ...(await importExam(item)) });
    } catch (error) {
      failed.push({
        index,
        error: error instanceof Error ? error.message : String(error),
      });
      if (args.stopOnError === true) break;
    }
  }

  revalidateTag(TOPICS_TAG);
  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath("/world");
  revalidatePath("/admin/topics");
  for (const item of added) revalidatePath(`/topics/${String(item.slug)}`);

  return JSON.stringify(
    {
      ok: failed.length === 0,
      requested: list.length,
      importedCount: added.length,
      failedCount: failed.length,
      added,
      failed,
    },
    null,
    2,
  );
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return rpc(null, { error: { code: -32001, message: "Unauthorized" } }, 401);
  }
  const body = (await request.json().catch(() => null)) as Json | null;
  if (!body) {
    return rpc(null, { error: { code: -32700, message: "Parse error" } }, 400);
  }
  const id = body.id;
  const method = String(body.method || "");
  const params = (body.params || {}) as Json;

  if (method === "initialize") {
    return rpc(id, {
      result: {
        protocolVersion: String(params.protocolVersion || "2025-03-26"),
        capabilities: { tools: { listChanged: false } },
        serverInfo: INFO,
        instructions:
          "Import and publish official university exam topics directly into DocMath DZ.",
      },
    });
  }
  if (method === "ping") return rpc(id, { result: {} });
  if (method.startsWith("notifications/")) {
    return new NextResponse(null, { status: 202 });
  }
  if (method === "tools/list") {
    return rpc(id, { result: { tools: [BULK_TOOL] } });
  }
  if (method === "tools/call") {
    const toolName = String(params.name || "");
    if (toolName !== BULK_TOOL.name) {
      return rpc(id, {
        result: {
          content: [{ type: "text", text: "ERROR: unknown tool" }],
          isError: true,
        },
      });
    }
    try {
      const text = await runBulk((params.arguments || {}) as Json);
      return rpc(id, {
        result: { content: [{ type: "text", text }], isError: false },
      });
    } catch (error) {
      return rpc(id, {
        result: {
          content: [
            {
              type: "text",
              text:
                "ERROR: " +
                (error instanceof Error ? error.message : String(error)),
            },
          ],
          isError: true,
        },
      });
    }
  }
  return rpc(id, { error: { code: -32601, message: "Method not found" } }, 404);
}

export async function GET(request: NextRequest) {
  if (process.env.PRIVATE_SITE_MODE === "true" && !isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    server: INFO,
    authorized: isAuthorized(request),
    endpoint: `${SITE}/api/mcp`,
    tools: [BULK_TOOL.name],
  });
}
