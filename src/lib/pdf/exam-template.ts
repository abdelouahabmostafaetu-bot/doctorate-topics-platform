// قالب PDF احترافي بأسلوب مسابقات الدكتوراه الرسمية (بالفرنسية، بدون حلول)
// الترويسة الرسمية في exam-header.ts — قالب واحد يصلح لأي جامعة جزائرية
// الغلاف الأمامي والخلفي: صور من public/images (pdf-cover.jpg / pdf-back.jpg)
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { renderMathHtml, escapeHtml } from "./render-content";
import {
	buildOfficialHeader,
	DEFAULT_FIELD_FR,
	OFFICIAL_HEADER_CSS,
} from "./exam-header";

export type PdfTopic = {
	title: string;
	year: number;
	examType: string;
	examNumber: number | null;
	coefficient: number | null;
	durationMinutes: number | null;
	// nameAr / logoUrl / slug اختيارية: تُستعمل في الترويسة الرسمية إن وُجدت
	university: {
		name: string;
		nameAr?: string | null;
		slug?: string | null;
		logoUrl?: string | null;
	};
	specialty: { name: string; nameAr?: string | null };
	problems: Array<{
		problemNumber: number;
		title: string;
		statement: string;
		remark?: string | null;
		// النقاط غير موجودة في المخطط حاليًا — تُعرض فقط إذا توفّرت فعلًا
		points?: number | null;
	}>;
};

// Read locally so Chromium does not fetch cover images from the deployed site.
async function loadCoverImages(): Promise<[string, string]> {
	const [cover, back] = await Promise.all([
		readFile(join(process.cwd(), "public/images/pdf-cover.jpg")),
		readFile(join(process.cwd(), "public/images/pdf-back.jpg")),
	]);
	return [
		`data:image/jpeg;base64,${cover.toString("base64")}`,
		`data:image/jpeg;base64,${back.toString("base64")}`,
	];
}

// اختصار الأسماء الطويلة (تجنّب الكلمات غير المفيدة)
export function shortName(name: string, max = 46): string {
	let s = name
		.replace(/École Nationale Supérieure/gi, "ENS")
		.replace(/École Normale Supérieure/gi, "ENS")
		.replace(/Sciences et de la Technologie/gi, "S & T")
		.replace(/Université des /gi, "Univ. ")
		.replace(/Université de /gi, "Univ. ")
		.replace(/Université d['’]/gi, "Univ. ")
		.replace(/Université /gi, "Univ. ")
		.replace(/\s+/g, " ")
		.trim();
	if (s.length > max) s = s.slice(0, max - 1).trimEnd() + "…";
	return s;
}

function clamp(s: string, max: number): string {
	const t = (s ?? "").trim();
	return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

function durationLabel(min: number | null): string {
	if (!min) return "2h";
	const h = Math.floor(min / 60);
	const m = min % 60;
	return m ? h + "h" + String(m).padStart(2, "0") + "mn" : h + "h";
}

function examTypeLabel(t: string): string {
	return t === "general" ? "Épreuve commune" : "Épreuve de spécialité";
}

function topicSection(
	t: PdfTopic,
	idx: number,
	total: number,
	numbered: boolean,
): string {
	// ملاحظة: لا نعرض remark (N.B.) في ملف PDF — المطلوب التمارين فقط
	const exercises = t.problems
		.map((p) => {
			// «(6 points)» تظهر فقط عند توفّر القيمة — لا نخترع نقاطًا غير موجودة
			const points =
				typeof p.points === "number" && p.points > 0
					? '<span class="ex-pts">(' + p.points + " points)</span>"
					: "";
			return (
				'<div class="exercise">' +
				'<div class="ex-box"><span class="ex-name">Exercice ' +
				p.problemNumber +
				" :</span>" +
				points +
				"</div>" +
				'<div class="ex-body">' +
				renderMathHtml(p.statement) +
				"</div>" +
				"</div>"
			);
		})
		.join("\n");

	// سطر ثانوي: رقم الموضوع والمعامل والمدة — يُبنى مما هو متوفّر فقط
	const metaParts: string[] = [];
	if (t.examNumber != null) {
		metaParts.push("Sujet n° " + String(t.examNumber).padStart(2, "0"));
	}
	if (t.coefficient != null) {
		metaParts.push("Coefficient : " + t.coefficient);
	}
	metaParts.push("Durée : " + durationLabel(t.durationMinutes));

	const header = buildOfficialHeader({
		university: t.university,
		specialty: t.specialty.name,
		specialtyAr: t.specialty.nameAr ?? null,
		year: t.year,
		epreuve: examTypeLabel(t.examType),
		meta: metaParts.join("  •  "),
	});

	return (
		'<section class="topic">' +
		header +
		(numbered
			? '<div class="doc-num">Sujet ' + idx + " / " + total + "</div>"
			: "") +
		exercises +
		'<div class="topic-end"><div class="te-rule"></div>' +
		'<div class="te-text">Concours national d\u2019accès au Doctorat — ' +
		escapeHtml(DEFAULT_FIELD_FR) +
		"</div></div>" +
		"</section>"
	);
}

// صفحة صورة بكامل المساحة (الغلاف الأمامي)
function frontCover(image: string): string {
	return (
		'<section class="imgpage">' +
		'<img class="page-img" src="' +
		image +
		'" alt="Doc Math DZ — Recueil de Sujets" />' +
		"</section>"
	);
}

// الصفحة الأخيرة (رسالة المنصة)
function backCover(image: string): string {
	return (
		'<section class="imgpage back">' +
		'<img class="page-img" src="' +
		image +
		'" alt="Doc Math DZ — docmathdz.dev" />' +
		"</section>"
	);
}

// فهرس بأسلوب كتاب: سطر واحد لكل موضوع مع رقم الصفحة
function thanksAndToc(topics: PdfTopic[]): string {
	const ordered = topics
		.map((t, i) => ({ t, idx: i + 1 }))
		.sort((a, b) =>
			b.t.year - a.t.year ||
			a.t.university.name.localeCompare(b.t.university.name) ||
			a.t.specialty.name.localeCompare(b.t.specialty.name),
		);

	let toc = "";
	for (const { t, idx } of ordered) {
		// الغلاف (1) + الشكر (2) + الفهرس (3): أول موضوع يبدأ من الصفحة 4
		const page = idx + 3;
		toc +=
			'<div class="toc-item"><span class="toc-title">Concours Doctorat ' +
			t.year +
			" — " +
			escapeHtml(clamp(t.university.name, 52)) +
			"</span><span class=\"toc-specialty\">" +
			escapeHtml(clamp(t.specialty.name, 38)) +
			'</span><span class="toc-dots"></span><span class="toc-page">' +
			page +
			"</span></div>";
	}


	return (
		'<section class="thanks" dir="rtl">' +
		'<div class="th-frame">' +
		'<div class="th-basmala">بِسْمِ اللهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' +
		'<div class="th-orn"></div>' +
		'<div class="th-title">شكر وتقدير</div>' +
		'<div class="th-orn"></div>' +
		'<div class="th-body">' +
		'<p>الحمد لله الذي بنعمته تتمّ الصالحات، والصلاة والسلام على خير البريّات</p>' +
		'<p>نتقدّم بجزيل الشكر وعظيم الامتنان إلى كل من ساهم في إعداد هذا العمل</p>' +
		'<p>إلى أساتذتنا الأفاضل الذين أناروا لنا دروب العلم والمعرفة</p>' +
		'<p>وإلى كل طلبة الدكتوراه في الرياضيات عبر ربوع الجزائر الحبيبة</p>' +
		'<p>نضع بين أيديكم هذه المجموعة من المواضيع عونًا لكم في مشواركم العلمي</p>' +
		'<p>سائلين المولى عز وجل أن يكلّل مسيرتكم بالتوفيق والسداد والنجاح</p>' +
		'</div>' +
		'<div class="th-quote">﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾</div>' +
		'</div>' +
		"</section>" +
		'<section class="toc">' +
		'<div class="toc-orn"></div>' +
		"<h2>Table des matières</h2>" +
		'<div class="toc-orn"></div>' +
		'<div class="toc-note">' +
		topics.length +
		" sujets • version sans corrigés</div>" +
		toc +
		"</section>"
	);
}

const CSS =
	OFFICIAL_HEADER_CSS +
	`
* { box-sizing: border-box; }
/* أسلوب رسمي: A4 بهوامش 14.5/15/17/17mm (مضبوطة في generate.ts) وخط Times بحجم 12pt */
body { font-family: "STIX Two Text", "Times New Roman", Times, "KaTeX_Main", "Noto Naskh Arabic", Georgia, serif; font-size: 12pt; line-height: 1.5; color: #000; margin: 0; }
section.topic, section.imgpage, section.thanks, section.toc { page-break-after: always; }
section.topic:last-of-type { page-break-after: auto; }
section.imgpage.back { page-break-before: always; page-break-after: auto; }
.page-img { display: block; width: 100%; height: 262mm; object-fit: contain; }
.doc-num { text-align: right; font-size: 9pt; color: #555; margin-bottom: 5px; }
.exercise { margin-bottom: 7mm; }
.ex-box { display: flex; align-items: baseline; justify-content: space-between; border: 0.6px solid #000; padding: 1.3mm 2mm; margin-bottom: 2.2mm; page-break-inside: avoid; break-inside: avoid; page-break-after: avoid; break-after: avoid; }
.ex-name { font-weight: 700; font-size: 12pt; color: #000; }
.ex-pts { font-weight: 700; font-size: 11pt; color: #000; white-space: nowrap; padding-left: 4mm; }
.ex-body { width: 100%; }
.ex-body p { margin: 6px 0; text-align: justify; text-indent: 0; }
.ex-body ol, .ex-body ul { margin: 7px 0 7px 22px; padding: 0; }
.ex-body li { margin: 6px 0; text-align: justify; }
.math-block { margin: 10px 0; text-align: center; }
.katex-display { margin: 10px 0; }
.katex { font-size: 1.04em; }
.ex-remark { font-size: 10.5pt; font-style: italic; margin-top: 8px; }
.end-line { text-align: center; font-style: italic; margin-top: 26px; color: #555; font-size: 11pt; }
.ex-body table { border-collapse: collapse; margin: 9px auto; }
.ex-body table td, .ex-body table th { border: 1px solid #555; padding: 4px 10px; font-size: 11pt; }
.topic-end { margin-top: 10mm; text-align: center; page-break-inside: avoid; break-inside: avoid; }
.te-rule { width: 70%; height: 0; border-top: 0.5px solid #000; margin: 0 auto 1.4mm; }
.te-text { font-size: 9pt; color: #333; }
.thanks { min-height: 252mm; display: flex; align-items: center; justify-content: center; text-align: center; }
.th-frame { border: 1.5px solid #d4af37; outline: 4px double #163a70; outline-offset: 5px; padding: 16mm 12mm; max-width: 145mm; }
.th-basmala { font-family: "Amiri", "Noto Naskh Arabic", serif; font-size: 17pt; font-weight: 700; color: #163a70; margin-bottom: 8mm; }
.th-title { font-family: "Amiri", "Noto Naskh Arabic", serif; font-size: 28pt; font-weight: 700; color: #163a70; margin: 5mm 0; letter-spacing: .01em; }
.th-orn { width: 62mm; height: 2px; margin: 0 auto; background: linear-gradient(90deg, transparent, #d4af37 30%, #d4af37 70%, transparent); }
.th-body { font-family: "Amiri", "Noto Naskh Arabic", serif; font-size: 14.5pt; line-height: 2.25; color: #1c1c1c; margin-top: 8mm; }
.th-body p { margin: 0 0 2.5mm; }
.th-quote { font-family: "Amiri", "Noto Naskh Arabic", serif; font-size: 17pt; font-weight: 700; color: #a3781a; margin-top: 9mm; }
.toc-orn { width: 92mm; height: 2px; margin: 0 auto; background: linear-gradient(90deg, transparent, #d4af37 22%, #d4af37 78%, transparent); }
.toc h2 { text-align: center; font-size: 20pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: #163a70; margin: 4mm 0; }
.toc-note { text-align: center; font-size: 9pt; font-style: italic; color: #666; margin: 2mm 0 6mm; }
.toc-item { display: flex; align-items: baseline; gap: 5px; margin: 2.2mm 0; font-size: 10.5pt; color: #222; }
.toc-title { font-weight: 700; color: #163a70; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 96mm; }
.toc-specialty { flex: 0 1 auto; color: #745b1d; font-size: 9.5pt; font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 36mm; }
.toc-dots { flex: 1; border-bottom: 1px dotted #b08d2f; min-width: 8px; }
.toc-page { min-width: 8mm; text-align: right; font-weight: 700; font-size: 10pt; color: #a3781a; }
`;

/**
 * يبني مستند HTML كاملاً جاهزًا للتحويل إلى PDF.
 * - موضوع واحد: الترويسة الرسمية + التمارين (بدون حلول).
 * - عدة مواضيع: غلاف مصوّر + صفحة شكر + فهرس أنيق، وكل موضوع يبدأ في صفحة جديدة،
 *   ثم صفحة ختامية مصوّرة في النهاية.
 */
export async function buildExamHtml(
	topics: PdfTopic[],
	opts: { toc?: boolean } = {},
): Promise<string> {
	const numbered = topics.length > 1;
	const body = topics
		.map((t, i) => topicSection(t, i + 1, topics.length, numbered))
		.join("\n");
	const covers = opts.toc && numbered ? await loadCoverImages() : null;
	const front = covers ? frontCover(covers[0]) + thanksAndToc(topics) : "";
	const back = covers ? backCover(covers[1]) : "";
	return (
		'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">' +
		'<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css">' +
		'<link rel="preconnect" href="https://fonts.googleapis.com">' +
		'<link href="https://fonts.googleapis.com/css2?family=STIX+Two+Text:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Noto+Naskh+Arabic:wght@400;700&family=Amiri:wght@400;700&display=swap" rel="stylesheet">' +
		"<style>" +
		CSS +
		"</style></head><body>" +
		front +
		body +
		back +
		"</body></html>"
	);
}
