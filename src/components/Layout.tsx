import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { AxpaceIcon } from "./AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import "../pages/LandingPage.css";

export function Layout({ children }: { children?: ReactNode }) {
  const { locale, toggleLocale, t } = useLocale();
  const ko = locale === "ko";
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileMenuOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? "is-active" : undefined);

  return (
    <div className="axl-root flex flex-col">
      <header className="axl-header">
        <div className="axl-wrap axl-header-inner">
          <Link to="/" className="axl-brand" aria-label="Axpace Home">
            <AxpaceIcon size={24} withBackground />
            <span>Axpace</span>
          </Link>

          <nav className="axl-nav" aria-label="Primary">
            <a href={isHome ? "#features" : "/#features"}>{t("Capabilities", "핵심 기능")}</a>
            <a href={isHome ? "#remote" : "/#remote"}>{t("Remote Control", "원격 제어")}</a>
            <NavLink to="/download" className={navClass}>
              {t("Download", "다운로드")}
            </NavLink>
            <NavLink to="/docs" className={navClass}>
              {t("Docs", "문서")}
            </NavLink>
            <NavLink to="/pricing" className={navClass}>
              {t("Credits", "크레딧")}
            </NavLink>
            <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>

          <div className="axl-actions">
            <button
              type="button"
              onClick={toggleLocale}
              className="axl-lang axl-desktop-only"
              aria-label={t("Switch language to Korean", "영어로 전환")}
            >
              {ko ? "KO" : "EN"}
            </button>
            <Link to="/dashboard" className="axl-btn-primary axl-desktop-only">
              {t("Open Dashboard", "대시보드 열기")}
            </Link>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="axl-mobile-toggle"
              aria-label={mobileMenuOpen ? t("Close menu", "메뉴 닫기") : t("Open menu", "메뉴 열기")}
              aria-controls="axl-mobile-menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="axl-mobile-menu" className="axl-mobile-menu">
            <nav
              className="axl-wrap axl-mobile-nav"
              aria-label="Mobile Primary"
              onClick={() => setMobileMenuOpen(false)}
            >
              <a href={isHome ? "#features" : "/#features"}>{t("Capabilities", "핵심 기능")}</a>
              <a href={isHome ? "#remote" : "/#remote"}>{t("Remote Control", "원격 제어")}</a>
              <NavLink to="/download" className={navClass}>
                {t("Download", "다운로드")}
              </NavLink>
              <NavLink to="/docs" className={navClass}>
                {t("Docs", "문서")}
              </NavLink>
              <NavLink to="/pricing" className={navClass}>
                {t("Credits", "크레딧")}
              </NavLink>
              <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </nav>
            <div className="axl-wrap axl-mobile-actions">
              <button type="button" onClick={toggleLocale} className="axl-btn-secondary">
                {t("한국어로 보기", "View in English")}
              </button>
              <Link to="/dashboard" className="axl-btn-primary" onClick={() => setMobileMenuOpen(false)}>
                {t("Open Dashboard", "대시보드 열기")}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children ?? <Outlet />}</main>

      <footer className="axl-footer">
        <div className="axl-wrap axl-footer-inner">
          <div className="axl-footer-brand">
            <AxpaceIcon size={18} strokeWidth={20} />
            <span>Axpace · Apache 2.0</span>
          </div>
          <div className="axl-footer-links">
            <Link to="/dashboard">{t("Dashboard", "대시보드")}</Link>
            <Link to="/download">{t("Download", "다운로드")}</Link>
            <Link to="/docs">{t("Docs", "문서")}</Link>
            <Link to="/pricing">{t("Credits", "크레딧 안내")}</Link>
            <Link to="/privacy">{t("Privacy", "개인정보처리방침")}</Link>
            <Link to="/terms">{t("Terms", "이용약관")}</Link>
            <Link to="/ext/credits/v1">/ext/credits/v1</Link>
            <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
