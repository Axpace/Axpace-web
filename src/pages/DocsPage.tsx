import { Link, useNavigate, useParams } from "react-router-dom";
import { BookOpen, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { CodeBlock } from "../components/CodeBlock";
import { useLocale } from "../context/LocaleContext";
import { DOC_GUIDES } from "../data/docs";

export function DocsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { locale, t } = useLocale();
  const ko = locale === "ko";

  const activeIndex = Math.max(
    0,
    DOC_GUIDES.findIndex((g) => g.slug === (slug ?? DOC_GUIDES[0].slug)),
  );
  const activeGuide = DOC_GUIDES[activeIndex] ?? DOC_GUIDES[0];
  const prevGuide = activeIndex > 0 ? DOC_GUIDES[activeIndex - 1] : null;
  const nextGuide = activeIndex < DOC_GUIDES.length - 1 ? DOC_GUIDES[activeIndex + 1] : null;

  return (
    <div className="axl-wrap py-10 md:py-14">
      {/* Mobile guide selector */}
      <div className="lg:hidden mb-6 space-y-2">
        <label
          htmlFor="mobile-doc-select"
          className="block font-mono text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-2)]"
        >
          {t("Documentation Guide", "문서 목차")}
        </label>
        <select
          id="mobile-doc-select"
          value={activeGuide.slug}
          onChange={(e) => navigate(`/docs/${e.target.value}`)}
          className="w-full rounded-xl border border-[var(--rule)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)]"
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
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 space-y-5">
          <div className="flex items-center gap-2 font-mono text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-2)] px-2">
            <BookOpen size={14} className="text-[var(--cobalt)]" />
            <span>{t("Documentation", "문서 가이드")}</span>
          </div>

          <nav
            className="space-y-1 border-l border-[var(--rule)]"
            aria-label="Documentation sections"
          >
            {DOC_GUIDES.map((guide) => {
              const isCurrent = guide.slug === activeGuide.slug;
              return (
                <Link
                  key={guide.slug}
                  to={`/docs/${guide.slug}`}
                  className={`block -ml-px border-l-2 pl-3.5 pr-2 py-2 text-[13.5px] transition-colors ${
                    isCurrent
                      ? "border-[var(--cobalt)] text-[var(--cobalt)] font-semibold bg-[var(--cobalt-soft)]/50 rounded-r-lg"
                      : "border-transparent text-[var(--ink-2)] hover:text-[var(--ink)] hover:border-[var(--rule-strong)]"
                  }`}
                >
                  {t(guide.titleEn, guide.titleKo)}
                </Link>
              );
            })}
          </nav>

          <div className="rounded-xl border border-[var(--rule)] bg-[var(--surface)] p-4 space-y-2">
            <div className="text-xs font-semibold text-[var(--ink)]">
              {t("Credits Extension URI", "크레딧 확장 URI")}
            </div>
            <Link
              to="/ext/credits/v1"
              className="block font-mono text-[11px] text-[var(--cobalt)] hover:underline truncate"
              title="https://axpace.app/ext/credits/v1"
            >
              axpace.app/ext/credits/v1
            </Link>
          </div>

          <Link
            to="/download"
            className="flex items-center justify-between rounded-xl border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--rule-strong)] px-4 py-3 text-xs font-semibold text-[var(--ink)] transition-colors"
          >
            <span>{t("Download CLI v0.1.0", "CLI v0.1.0 다운로드")}</span>
            <Download size={14} className="text-[var(--cobalt)]" />
          </Link>
        </aside>

        {/* Main Editorial Article */}
        <article className="lg:col-span-7 rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 sm:p-9 space-y-10 shadow-[0_1px_2px_rgba(16,19,26,0.03)]">
          <header className="border-b border-[var(--rule)] pb-6 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--paper)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--ink-2)]">
              <span>docs / {activeGuide.slug}</span>
            </div>
            <h1 className="text-2xl sm:text-[32px] font-bold tracking-[-0.03em] leading-[1.16] text-[var(--ink)]">
              {t(activeGuide.titleEn, activeGuide.titleKo)}
            </h1>
            <p className="text-[15px] text-[var(--ink-2)] leading-relaxed break-keep">
              {t(activeGuide.summaryEn, activeGuide.summaryKo)}
            </p>
          </header>

          <div className="space-y-10">
            {activeGuide.sections.map((section) => {
              const paragraphs = ko ? section.paragraphsKo : section.paragraphsEn;
              const bullets = ko ? section.bulletsKo : section.bulletsEn;

              return (
                <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
                  <h2 className="text-lg sm:text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                    {t(section.headingEn, section.headingKo)}
                  </h2>

                  <div className="space-y-3">
                    {paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-[14.5px] sm:text-[15px] text-[var(--ink-2)] leading-[1.7] max-w-[68ch] break-keep"
                      >
                        {p}
                      </p>
                    ))}
                  </div>

                  {bullets && bullets.length > 0 && (
                    <ul className="space-y-2 rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-4 m-0 list-none">
                      {bullets.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-xs sm:text-[13px] text-[var(--ink)] font-mono leading-relaxed break-keep"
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

          <footer className="pt-6 border-t border-[var(--rule)] flex items-center justify-between gap-4">
            {prevGuide ? (
              <Link
                to={`/docs/${prevGuide.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--rule-strong)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)] transition-colors"
              >
                <ChevronLeft size={14} className="text-[var(--ink-2)]" />
                <span>{t(prevGuide.titleEn, prevGuide.titleKo)}</span>
              </Link>
            ) : (
              <span />
            )}

            {nextGuide ? (
              <Link
                to={`/docs/${nextGuide.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--rule-strong)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)] transition-colors"
              >
                <span>{t(nextGuide.titleEn, nextGuide.titleKo)}</span>
                <ChevronRight size={14} className="text-[var(--ink-2)]" />
              </Link>
            ) : (
              <span />
            )}
          </footer>
        </article>

        {/* Right On-this-page TOC */}
        <aside className="hidden xl:block xl:col-span-2 sticky top-24 space-y-3">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-3)]">
            {t("On this page", "이 페이지 목차")}
          </div>
          <ul className="space-y-2.5 border-l border-[var(--rule)] pl-3.5 m-0 list-none">
            {activeGuide.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block text-[12.5px] text-[var(--ink-2)] hover:text-[var(--cobalt)] leading-snug transition-colors"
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
