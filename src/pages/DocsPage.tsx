import { Link, useNavigate, useParams } from "react-router-dom";
import { BookOpen, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { CodeBlock } from "../components/CodeBlock";
import { useLocale } from "../context/LocaleContext";
import { DOC_GUIDES } from "../data/docs";

export function DocsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { t } = useLocale();

  const activeIndex = Math.max(
    0,
    DOC_GUIDES.findIndex((g) => g.slug === (slug ?? DOC_GUIDES[0].slug)),
  );
  const activeGuide = DOC_GUIDES[activeIndex] ?? DOC_GUIDES[0];
  const prevGuide = activeIndex > 0 ? DOC_GUIDES[activeIndex - 1] : null;
  const nextGuide = activeIndex < DOC_GUIDES.length - 1 ? DOC_GUIDES[activeIndex + 1] : null;

  return (
    <div className="ax-container py-10 md:py-14">
      {/* Mobile guide selector */}
      <div className="lg:hidden mb-6 space-y-2">
        <label htmlFor="mobile-doc-select" className="block text-xs font-medium text-[var(--ink-muted)]">
          {t("Documentation Guide", "문서 목차")}
        </label>
        <select
          id="mobile-doc-select"
          value={activeGuide.slug}
          onChange={(e) => navigate(`/docs/${e.target.value}`)}
          className="w-full rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] px-3 py-2 text-sm text-[var(--ink-primary)]"
        >
          {DOC_GUIDES.map((guide) => (
            <option key={guide.slug} value={guide.slug}>
              {t(guide.titleEn, guide.titleKo)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-12 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--ink-dim)] px-2">
            <BookOpen className="h-4 w-4 text-[var(--ink-primary)]" weight="bold" />
            <span>{t("Documentation", "문서 가이드")}</span>
          </div>
          <nav className="space-y-1 border-l border-[var(--line)]" aria-label="Documentation sections">
            {DOC_GUIDES.map((guide) => {
              const isCurrent = guide.slug === activeGuide.slug;
              return (
                <Link
                  key={guide.slug}
                  to={`/docs/${guide.slug}`}
                  className={`block -ml-px border-l-2 pl-3.5 pr-2 py-2 text-sm transition-colors ${
                    isCurrent
                      ? "border-[var(--ink-primary)] text-[var(--ink-primary)] font-semibold"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--line-hover)]"
                  }`}
                >
                  {t(guide.titleEn, guide.titleKo)}
                </Link>
              );
            })}
          </nav>

          <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {t("Credits Extension URI", "크레딧 확장 URI")}
            </div>
            <Link
              to="/ext/credits/v1"
              className="block font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:underline break-all"
            >
              https://axpace.app/ext/credits/v1
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <article className="lg:col-span-7 rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-10">
          <header className="border-b border-[var(--line)] pb-6 space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
              {t(activeGuide.titleEn, activeGuide.titleKo)}
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
              {t(activeGuide.summaryEn, activeGuide.summaryKo)}
            </p>
          </header>

          <div className="space-y-10">
            {activeGuide.sections.map((section) => {
              const paragraphs =
                t("__en__", "__ko__") === "__ko__"
                  ? section.paragraphsKo
                  : section.paragraphsEn;
              const bullets =
                t("__en__", "__ko__") === "__ko__" ? section.bulletsKo : section.bulletsEn;

              return (
                <section key={section.id} id={section.id} className="scroll-mt-16 space-y-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)]">
                    {t(section.headingEn, section.headingKo)}
                  </h2>

                  <div className="space-y-3">
                    {paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-[15px] text-[var(--ink-muted)] leading-relaxed max-w-[70ch]"
                      >
                        {p}
                      </p>
                    ))}
                  </div>

                  {bullets && bullets.length > 0 && (
                    <ul className="space-y-2 rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] p-4">
                      {bullets.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-xs sm:text-sm text-[var(--ink-primary)] font-mono leading-relaxed"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.code && <CodeBlock code={section.code.code} label={section.code.label} />}
                </section>
              );
            })}
          </div>

          <footer className="pt-6 border-t border-[var(--line)] flex items-center justify-between gap-4">
            {prevGuide ? (
              <Link
                to={`/docs/${prevGuide.slug}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] hover:border-[var(--line-hover)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
              >
                <CaretLeft className="h-3.5 w-3.5" weight="bold" />
                <span>{t(prevGuide.titleEn, prevGuide.titleKo)}</span>
              </Link>
            ) : (
              <span />
            )}

            {nextGuide ? (
              <Link
                to={`/docs/${nextGuide.slug}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] hover:border-[var(--line-hover)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
              >
                <span>{t(nextGuide.titleEn, nextGuide.titleKo)}</span>
                <CaretRight className="h-3.5 w-3.5" weight="bold" />
              </Link>
            ) : (
              <span />
            )}
          </footer>
        </article>

        {/* Right On-this-page TOC */}
        <aside className="hidden xl:block xl:col-span-2 sticky top-12 space-y-3">
          <div className="text-xs font-mono text-[var(--ink-dim)]">
            {t("On this page", "이 페이지 목차")}
          </div>
          <ul className="space-y-2 border-l border-[var(--line)] pl-3">
            {activeGuide.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] leading-snug"
                >
                  {t(section.headingEn, section.headingKo)}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
