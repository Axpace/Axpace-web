import { Link } from "react-router-dom";
import { useLocale } from "../context/LocaleContext";

export function NotFoundPage() {
  const { t } = useLocale();

  return (
    <div className="ax-container py-20 text-center space-y-5">
      <div className="font-mono text-xs font-semibold text-[var(--ink-dim)]">404</div>
      <h1 className="text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
        {t("Page not found", "페이지를 찾을 수 없습니다")}
      </h1>
      <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
        {t(
          "The requested route does not exist on axpace.app. Jump back to the homepage, documentation, or public directory.",
          "요청한 경로가 axpace.app에 존재하지 않습니다. 홈, 문서 또는 공개 디렉터리로 이동하세요.",
        )}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-[var(--ink-inverse)]"
        >
          {t("Go home", "홈으로")}
        </Link>
        <Link
          to="/docs"
          className="rounded-md border border-[var(--line)] bg-[var(--bg-card)] hover:border-[var(--line-hover)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)]"
        >
          {t("Documentation", "문서")}
        </Link>
        <Link
          to="/dashboard"
          className="rounded-md border border-[var(--line)] bg-[var(--bg-card)] hover:border-[var(--line-hover)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)]"
        >
          {t("Dashboard", "대시보드")}
        </Link>
      </div>
    </div>
  );
}
