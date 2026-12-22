import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, TerminalWindow } from "@phosphor-icons/react";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";
import { approveDeviceCode, type DeviceApproveResult } from "../lib/platformClient";

export function ActivatePage() {
  const { t } = useLocale();
  const [searchParams] = useSearchParams();
  const { platformUrl, sessionToken, user, refreshSession } = usePlatform();

  const [code, setCode] = useState(() => searchParams.get("code") || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DeviceApproveResult | null>(null);

  const handleApprove = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await approveDeviceCode(platformUrl, code.trim(), sessionToken);
      setResult(res);
      await refreshSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Approval failed");
    } finally {
      setSubmitting(false);
    }
  };

  const loginLink = `/login?next=${encodeURIComponent(code ? `/activate?code=${code}` : "/activate")}`;

  return (
    <div className="ax-container py-12 md:py-16 max-w-lg space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--ink-muted)]">
          <TerminalWindow className="h-4 w-4" />
          <span>axpace login</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
          {t("Pair Local Hub", "로컬 허브 연결 승인")}
        </h1>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
          {t(
            "Enter the verification code shown by `axpace login` to bind your hub's Ed25519 identity to this account. Your private hub.key never leaves your machine.",
            "`axpace login` 명령이 출력한 인증 코드를 입력해 로컬 허브(hub:<id>)를 계정에 연결합니다. 개인키(hub.key)는 로컬에만 남습니다.",
          )}
        </p>
      </div>

      {!user ? (
        <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-6 space-y-3">
          <p className="text-sm text-[var(--ink-primary)]">
            {t("Sign in first to approve device pairing.", "허브 연결을 승인하려면 먼저 로그인하세요.")}
          </p>
          <Link
            to={loginLink}
            className="inline-flex items-center rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-[var(--ink-inverse)]"
          >
            {t("Sign in to Continue", "로그인하러 가기")}
          </Link>
        </div>
      ) : result ? (
        <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-6 space-y-4">
          <div className="flex items-center gap-2 text-[var(--ink-primary)] font-semibold text-sm">
            <CheckCircle className="h-5 w-5" weight="bold" />
            <span>{t("Hub Pairing Approved", "허브 연결 승인 완료")}</span>
          </div>
          <div className="rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] p-3 font-mono text-xs space-y-1">
            <div className="text-[var(--ink-primary)]">{result.hubName || result.hubId}</div>
            <div className="text-[var(--ink-dim)]">{result.hubId}</div>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            {t(
              "Return to your terminal—`axpace login` will finish verifying the Ed25519 signature automatically.",
              "터미널로 돌아가면 `axpace login`이 Ed25519 서명 검증을 마무리하고 설정을 저장합니다.",
            )}
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-[var(--ink-inverse)]"
          >
            {t("Go to Hub Dashboard", "허브 대시보드로 이동")}
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleApprove}
          className="rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <label htmlFor="device-user-code" className="block text-xs font-medium text-[var(--ink-muted)]">
              {t("Verification Code", "인증 코드")}
            </label>
            <input
              id="device-user-code"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABCD-1234"
              className="w-full rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] px-3 py-2.5 font-mono text-base tracking-widest text-[var(--ink-primary)] uppercase"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-[var(--ink-inverse)] cursor-pointer disabled:opacity-60"
          >
            {submitting ? t("Approving...", "승인 중...") : t("Approve Pairing", "허브 연결 승인")}
          </button>
        </form>
      )}
    </div>
  );
}
