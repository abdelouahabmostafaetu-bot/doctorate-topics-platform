"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

type SuggestionItem = {
	id: string
	topicId: string
	topicTitle: string
	topicSlug: string
	problemIndex: number
	authorName: string | null
	contentText: string
	status: string
	createdAt: string
}

type FilterStatus = "PENDING" | "APPROVED" | "REJECTED" | "ALL"

export default function AdminSolutionsPage() {
	const [statusFilter, setStatusFilter] = useState<FilterStatus>("PENDING")
	const [items, setItems] = useState<SuggestionItem[] | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	const load = useCallback(async (filter: FilterStatus) => {
		setLoading(true)
		setError(null)
		try {
			const res = await fetch(`/api/solutions/moderate?status=${filter}`, {
				cache: "no-store",
			})
			const data = await res.json()
			if (!data.ok) throw new Error(data.error || "حدث خطأ أثناء التحميل")
			setItems(data.pending)
		} catch (e: unknown) {
			setError(e instanceof Error ? e.message : "حدث خطأ")
			setItems(null)
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		void load(statusFilter)
	}, [load, statusFilter])

	async function act(id: string, action: "approve" | "reject" | "delete") {
		try {
			const res = await fetch("/api/solutions/moderate", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ id, action }),
			})
			const data = await res.json()
			if (!data.ok) throw new Error(data.error || "حدث خطأ")
			if (action === "delete" || statusFilter !== "ALL") {
				setItems((prev) => (prev ? prev.filter((p) => p.id !== id) : prev))
			} else {
				setItems((prev) =>
					prev
						? prev.map((p) => (p.id === id ? { ...p, status: data.status } : p))
						: prev,
				)
			}
		} catch (e: unknown) {
			setError(e instanceof Error ? e.message : "حدث خطأ")
		}
	}

	const tabs: Array<{ id: FilterStatus; label: string }> = [
		{ id: "PENDING", label: "⏳ في الانتظار" },
		{ id: "APPROVED", label: "✅ المقبولة" },
		{ id: "REJECTED", label: "❌ المرفوضة" },
		{ id: "ALL", label: "📋 الكل" },
	]

	return (
		<main dir="rtl" className="mx-auto max-w-4xl space-y-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="text-xl font-bold">💡 مراجعة حلول الطلبة المقترحة</h1>
					<p className="mt-1 text-xs text-muted-foreground">
						تعمل تلقائيًا بصلاحية حساب الأدمين دون الحاجة لإدخال مفتاح سري.
					</p>
				</div>
				<button
					type="button"
					onClick={() => void load(statusFilter)}
					disabled={loading}
					className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-60"
				>
					{loading ? "جارٍ التحديث..." : "🔄 تحديث"}
				</button>
			</div>

			<div className="flex flex-wrap gap-2">
				{tabs.map((tab) => (
					<button
						key={tab.id}
						type="button"
						onClick={() => setStatusFilter(tab.id)}
						className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
							statusFilter === tab.id
								? "border-primary bg-primary text-primary-foreground"
								: "bg-card hover:bg-muted"
						}`}
					>
						{tab.label}
					</button>
				))}
			</div>

			{error && <p className="text-sm text-red-500">❌ {error}</p>}

			{!loading && items !== null && items.length === 0 && (
				<div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
					لا توجد حلول في هذا القسم حاليًا 🎉
				</div>
			)}

			<div className="space-y-4">
				{items?.map((p) => (
					<div key={p.id} className="rounded-xl border bg-card p-4 shadow-sm">
						<div className="mb-2 flex flex-wrap items-start justify-between gap-2">
							<div>
								<p className="text-sm font-semibold">
									{p.topicSlug ? (
										<Link
											href={`/topics/${p.topicSlug}`}
											target="_blank"
											className="hover:text-primary hover:underline"
										>
											{p.topicTitle || p.topicSlug}
										</Link>
									) : (
										p.topicTitle || p.topicId
									)}{" "}
									— التمرين {p.problemIndex}
								</p>
								<p className="mt-0.5 text-xs text-muted-foreground">
									من: {p.authorName || "طالب مجهول"} •{" "}
									{new Date(p.createdAt).toLocaleString("fr-DZ")}
								</p>
							</div>
							<span
								className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
									p.status === "APPROVED"
										? "bg-emerald-500/15 text-emerald-600"
										: p.status === "REJECTED"
											? "bg-red-500/15 text-red-600"
											: "bg-amber-500/15 text-amber-600"
								}`}
							>
								{p.status === "APPROVED"
									? "مقبول"
									: p.status === "REJECTED"
										? "مرفوض"
										: "في الانتظار"}
							</span>
						</div>

						<pre className="mb-3 whitespace-pre-wrap rounded-lg border bg-muted/30 p-3 font-sans text-sm leading-relaxed">
							{p.contentText}
						</pre>

						<div className="flex flex-wrap gap-2">
							{p.status !== "APPROVED" && (
								<button
									type="button"
									onClick={() => void act(p.id, "approve")}
									className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
								>
									✅ موافقة ونشر
								</button>
							)}
							{p.status !== "REJECTED" && (
								<button
									type="button"
									onClick={() => void act(p.id, "reject")}
									className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
								>
									✖️ رفض
								</button>
							)}
							<button
								type="button"
								onClick={() => {
									if (window.confirm("حذف هذا الحل نهائيًا؟")) {
										void act(p.id, "delete")
									}
								}}
								className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10"
							>
								🗑️ حذف
							</button>
						</div>
					</div>
				))}
			</div>
		</main>
	)
}
