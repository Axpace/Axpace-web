import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { useLocale } from "../context/LocaleContext";

interface CodeBlockProps {
  code: string;
  label?: string;
  compact?: boolean;
}

export function CodeBlock({ code, label, compact = false }: CodeBlockProps) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard write errors in unsupported contexts
    }
  };

  return (
    <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-terminal)] text-[var(--ink-primary)] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--line-tab)] bg-[var(--bg-card)]">
        <span className="font-mono text-[11px] text-[var(--ink-dim)]">{label ?? "shell"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] active:scale-[0.98] transition-all cursor-pointer"
          aria-label={t("Copy code", "코드 복사")}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--ink-primary)]" weight="bold" />
              <span className="text-[var(--ink-primary)]">{t("Copied", "복사됨")}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{t("Copy", "복사")}</span>
            </>
          )}
        </button>
      </div>
      <pre
        className={`overflow-x-auto font-mono leading-relaxed text-[var(--ink-primary)] ${
          compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3.5 text-[13px]"
        }`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
