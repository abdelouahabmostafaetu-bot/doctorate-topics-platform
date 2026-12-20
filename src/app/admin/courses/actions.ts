"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdminRole } from "@/lib/courses-flag";
import { slugifyCourseTitle } from "@/lib/courses";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    throw new Error("غير مصرح");
  }
  return session.user;
}

function cleanStr(val: FormDataEntryValue | null, max = 300): string {
  return String(val ?? "").trim().slice(0, max);
}

function cleanOpt(val: FormDataEntryValue | null, max = 300): string | null {
  const s = cleanStr(val, max);
  return s || null;
}

function revalidateCoursePaths() {
  revalidatePath("/admin/courses");
  revalidatePath("/admin/course-applications");
  revalidatePath("/admin/courses-preview");
  revalidatePath("/courses");
  revalidatePath("/");
}

export async function createPaidCourse(formData: FormData) {
  await requireAdmin();

  const title = cleanStr(formData.get("title"), 160);
  const professorName = cleanStr(formData.get("professorName"), 120);
  const shortDesc = cleanStr(formData.get("shortDesc"), 320);
  const description = cleanStr(formData.get("description"), 4000);
  const whatsapp = cleanStr(formData.get("whatsapp"), 160);

  if (!title || !professorName || !shortDesc || !description || !whatsapp) {
    return;
  }

  const priceRaw = cleanStr(formData.get("priceDzd"), 20).replace(/[^\d]/g, "");
  const priceDzd = priceRaw ? Number.parseInt(priceRaw, 10) : null;

  const syllabusRaw = String(formData.get("syllabus") ?? "");
  const syllabus = syllabusRaw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*▪︎\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 20);

  const mode = cleanStr(formData.get("mode"), 30) || "online_live";
  const accentColor = cleanStr(formData.get("accentColor"), 20) || "emerald";
  const featured = formData.get("featured") === "on";
  const published = formData.get("published") !== "off";

  await prisma.paidCourse.create({
    data: {
      slug: slugifyCourseTitle(title),
      title,
      professorName,
      professorTitle: cleanOpt(formData.get("professorTitle"), 140),
      specialty: cleanOpt(formData.get("specialty"), 80),
      level: cleanOpt(formData.get("level"), 80),
      shortDesc,
      description,
      syllabus,
      priceDzd: Number.isFinite(priceDzd) ? priceDzd : null,
      priceNote: cleanOpt(formData.get("priceNote"), 80),
      mode,
      durationText: cleanOpt(formData.get("durationText"), 80),
      scheduleText: cleanOpt(formData.get("scheduleText"), 120),
      startDateText: cleanOpt(formData.get("startDateText"), 80),
      seatsText: cleanOpt(formData.get("seatsText"), 80),
      whatsapp,
      phone: cleanOpt(formData.get("phone"), 40),
      telegram: cleanOpt(formData.get("telegram"), 120),
      facebook: cleanOpt(formData.get("facebook"), 200),
      email: cleanOpt(formData.get("email"), 120),
      officialUrl: cleanOpt(formData.get("officialUrl"), 250),
      accentColor,
      featured,
      published,
    },
  });

  revalidateCoursePaths();
}

export async function toggleCoursePublished(formData: FormData) {
  await requireAdmin();
  const id = cleanStr(formData.get("id"), 40);
  const next = formData.get("next") === "true";
  if (!id) return;

  await prisma.paidCourse.update({
    where: { id },
    data: { published: next },
  });
  revalidateCoursePaths();
}

export async function toggleCourseFeatured(formData: FormData) {
  await requireAdmin();
  const id = cleanStr(formData.get("id"), 40);
  const next = formData.get("next") === "true";
  if (!id) return;

  await prisma.paidCourse.update({
    where: { id },
    data: { featured: next },
  });
  revalidateCoursePaths();
}

export async function deletePaidCourse(formData: FormData) {
  await requireAdmin();
  const id = cleanStr(formData.get("id"), 40);
  if (!id) return;

  await prisma.paidCourse.delete({ where: { id } });
  revalidateCoursePaths();
}

export async function updateApplicationStatus(formData: FormData) {
  await requireAdmin();
  const id = cleanStr(formData.get("id"), 40);
  const status = cleanStr(formData.get("status"), 20);
  if (!id || !["pending", "approved", "rejected"].includes(status)) return;

  await prisma.courseApplication.update({
    where: { id },
    data: { status },
  });
  revalidateCoursePaths();
}

export async function deleteCourseApplication(formData: FormData) {
  await requireAdmin();
  const id = cleanStr(formData.get("id"), 40);
  if (!id) return;

  await prisma.courseApplication.delete({ where: { id } });
  revalidateCoursePaths();
}

export async function approveAndPublishApplication(formData: FormData) {
  await requireAdmin();
  const id = cleanStr(formData.get("id"), 40);
  if (!id) return;

  const app = await prisma.courseApplication.findUnique({ where: { id } });
  if (!app) return;

  const digitsOnly = (app.priceNote ?? "").replace(/[^\d]/g, "");
  const priceDzd = digitsOnly ? Number.parseInt(digitsOnly, 10) : null;
  const shortDesc =
    app.description.replace(/\s+/g, " ").trim().slice(0, 180) ||
    app.courseTitle;

  await prisma.$transaction([
    prisma.paidCourse.create({
      data: {
        slug: slugifyCourseTitle(app.courseTitle),
        title: app.courseTitle,
        professorName: app.professorName,
        professorTitle: app.professorTitle,
        specialty: app.specialty,
        shortDesc,
        description: app.description,
        priceDzd: Number.isFinite(priceDzd) ? priceDzd : null,
        priceNote: app.priceNote,
        mode: app.mode || "online_live",
        whatsapp: app.whatsapp,
        accentColor: "emerald",
        published: true,
        featured: false,
      },
    }),
    prisma.courseApplication.update({
      where: { id: app.id },
      data: { status: "approved" },
    }),
  ]);

  revalidateCoursePaths();
}

