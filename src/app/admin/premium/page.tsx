import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  activatePremiumByEmail,
  approvePremiumRequest,
  rejectPremiumRequest,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "طلبات Premium" };

export default async function AdminPremiumPage() {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user?.id || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    redirect("/");
  }

  const [pending, premiumCount] = await Promise.all([
    prisma.premiumRequest.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.user.count({ where: { isPremium: true } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">👑 طلبات تفعيل Premium</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {pending.length} طلب بانتظار المراجعة · {premiumCount} حساب Premium مفعّل
      </p>

      <form action={activatePremiumByEmail} className="mt-6 flex flex-wrap gap-2 rounded-3xl border bg-card p-4">
        <input name="email" type="email" required dir="ltr" placeholder="user@example.com" className="min-w-56 flex-1 rounded-full border bg-transparent px-4 py-2 text-left text-sm outline-none focus:border-amber-400" />
        <button className="rounded-full bg-gradient-to-l from-amber-200 via-yellow-400 to-amber-500 px-5 py-2 text-sm font-black text-amber-950">
          تفعيل مجاني بالبريد
        </button>
      </form>

      <div className="mt-6 grid gap-4">
        {pending.length === 0 && (
          <p className="rounded-3xl border bg-card p-6 text-center text-muted-foreground">لا طلبات معلّقة.</p>
        )}
        {pending.map((r) => (
          <article key={r.id} className="rounded-3xl border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold">{r.name || r.user.name}</p>
                <p dir="ltr" className="text-left text-sm text-muted-foreground">{r.email}</p>
                <p className="text-xs text-muted-foreground">
                  {r.createdAt.toLocaleString("ar-DZ")} · {r.receiptName}
                </p>
              </div>
              <div className="flex gap-2">
                <form action={approvePremiumRequest}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="rounded-full bg-gradient-to-l from-amber-200 via-yellow-400 to-amber-500 px-5 py-2 text-sm font-black text-amber-950">تفعيل 👑</button>
                </form>
                <form action={rejectPremiumRequest}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="rounded-full border px-5 py-2 text-sm font-bold text-red-500">رفض</button>
                </form>
              </div>
            </div>
            {r.receiptType.startsWith("image/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`data:${r.receiptType};base64,${r.receiptData}`} alt="وصل الدفع" className="mt-4 max-h-[32rem] w-full rounded-2xl border object-contain" />
            ) : (
              <a href={`data:${r.receiptType};base64,${r.receiptData}`} download={r.receiptName} className="mt-4 inline-block font-bold text-red-500 hover:underline">
                تحميل وصل PDF
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
