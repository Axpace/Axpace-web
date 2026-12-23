import { Link } from "react-router-dom";
import { useLocale } from "../context/LocaleContext";

export function NotFoundPage() {
  const { t } = useLocale();

  return (
    <div className="axl-wrap py-24 text-center space-y-5">
      <div className="inline-flex items-center rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs font-semibold text-[var(--cobalt)]">
        404 · Not Found
      </div>
      <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--ink)]">
        {t("Page not found", "페이지를 찾을 수 없습니다")}
      </h1>
      <p className="text-[15px] text-[var(--ink-2)] max-w-md mx-auto leading-relaxed break-keep">
        {t(
          "The requested route does not exist on axpace.app. Jump back to the homepage, documentation, or public directory.",
          "요청한 경로가 axpace.app에 존재하지 않습니다. 홈, 문서 또는 공개 디렉터리로 이동하세요.",
        )}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors"
        >
          {t("Go home", "홈으로")}
        </Link>
        <Link
          to="/docs"
          className="rounded-xl border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--rule-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--ink)] transition-colors"
        >
          {t("Documentation", "문서")}
        </Link>
        <Link
          to="/dashboard"
          className="rounded-xl border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--rule-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--ink)] transition-colors"
        >
          {t("Dashboard", "대시보드")}
        </Link>
      </div>
    </div>
  );
}
