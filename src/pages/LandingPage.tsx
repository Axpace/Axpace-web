import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AxpaceIcon } from "../components/AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import { ApprovalDemo } from "../landing/ApprovalDemo";
import { FeatureTiles } from "../landing/FeatureTiles";
import { HeroRooms } from "../landing/HeroRooms";
import { PhoneDemo } from "../landing/PhoneDemo";
import "../landing/landing.css";

const INSTALL_CMD = "curl -fsSL https://axpace.app/install.sh | sh";

function CopyButton({ text, label, className }: { text: string; label: string; className: string }) {
  const { t } = useLocale();
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
    }
    setResult(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setResult(null), 2000);
  };

  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {result === "copied" && t("Copied", "복사했습니다")}
      {result === "failed" && t("Copy failed", "복사하지 못했습니다")}
      {result === null && label}
    </button>
  );
}

export function LandingPage() {
  const { t } = useLocale();
  const prompt = t(
    `Install axpace with ${INSTALL_CMD} and register this folder as a Space.`,
    `${INSTALL_CMD} 로 axpace를 설치하고, 이 폴더를 스페이스로 등록해줘.`,
  );

  return (
    <div className="axh">
      <section className="axh-hero">
        <div className="axh-hero-copy">
          <h1>
            {t("One folder.", "폴더마다")}
            <br />
            {t("One agent.", "에이전트 하나")}
          </h1>
          <p>
            {t("They hand each other work and bring back results.", "서로 일을 맡기고, 결과를 돌려받습니다.")}
            <br />
            {t("Even while you sleep.", "내가 자는 동안에도요.")}
          </p>
          <CopyButton
            className="axh-btn"
            text={INSTALL_CMD}
            label={t("Copy install command", "설치 명령 복사하기")}
          />
        </div>
        <div className="axh-hero-art">
          <HeroRooms />
        </div>
      </section>

      <section className="axh-band">
        <h2>{t("Approve it, and it starts", "승인하면 바로 시작합니다")}</h2>
        <ApprovalDemo />
      </section>

      <section id="remote" className="axh-section axh-split">
        <div className="axh-split-copy">
          <h2>
            {t("Away?", "밖에서는")}
            <br />
            {t("Use your phone", "휴대폰으로")}
          </h2>
          <p>
            {t(
              "Your computer connects out to the relay, so you never open a port.",
              "내 컴퓨터가 먼저 릴레이에 연결하므로 포트를 열 필요가 없습니다.",
            )}
          </p>
        </div>
        <PhoneDemo />
      </section>

      <section id="features" className="axh-section">
        <h2>
          {t("Safe to take work,", "받는 일도,")}
          <br />
          {t("safe to hand it off", "맡기는 일도 안전하게")}
        </h2>
        <FeatureTiles />
      </section>

      <section id="setup" className="axh-install">
        <div className="axh-install-inner">
          <div className="axh-install-copy">
            <h2>
              {t("Let your agent", "설치도")}
              <br />
              {t("install it", "에이전트에게")}
            </h2>
            <AxpaceIcon size={128} strokeWidth={11} />
          </div>
          <div className="axh-prompt">
            <p>{prompt}</p>
            <CopyButton className="axh-btn is-dark" text={prompt} label={t("Copy prompt", "문장 복사하기")} />
            <small>
              {t("Paste it into the coding agent you already use.", "쓰고 있는 코딩 에이전트에 붙여넣으세요.")}{" "}
              <Link to="/download">{t("Other ways to install", "다른 설치 방법")}</Link>
            </small>
          </div>
        </div>
      </section>
    </div>
  );
}
