import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Coins,
  Compass,
  Cpu,
  Link2,
  LogOut,
  Menu,
  PackageCheck,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { AxpaceIcon } from "./AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";
import "../styles/dashboard.css";

interface DashboardNavItem {
  to: string;
  end?: boolean;
  en: string;
  ko: string;
  icon: ReactNode;
}

const DASHBOARD_NAV: DashboardNavItem[] = [
  { to: "/dashboard", end: true, en: "Hub & Spaces", ko: "허브 · Space", icon: <Cpu size={16} /> },
  {
    to: "/dashboard/directory",
    en: "Directory",
    ko: "디렉터리",
    icon: <Compass size={16} />,
  },
  {
    to: "/dashboard/orders",
    en: "Orders",
    ko: "외주 내역",
    icon: <PackageCheck size={16} />,
  },
  {
    to: "/dashboard/pricing",
    en: "Credits",
    ko: "크레딧",
    icon: <Coins size={16} />,
  },
  {
    to: "/dashboard/telemetry",
    en: "Telemetry",
    ko: "텔레메트리",
    icon: <Activity size={16} />,
  },
];

export function DashboardLayout() {
  const { locale, toggleLocale, t } = useLocale();
  const { user, balance, freeBalance, paidBalance, pairedHubs, logout } = usePlatform();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const currentMeta = (() => {
    if (location.pathname.startsWith("/dashboard/directory")) {
      return {
        title: t("Public Directory", "공개 에이전트 디렉터리"),
        sub: t(
          "Search A2A v1.0 Agent Cards and outsource tasks via Method A",
          "GET /v1/search 기반 A2A Space 검색 및 외주 의뢰",
        ),
      };
    }
    if (location.pathname.startsWith("/dashboard/orders")) {
      return {
        title: t("Outsourcing Orders", "외주 의뢰 내역"),
        sub: t(
          "Track escrow holds, results, artifacts, and Ed25519 receipts",
          "에스크로 홀드, 실행 결과, 산출물 및 크레딧 정산 내역",
        ),
      };
    }
    if (location.pathname.startsWith("/dashboard/pricing")) {
      return {
        title: t("Community Credits", "무료 크레딧"),
        sub: t(
          "Share your Space to earn free credits · spend to delegate tasks",
          "내 Space 공유로 무료 크레딧 적립 · 남의 에이전트 사용 시 소모",
        ),
      };
    }
    if (location.pathname.startsWith("/dashboard/telemetry")) {
      return {
        title: t("Network Telemetry", "네트워크 텔레메트리"),
        sub: t(
          "Live directory /healthz, /v1/stats, and /v1/reputation metrics",
          "실시간 디렉터리 상태, 평판 집계 및 HTTP 프로브 로그",
        ),
      };
    }
    return {
      title: t("Hub Console", "허브 제어 콘솔"),
      sub: t(
        "Steer Spaces, approvals, isolation, and mailbox work",
        "연결된 원격·로컬 허브의 Space·승인·격리·메일함 관리",
      ),
    };
  })();

  const primaryHub = pairedHubs[0];

  return (
    <div className="axd-shell">
      <div
        className="axd-drawer-scrim"
        data-open={drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />

      {/* Sidebar Rail */}
      <aside className="axd-rail" data-open={drawerOpen}>
        <div className="axd-rail-top">
          <div className="axd-rail-brand">
            <Link to="/" className="axd-brand-link" aria-label="Axpace Home">
              <AxpaceIcon size={22} withBackground />
              <span>Axpace</span>
            </Link>
            <span className="axd-env-pill">v1.0</span>
          </div>

          <nav aria-label="Dashboard navigation" className="axd-nav">
            {DASHBOARD_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="axd-nav-link"
              >
                {({ isActive }) => (
                  <span
                    className="axd-nav-left"
                    data-active={isActive}
                    style={{
                      width: "100%",
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? "var(--ink)" : undefined,
                    }}
                  >
                    {item.icon}
                    <span>{t(item.en, item.ko)}</span>
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="axd-rail-foot">
          <div className="axd-util-links">
            <Link to="/activate" className="axd-util-link">
              <Link2 size={15} />
              <span>{t("Pair CLI Hub", "허브 페어링")}</span>
            </Link>
            <Link to="/docs" className="axd-util-link">
              <BookOpen size={15} />
              <span>{t("Documentation", "문서")}</span>
            </Link>
            <Link to="/" className="axd-util-link axd-util-link--boxed">
              <ArrowLeft size={14} />
              <span>{t("Landing Page", "랜딩 페이지")}</span>
            </Link>
          </div>

          <div className="axd-hub-footcard">
            <div className="axd-hub-foothead">
              <span
                className={`axd-dot-live ${!primaryHub && !user ? "axd-dot-offline" : ""}`}
                style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
              >
                {primaryHub?.name || user?.name || user?.email || t("Not signed in", "미로그인")}
              </span>
              {user && (
                <button
                  type="button"
                  onClick={() => void logout()}
                  title={t("Sign out", "로그아웃")}
                  aria-label={t("Sign out", "로그아웃")}
                  style={{
                    border: "none",
                    background: "none",
                    color: "var(--ink-2)",
                    cursor: "pointer",
                    padding: 2,
                    display: "inline-flex",
                  }}
                >
                  <LogOut size={13} />
                </button>
              )}
            </div>
            <div className="axd-hub-footmeta">
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {primaryHub?.hubId || user?.buyerHubId || "axpace login"}
              </span>
              <strong style={{ color: "var(--ink)", flexShrink: 0 }}>
                {user ? `${balance} cr` : "-"}
              </strong>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="axd-main-col">
        <header className="axd-topbar">
          <div className="axd-top-left">
            <button
              type="button"
              className="axd-burger"
              aria-label={t("Toggle navigation", "메뉴 열기")}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              {drawerOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
            <h1 className="axd-top-title">{currentMeta.title}</h1>
            <span className="axd-top-sub">{currentMeta.sub}</span>
          </div>

          <div className="axd-top-actions">
            {user && (
              <Link
                to="/dashboard/orders"
                className="axd-btn axd-btn--sm"
                style={{ fontFamily: "var(--font-mono)" }}
                title={t(
                  `Free: ${freeBalance} cr${paidBalance > 0 ? ` · Paid: ${paidBalance} cr` : ""}`,
                  `무료: ${freeBalance} cr${paidBalance > 0 ? ` · 유료: ${paidBalance} cr` : ""}`,
                )}
              >
                <Coins size={14} />
                <span>{balance} cr</span>
              </Link>
            )}

            <button
              type="button"
              onClick={toggleLocale}
              className="axd-lang"
              aria-label={t("Switch language to Korean", "영어로 전환")}
            >
              {locale === "ko" ? "KO" : "EN"}
            </button>

            {user ? (
              <Link
                to={
                  location.pathname.startsWith("/dashboard/directory")
                    ? "/activate"
                    : "/dashboard/directory"
                }
                className="axd-btn axd-btn--primary"
              >
                {location.pathname.startsWith("/dashboard/directory") ? (
                  <>
                    <Link2 size={15} />
                    <span>{t("Pair Hub", "허브 연결")}</span>
                  </>
                ) : (
                  <>
                    <Compass size={15} />
                    <span>{t("Directory", "에이전트 찾기")}</span>
                  </>
                )}
              </Link>
            ) : (
              <Link
                to={`/login?next=${encodeURIComponent(location.pathname)}`}
                className="axd-btn axd-btn--primary"
              >
                <span>{t("Sign in", "로그인")}</span>
              </Link>
            )}
          </div>
        </header>

        <main className="axd-workspace">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
