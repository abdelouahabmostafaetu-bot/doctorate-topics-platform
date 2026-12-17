"use client";

import { useState } from "react";
import Link from "next/link";

/**
 * Premium activation request status, shown on the profile page (/account).
 * English status labels by design: REVIEW (pending) / REJECTED / PREMIUM.
 * When rejected, the user can add details and send them to support
 * through the Gmail/mail app with a ready-made template.
 */
export function PremiumStatusCard({
  status,
  requestId,
  email,
  name,
  createdAt,
  reviewedAt,
}: {
  status: "pending" | "approved" | "rejected";
  requestId: string;
  email: string;
  name: string | null;
  createdAt: string;
  reviewedAt: string | null;
}) {
  const [details, setDetails] = useState("");

  const submitted = new Date(createdAt).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const reviewed = reviewedAt
    ? new Date(reviewedAt).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const mailto = (() => {
    const subject = "Premium activation request — rejected, additional details";
    const body = [
      "Hello DocMath DZ support,",
      "",
      "My Premium activation request was rejected. Here are the details:",
      "",
      `Name: ${name ?? ""}`,
      `Account email: ${email}`,
      `Request ID: ${requestId}`,
      `Submitted: ${submitted}`,
      "",
      "Additional details:",
      details.trim() || "(write your details here)",
      "",
      "Thank you.",
    ].join("\n");
    return `mailto:support@docmathdz.dev?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  })();

  return (
    <section
      id="premium-status"
      dir="ltr"
      className="mt-7 scroll-mt-20 rounded-xl border bg-card p-5 text-left"
      aria-label="Premium activation request status"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold">Premium activation request</h2>
        {status === "pending" && (
          <span className="rounded-full border border-amber-400/60 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-black tracking-[0.12em] text-amber-300">
            REVIEW
          </span>
        )}
        {status === "rejected" && (
          <span className="rounded-full border border-red-500/60 bg-red-500/10 px-2.5 py-0.5 text-[10px] font-black tracking-[0.12em] text-red-400">
            REJECTED
          </span>
        )}
        {status === "approved" && (
          <span className="rounded-full bg-gradient-to-l from-amber-200 via-yellow-400 to-amber-500 px-2.5 py-0.5 text-[10px] font-black tracking-[0.12em] text-amber-950">
            👑 PREMIUM
          </span>
        )}
      </div>

      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {status === "pending" &&
          "Your payment receipt is under review. Your account will be activated in less than one hour, and you will receive a confirmation email once it is active."}
        {status === "rejected" &&
          "Your request was rejected because the uploaded receipt could not be verified as a 500 DZD BaridiMob payment to our CCP account. Please upload a clear, correct receipt, or send us the details below and we will check again."}
        {status === "approved" &&
          "Your Premium account is active for life. Every section of DocMath DZ is open to you without limits."}
      </p>

      <dl className="mt-3 grid gap-1 text-xs text-muted-foreground sm:grid-cols-3">
        <div>
          <dt className="font-medium text-foreground">Request ID</dt>
          <dd className="break-all">{requestId}</dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Submitted</dt>
          <dd>{submitted}</dd>
        </div>
        {reviewed && (
          <div>
            <dt className="font-medium text-foreground">Reviewed</dt>
            <dd>{reviewed}</dd>
          </div>
        )}
      </dl>

      {status === "rejected" && (
        <div className="mt-4">
          <label htmlFor="premium-rejection-details" className="text-sm font-medium">
            Add details for support
          </label>
          <textarea
            id="premium-rejection-details"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            rows={4}
            placeholder="Example: payment date and time, sender name, transaction reference…"
            className="mt-2 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={mailto}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              Send details to support@docmathdz.dev
            </a>
            <Link
              href="/upgrade"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium transition hover:bg-muted"
            >
              Upload a correct receipt
            </Link>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            The send button opens your Gmail/mail app with the template ready.
          </p>
        </div>
      )}

      {status === "pending" && (
        <p className="mt-3 text-xs text-muted-foreground">
          Questions? Contact{" "}
          <a href="mailto:support@docmathdz.dev" className="font-medium text-foreground hover:underline">
            support@docmathdz.dev
          </a>
          .
        </p>
      )}
    </section>
  );
}
