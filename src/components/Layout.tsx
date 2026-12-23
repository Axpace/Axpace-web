import { useEffect, useState, type ReactNode } from "react";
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

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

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
              {t("Pricing", "가격표")}
            </NavLink>
            <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>

          <div className="axl-actions">
            <button
              type="button"
              onClick={toggleLocale}
              className="axl-lang"
              aria-label={t("Switch language to Korean", "영어로 전환")}
            >
              {ko ? "KO" : "EN"}
            </button>
            <Link to="/dashboard" className="axl-btn-primary">
              {t("Open Dashboard", "대시보드 열기")}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="axl-mobile-toggle"
              aria-label={t("Toggle navigation menu", "메뉴 열기")}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="axl-mobile-nav" aria-label="Mobile Primary">
            <div className="axl-wrap axl-mobile-nav-inner">
              <a href={isHome ? "#features" : "/#features"}>{t("Capabilities", "핵심 기능")}</a>
              <a href={isHome ? "#remote" : "/#remote"}>{t("Remote Control", "원격 제어")}</a>
              <NavLink to="/download" className={navClass}>
                {t("Download", "다운로드")}
              </NavLink>
              <NavLink to="/docs" className={navClass}>
                {t("Docs", "문서")}
              </NavLink>
              <NavLink to="/pricing" className={navClass}>
                {t("Pricing", "가격표")}
              </NavLink>
              <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>
          </nav>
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
            <Link to="/pricing">{t("Pricing", "크레딧 가격표")}</Link>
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
