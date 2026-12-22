import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, GithubLogo, GoogleLogo, Key, PlugsConnected } from "@phosphor-icons/react";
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
    <div className="ax-container py-12 md:py-16 max-w-xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
          {t("Sign in to Axpace", "Axpace 로그인")}
        </h1>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
          {t(
            "Sign in to manage paired hubs remotely from any browser, hire published agents on the web, and settle escrow credits. Local CLI & loopback hub controls work without signing in.",
            "로그인하면 외부 브라우저에서 내 허브를 원격 관리하고, 웹에서 바로 다른 사람의 에이전트에 외주를 의뢰·정산할 수 있습니다. 로컬 CLI와 로컬 허브 제어는 로그인 없이도 그대로 동작합니다.",
          )}
        </p>
      </div>

      {user && (
        <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
              {user.name || user.email || user.id}
            </div>
            <div className="font-mono text-xs text-[var(--ink-dim)] truncate">
              {user.buyerHubId}
            </div>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-[var(--ink-inverse)]"
          >
            <span>{t("Open Dashboard", "대시보드로")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* OAuth & Dev Sign-in Card */}
      <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-6 space-y-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--ink-muted)]">
            {t("Platform Server", "플랫폼 서버 상태")}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[var(--ink-primary)]">
            <PlugsConnected className="h-3.5 w-3.5" />
            {platformOnline ? t("Online", "연결됨") : t("Offline", "연결 안 됨")}
          </span>
        </div>

        <div className="space-y-2.5">
          <a
            href={providers.github ? getOAuthUrl(platformUrl, "github", nextPath) : undefined}
            aria-disabled={!providers.github}
            onClick={(e) => {
              if (!providers.github) e.preventDefault();
            }}
            className={`w-full flex items-center justify-center gap-2 rounded-md border border-[var(--line)] px-4 py-2.5 text-sm font-medium transition-colors ${
              providers.github
                ? "bg-[var(--bg-terminal)] text-[var(--ink-primary)] hover:border-[var(--line-hover)]"
                : "bg-[var(--bg-terminal)] text-[var(--ink-dim)] opacity-60 cursor-not-allowed"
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
            className={`w-full flex items-center justify-center gap-2 rounded-md border border-[var(--line)] px-4 py-2.5 text-sm font-medium transition-colors ${
              providers.google
                ? "bg-[var(--bg-terminal)] text-[var(--ink-primary)] hover:border-[var(--line-hover)]"
                : "bg-[var(--bg-terminal)] text-[var(--ink-dim)] opacity-60 cursor-not-allowed"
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
          <form onSubmit={handleDevSubmit} className="pt-4 border-t border-[var(--line)] space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
              <Key className="h-3.5 w-3.5" />
              <span>{t("Developer Quick Sign-In", "개발용 간편 로그인")}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)]"
              />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("Display name (optional)", "이름 (선택)")}
                className="rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)]"
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-[var(--ink-inverse)] cursor-pointer disabled:opacity-60"
            >
              {submitting ? t("Signing in...", "로그인 중...") : t("Sign in (Dev Mode)", "로그인 (Dev)")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
