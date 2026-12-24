import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_GRAFANA_URL,
  DEFAULT_PLATFORM_URL,
  devLogin,
  getAuthProviders,
  getMe,
  logoutPlatform,
  normalizePlatformUrl,
  type AuthProviders,
  type PairedHub,
  type PlatformUser,
} from "../lib/platformClient";

interface PlatformContextValue {
  platformUrl: string;
  setPlatformUrl: (url: string) => void;
  resetPlatformUrl: () => void;
  grafanaUrl: string;
  setGrafanaUrl: (url: string) => void;
  sessionToken: string | null;
  setSessionToken: (token: string | null) => void;
  localHubUrl: string;
  localHubToken: string;
  setLocalHubConfig: (url: string, token: string) => void;
  user: PlatformUser | null;
  balance: number;
  freeBalance: number;
  paidBalance: number;
  pairedHubs: PairedHub[];
  providers: AuthProviders;
  platformOnline: boolean;
  loading: boolean;
  refreshSession: () => Promise<void>;
  loginDev: (email: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const PLATFORM_URL_KEY = "axpace-platform-url";
const GRAFANA_URL_KEY = "axpace-grafana-url";
const SESSION_TOKEN_KEY = "axpace-session-token";
const LOCAL_HUB_URL_KEY = "axpace-local-hub-url";
const LOCAL_HUB_TOKEN_KEY = "axpace-local-hub-token";

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

function readStorage(key: string, fallback = ""): string {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null || value === "") {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // ignore storage errors
  }
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [platformUrl, setPlatformUrlState] = useState<string>(() =>
    normalizePlatformUrl(readStorage(PLATFORM_URL_KEY, DEFAULT_PLATFORM_URL)),
  );
  const [grafanaUrl, setGrafanaUrlState] = useState<string>(() =>
    readStorage(GRAFANA_URL_KEY, DEFAULT_GRAFANA_URL),
  );
  const [sessionToken, setSessionTokenState] = useState<string | null>(() => {
    const t = readStorage(SESSION_TOKEN_KEY, "");
    return t || null;
  });
  const [localHubUrl, setLocalHubUrl] = useState<string>(() =>
    readStorage(LOCAL_HUB_URL_KEY, "http://127.0.0.1:7777"),
  );
  const [localHubToken, setLocalHubToken] = useState<string>(() =>
    readStorage(LOCAL_HUB_TOKEN_KEY, ""),
  );

  const [user, setUser] = useState<PlatformUser | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [freeBalance, setFreeBalance] = useState<number>(0);
  const [paidBalance, setPaidBalance] = useState<number>(0);
  const [pairedHubs, setPairedHubs] = useState<PairedHub[]>([]);
  const [providers, setProviders] = useState<AuthProviders>({
    github: false,
    google: false,
    dev: false,
  });
  const [platformOnline, setPlatformOnline] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const setPlatformUrl = useCallback((next: string) => {
    const normalized = normalizePlatformUrl(next);
    setPlatformUrlState(normalized);
    writeStorage(PLATFORM_URL_KEY, normalized);
  }, []);

  const resetPlatformUrl = useCallback(() => {
    const normalized = normalizePlatformUrl(DEFAULT_PLATFORM_URL);
    setPlatformUrlState(normalized);
    writeStorage(PLATFORM_URL_KEY, null);
  }, []);

  const setGrafanaUrl = useCallback((next: string) => {
    const trimmed = next.trim().replace(/\/+$/, "");
    setGrafanaUrlState(trimmed);
    writeStorage(GRAFANA_URL_KEY, trimmed);
  }, []);

  const setSessionToken = useCallback((tok: string | null) => {
    const clean = tok?.trim() || null;
    setSessionTokenState(clean);
    writeStorage(SESSION_TOKEN_KEY, clean);
  }, []);

  const setLocalHubConfig = useCallback((url: string, token: string) => {
    const cleanUrl = url.trim().replace(/\/+$/, "") || "http://127.0.0.1:7777";
    const cleanToken = token.trim();
    setLocalHubUrl(cleanUrl);
    setLocalHubToken(cleanToken);
    writeStorage(LOCAL_HUB_URL_KEY, cleanUrl);
    writeStorage(LOCAL_HUB_TOKEN_KEY, cleanToken);
  }, []);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const provs = await getAuthProviders(platformUrl);
      setProviders(provs);
      setPlatformOnline(true);
    } catch {
      setPlatformOnline(false);
      setProviders({ github: false, google: false, dev: false });
      setUser(null);
      setBalance(0);
      setFreeBalance(0);
      setPaidBalance(0);
      setPairedHubs([]);
      setLoading(false);
      return;
    }

    try {
      const me = await getMe(platformUrl, sessionToken);
      setUser(me.user);
      setBalance(me.balance);
      setFreeBalance(me.freeBalance ?? me.balance);
      setPaidBalance(me.paidBalance ?? 0);
      setPairedHubs(me.pairedHubs ?? []);
    } catch {
      setUser(null);
      setBalance(0);
      setFreeBalance(0);
      setPaidBalance(0);
      setPairedHubs([]);
    } finally {
      setLoading(false);
    }
  }, [platformUrl, sessionToken]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const loginDev = useCallback(
    async (email: string, name?: string) => {
      const res = await devLogin(platformUrl, email, name);
      setSessionToken(res.token);
      setUser(res.user);
      const me = await getMe(platformUrl, res.token).catch(() => null);
      if (me) {
        setUser(me.user);
        setBalance(me.balance);
        setFreeBalance(me.freeBalance ?? me.balance);
        setPaidBalance(me.paidBalance ?? 0);
        setPairedHubs(me.pairedHubs ?? []);
      }
    },
    [platformUrl, setSessionToken],
  );

  const logout = useCallback(async () => {
    try {
      await logoutPlatform(platformUrl, sessionToken);
    } catch {
      // ignore network failure on logout
    }
    setSessionToken(null);
    setUser(null);
    setBalance(0);
    setFreeBalance(0);
    setPaidBalance(0);
    setPairedHubs([]);
  }, [platformUrl, sessionToken, setSessionToken]);

  return (
    <PlatformContext.Provider
      value={{
        platformUrl,
        setPlatformUrl,
        resetPlatformUrl,
        grafanaUrl,
        setGrafanaUrl,
        sessionToken,
        setSessionToken,
        localHubUrl,
        localHubToken,
        setLocalHubConfig,
        user,
        balance,
        freeBalance,
        paidBalance,
        pairedHubs,
        providers,
        platformOnline,
        loading,
        refreshSession,
        loginDev,
        logout,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return ctx;
}
