import { useState } from "react";
import { Check, Copy } from "lucide-react";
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
    <div className="rounded-xl border border-[#242a38] bg-[var(--obsidian)] text-[#eef1f7] overflow-hidden shadow-[0_1px_2px_rgba(16,19,26,0.06)]">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#171b26]">
        <span className="font-mono text-[11.5px] font-medium text-[#9aa3b8]">
          {label ?? "shell"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#d4dae8] hover:text-white active:scale-[0.98] transition-all cursor-pointer"
          aria-label={t("Copy code", "코드 복사")}
        >
          {copied ? (
            <>
              <Check size={12} className="text-[#34d399]" />
              <span className="text-[#34d399]">{t("Copied", "복사됨")}</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>{t("Copy", "복사")}</span>
            </>
          )}
        </button>
      </div>
      <pre
        className={`m-0 overflow-x-auto font-mono leading-relaxed text-[#e8ecf5] ${
          compact ? "px-4 py-3 text-xs" : "px-4 py-3.5 text-[13px]"
        }`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
