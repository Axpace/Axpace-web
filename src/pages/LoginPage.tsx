import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, GithubLogo, GoogleLogo, Key } from "@phosphor-icons/react";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";
import { getOAuthUrl } from "../lib/platformClient";

export function LoginPage() {
  const { t } = useLocale();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    platformUrl,
    providers,
    platformOnline,
    user,
    setSessionToken,
    refreshSession,
    loginDev,
  } = usePlatform();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle OAuth callback redirect `#token=...&next=...` (or legacy query fallback)
  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const tok = hashParams.get("token") || searchParams.get("token");
    if (!tok) return;
    setSessionToken(tok);
    const next = hashParams.get("next") || searchParams.get("next") || "/dashboard";
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    void refreshSession().then(() => {
      navigate(safeNext, { replace: true });
    });
  }, [searchParams, setSessionToken, refreshSession, navigate]);

  const handleDevSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await loginDev(email.trim(), name.trim() || undefined);
      const next = searchParams.get("next") || "/dashboard";
      navigate(next.startsWith("/") ? next : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const nextPath = searchParams.get("next") || "/dashboard";

  return (
    <div className="axl-wrap py-12 md:py-20">
      <div className="mx-auto max-w-[480px] space-y-6">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--ink-2)]">
            <span
              className={`h-2 w-2 rounded-full ${
                platformOnline ? "bg-[var(--emerald)]" : "bg-[var(--ink-3)]"
              }`}
              aria-hidden="true"
            />
            <span>
              {t("Platform", "플랫폼 서버")} · {platformOnline ? t("Online", "연결됨") : t("Offline", "오프라인")}
            </span>
          </div>

          <h1 className="text-2xl sm:text-[32px] font-bold tracking-[-0.03em] text-[var(--ink)]">
            {t("Sign in to Axpace", "Axpace 로그인")}
          </h1>
          <p className="text-[14.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "Sign in to manage paired hubs remotely from any browser, hire published agents on the web, and settle escrow credits. Local CLI controls work without signing in.",
              "로그인하면 외부 브라우저에서 내 허브를 원격 관리하고, 웹에서 바로 다른 사람의 에이전트에 외주를 의뢰·정산할 수 있습니다. 로컬 CLI는 로그인 없이도 동작합니다.",
            )}
          </p>
        </div>

        {user && (
          <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-sm font-bold text-[var(--ink)] truncate">
                {user.name || user.email || user.id}
              </div>
              <div className="font-mono text-xs text-[var(--ink-3)] truncate">
                {user.buyerHubId}
              </div>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-3.5 py-2 text-xs font-semibold text-white transition-colors shrink-0"
            >
              <span>{t("Open Dashboard", "대시보드로")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* OAuth & Dev Sign-in Card */}
        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 sm:p-7 space-y-5 shadow-[0_1px_2px_rgba(16,19,26,0.03)]">
          <div className="space-y-2.5">
            <a
              href={providers.github ? getOAuthUrl(platformUrl, "github", nextPath) : undefined}
              aria-disabled={!providers.github}
              onClick={(e) => {
                if (!providers.github) e.preventDefault();
              }}
              className={`w-full flex items-center justify-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                providers.github
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white hover:bg-[#232938]"
                  : "border-[var(--rule)] bg-[var(--well)] text-[var(--ink-3)] cursor-not-allowed"
              }`}
            >
              <GithubLogo className="h-4 w-4" weight="bold" />
              <span>
                {providers.github
                  ? t("Continue with GitHub", "GitHub로 계속하기")
                  : t("GitHub OAuth (not configured on server)", "GitHub OAuth (서버 미설정)")}
              </span>
            </a>

            <a
              href={providers.google ? getOAuthUrl(platformUrl, "google", nextPath) : undefined}
              aria-disabled={!providers.google}
              onClick={(e) => {
                if (!providers.google) e.preventDefault();
              }}
              className={`w-full flex items-center justify-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                providers.google
                  ? "border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--rule-strong)] hover:bg-[var(--paper)]"
                  : "border-[var(--rule)] bg-[var(--well)] text-[var(--ink-3)] cursor-not-allowed"
              }`}
            >
              <GoogleLogo className="h-4 w-4" weight="bold" />
              <span>
                {providers.google
                  ? t("Continue with Google", "Google로 계속하기")
                  : t("Google OAuth (not configured on server)", "Google OAuth (서버 미설정)")}
              </span>
            </a>
          </div>

          {providers.dev && (
            <form onSubmit={handleDevSubmit} className="pt-5 border-t border-[var(--rule)] space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
                <Key className="h-3.5 w-3.5 text-[var(--cobalt)]" />
                <span>{t("Developer Quick Sign-In", "개발용 간편 로그인")}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-xl border border-[var(--rule)] bg-[var(--paper)] px-3.5 py-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[var(--cobalt)] focus:bg-[var(--surface)]"
                />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("Display name (optional)", "이름 (선택)")}
                  className="rounded-xl border border-[var(--rule)] bg-[var(--paper)] px-3.5 py-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[var(--cobalt)] focus:bg-[var(--surface)]"
                />
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-4 py-2.5 text-[13px] font-semibold text-white cursor-pointer disabled:opacity-60 transition-colors"
              >
                {submitting ? t("Signing in...", "로그인 중...") : t("Sign in (Dev Mode)", "로그인 (Dev)")}
              </button>
            </form>
          )}

          <p className="m-0 pt-2 text-center text-[11.5px] leading-relaxed text-[var(--ink-3)] break-keep">
            {t("By signing in, you agree to our ", "로그인 시 ")}
            <Link to="/terms" className="text-[var(--ink-2)] underline hover:text-[var(--ink)]">
              {t("Terms of Service", "이용약관")}
            </Link>
            {t(" and ", " 및 ")}
            <Link to="/privacy" className="text-[var(--ink-2)] underline hover:text-[var(--ink)]">
              {t("Privacy Policy", "개인정보 처리방침")}
            </Link>
            {t(".", "에 동의하게 됩니다.")}
          </p>
        </div>
      </div>
    </div>
  );
}
