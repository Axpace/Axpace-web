import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Terminal } from "lucide-react";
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
    <div className="axl-wrap py-12 md:py-20">
      <div className="mx-auto max-w-[480px] space-y-6">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3 py-1 font-mono text-[11.5px] font-medium text-[var(--cobalt)]">
            <Terminal size={13} />
            <span>axpace login</span>
          </div>
          <h1 className="text-2xl sm:text-[32px] font-bold tracking-[-0.03em] text-[var(--ink)]">
            {t("Pair Local Hub", "로컬 허브 연결 승인")}
          </h1>
          <p className="text-[14.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "Enter the verification code shown by `axpace login` to bind your hub's Ed25519 identity to this account. Your private hub.key never leaves your machine.",
              "`axpace login` 명령이 출력한 인증 코드를 입력해 로컬 허브(hub:<id>)를 계정에 연결합니다. 개인키(hub.key)는 로컬에만 남습니다.",
            )}
          </p>
        </div>

        {!user ? (
          <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 sm:p-7 space-y-4 shadow-[0_1px_2px_rgba(16,19,26,0.03)]">
            <p className="text-sm font-medium text-[var(--ink)] break-keep">
              {t("Sign in first to approve device pairing.", "허브 연결을 승인하려면 먼저 로그인하세요.")}
            </p>
            <Link
              to={loginLink}
              className="inline-flex items-center justify-center rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors"
            >
              {t("Sign in to Continue", "로그인하러 가기")}
            </Link>
          </div>
        ) : result ? (
          <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 sm:p-7 space-y-4 shadow-[0_1px_2px_rgba(16,19,26,0.03)]">
            <div className="flex items-center gap-2 text-[var(--emerald)] font-bold text-sm">
              <CheckCircle2 size={18} />
              <span>{t("Hub Pairing Approved", "허브 연결 승인 완료")}</span>
            </div>
            <div className="rounded-xl border border-[var(--rule)] bg-[var(--paper)] p-3.5 font-mono text-xs space-y-1">
              <div className="font-semibold text-[var(--ink)]">{result.hubName || result.hubId}</div>
              <div className="text-[var(--ink-2)]">{result.hubId}</div>
            </div>
            <p className="text-[13px] text-[var(--ink-2)] leading-relaxed break-keep">
              {t(
                "Return to your terminal — `axpace login` will finish verifying the Ed25519 signature automatically.",
                "터미널로 돌아가면 `axpace login`이 Ed25519 서명 검증을 마무리하고 설정을 저장합니다.",
              )}
            </p>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors"
            >
              {t("Go to Hub Dashboard", "허브 대시보드로 이동")}
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleApprove}
            className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 sm:p-7 space-y-4 shadow-[0_1px_2px_rgba(16,19,26,0.03)]"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="device-user-code"
                className="block text-xs font-semibold text-[var(--ink-2)]"
              >
                {t("Verification Code", "인증 코드")}
              </label>
              <input
                id="device-user-code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ABCD-1234"
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--paper)] px-4 py-3 font-mono text-lg font-semibold tracking-[0.18em] text-[var(--ink)] placeholder:text-[var(--ink-3)] uppercase focus:border-[var(--cobalt)] focus:bg-[var(--surface)]"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-4 py-2.5 text-[13px] font-semibold text-white cursor-pointer disabled:opacity-60 transition-colors"
            >
              {submitting ? t("Approving...", "승인 중...") : t("Approve Pairing", "허브 연결 승인")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
