import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

// Moderation endpoint. Auth: logged-in ADMIN/SUPER_ADMIN session,
// OR ?key=SECRET / "Authorization: Bearer SECRET" (ADMIN_SECRET / MCP_SECRET).
async function isAuthorized(req: NextRequest): Promise<boolean> {
	try {
		const session = await auth()
		const role = session?.user?.role
		if (role === "ADMIN" || role === "SUPER_ADMIN") {
			return true
		}
	} catch {
		// Fall back to secret check below
	}

	const secret = process.env.ADMIN_SECRET || process.env.MCP_SECRET
	if (!secret) return false
	const key = new URL(req.url).searchParams.get("key")
	const authHeader = req.headers.get("authorization")
	return key === secret || authHeader === `Bearer ${secret}`
}

// GET /api/solutions/moderate -> list suggestions (defaults to PENDING, or ?status=ALL)
export async function GET(req: NextRequest) {
	if (!(await isAuthorized(req))) {
		return NextResponse.json(
			{ ok: false, error: "Unauthorized" },
			{ status: 401 },
		)
	}
	try {
		const statusFilter = new URL(req.url).searchParams.get("status")
		const where =
			statusFilter === "ALL"
				? {}
				: statusFilter === "APPROVED" || statusFilter === "REJECTED"
					? { status: statusFilter }
					: { status: "PENDING" }

		const pending = await prisma.solutionSuggestion.findMany({
			where,
			orderBy: { createdAt: "desc" },
		})

		const topicIds = Array.from(new Set(pending.map((p) => p.topicId)))
		const topics = await prisma.topic.findMany({
			where: { id: { in: topicIds } },
			select: { id: true, title: true, slug: true },
		})
		const topicById = new Map(topics.map((t) => [t.id, t]))

		return NextResponse.json({
			ok: true,
			pending: pending.map((p) => ({
				id: p.id,
				topicId: p.topicId,
				topicTitle: topicById.get(p.topicId)?.title ?? "",
				topicSlug: topicById.get(p.topicId)?.slug ?? "",
				problemIndex: p.problemIndex,
				authorName: p.authorName,
				contentText: p.contentText,
				status: p.status,
				createdAt: p.createdAt,
			})),
		})
	} catch {
		return NextResponse.json(
			{ ok: false, error: "Database error" },
			{ status: 500 },
		)
	}
}

// POST /api/solutions/moderate
// Body: { id, action: "approve" | "reject" | "delete" }
export async function POST(req: NextRequest) {
	if (!(await isAuthorized(req))) {
		return NextResponse.json(
			{ ok: false, error: "Unauthorized" },
			{ status: 401 },
		)
	}

	let body: { id?: string; action?: string }
	try {
		body = await req.json()
	} catch {
		return NextResponse.json(
			{ ok: false, error: "Invalid JSON body" },
			{ status: 400 },
		)
	}

	const { id, action } = body ?? {}
	if (!id || (action !== "approve" && action !== "reject" && action !== "delete")) {
		return NextResponse.json(
			{ ok: false, error: "id and action (approve|reject|delete) are required" },
			{ status: 400 },
		)
	}

	try {
		if (action === "delete") {
			await prisma.solutionSuggestion.delete({ where: { id } })
			return NextResponse.json({ ok: true, id, status: "DELETED" })
		}
		const updated = await prisma.solutionSuggestion.update({
			where: { id },
			data: { status: action === "approve" ? "APPROVED" : "REJECTED" },
		})
		return NextResponse.json({ ok: true, id: updated.id, status: updated.status })
	} catch {
		return NextResponse.json(
			{ ok: false, error: "Database error" },
			{ status: 500 },
		)
	}
}
