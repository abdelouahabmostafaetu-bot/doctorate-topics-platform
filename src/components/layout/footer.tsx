import Link from "next/link";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";

export async function Footer() {
  const t = getDictionary(await getLocale());
  return (
    <footer className="mt-12 border-t">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-6 text-center text-sm text-muted-foreground">
        <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link href="/" className="transition hover:text-primary">
            {t.home}
          </Link>
          <Link href="/search" className="transition hover:text-primary">
            {t.footerTopics}
          </Link>
          <Link href="/world" className="transition hover:text-primary">
            {t.footerWorld}
          </Link>
          <Link href="/latex-guide" className="transition hover:text-primary">
            {t.footerLatex}
          </Link>
          <Link href="/about" className="transition hover:text-primary">
            {t.footerAbout}
          </Link>
          <Link href="/privacy-policy" className="transition hover:text-primary">
            {t.footerPrivacy}
          </Link>
          <Link
            href="/coffee"
            className="text-amber-600 transition hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300"
          >
            {t.footerCoffee}
          </Link>
        </nav>
        <p>{t.footerTagline}</p>
        <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span>
            {t.footerSupport}{" "}
            <a
              href="mailto:support@docmathdz.dev"
              className="transition hover:text-primary"
              dir="ltr"
            >
              support@docmathdz.dev
            </a>
          </span>
          <span>
            {t.footerContact}{" "}
            <a
              href="mailto:contact@docmathdz.dev"
              className="transition hover:text-primary"
              dir="ltr"
            >
              contact@docmathdz.dev
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
