import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { AxpaceIcon } from "./AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import { useTheme } from "../context/ThemeContext";

export function Layout({ children }: { children?: ReactNode }) {
  const { locale, toggleLocale, t } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const footerRef = useRef<HTMLElement>(null);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setFooterVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setFooterVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? "is-active" : undefined);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="ax-site-header">
        <div className="ax-wide-inset ax-header-inner">
          <Link to="/" className="ax-brand-mark" aria-label="Axpace Home">
            <AxpaceIcon size={22} withBackground />
          </Link>

          <nav className="ax-header-nav" aria-label="Primary">
            <NavLink to="/docs" className={navClass}>
              {t("Docs", "문서")}
            </NavLink>
            <NavLink to="/download" className={navClass}>
              {t("Download", "다운로드")}
            </NavLink>
            <NavLink to="/pricing" className={navClass}>
              {t("Pricing", "가격표")}
            </NavLink>
            <a href="/#features">{t("Features", "기능")}</a>
            <a href="/#remote">{t("Remote", "원격 제어")}</a>
            <a href="/#setup">{t("Quickstart", "설치 가이드")}</a>
            <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>

          <div className="ax-header-controls">
            <Link
              to="/dashboard"
              className="rounded-md bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-medium text-[var(--ink-inverse)] hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              {t("Dashboard", "대시보드")}
            </Link>

            <button
              type="button"
              onClick={toggleLocale}
              className="ax-lang-btn"
              aria-label={t("Switch language to Korean", "영어로 전환")}
            >
              {locale === "ko" ? "KO" : "EN"}
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={theme === "light"}
              aria-label={t("Toggle color theme", "테마 전환")}
              onClick={toggleTheme}
              className="ax-theme-toggle"
            >
              <span className="ax-theme-toggle-knob" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children ?? <Outlet />}</main>

      <footer
        ref={footerRef}
        className={`ax-site-footer ${footerVisible ? "is-visible" : ""}`}
      >
        <div className="ax-wide-inset">
          <div className="ax-footer-wordmark-row">
            <AxpaceIcon
              size={110}
              strokeWidth={10}
              className="ax-footer-wordmark-mark"
            />
            <span className="ax-footer-wordmark-text">Axpace</span>
            <span className="ax-footer-watermark" aria-hidden="true">
              AXPACE
            </span>
          </div>

          <div className="ax-footer-columns">
            <div className="ax-footer-spacer" aria-hidden="true" />

            <div>
              <h3 className="ax-footer-col-heading">{t("Documentation", "문서")}</h3>
              <ul className="ax-footer-links">
                <li>
                  <Link to="/docs">{t("Docs", "문서")}</Link>
                </li>
                <li>
                  <Link to="/docs/self-hosting">{t("Self-hosting", "자체 호스팅")}</Link>
                </li>
                <li>
                  <Link to="/ext/credits/v1">/ext/credits/v1</Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="ax-footer-col-heading">{t("Network", "네트워크")}</h3>
              <ul className="ax-footer-links">
                <li>
                  <Link to="/dashboard/directory">{t("Directory", "디렉터리")}</Link>
                </li>
                <li>
                  <Link to="/dashboard">{t("Dashboard", "대시보드")}</Link>
                </li>
                <li>
                  <Link to="/download">{t("Download", "다운로드")}</Link>
                </li>
                <li>
                  <Link to="/pricing">{t("Pricing", "가격표")}</Link>
                </li>
                <li>
                  <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
                    Apache 2.0
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="ax-footer-col-heading">{t("Connect", "커뮤니티")}</h3>
              <ul className="ax-footer-links">
                <li>
                  <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="https://github.com/Axpace/Axpace/issues" target="_blank" rel="noopener noreferrer">
                    Issues
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <p className="ax-footer-copyright">Copyright © 2026 Axpace. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
