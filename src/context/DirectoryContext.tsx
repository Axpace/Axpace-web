import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_DIRECTORY_URL,
  getDirectoryHealth,
  getDirectoryStats,
  normalizeBaseUrl,
  type DirectoryHealth,
  type DirectoryStats,
  type RequestTrace,
} from "../lib/directoryClient";
import { sampleHealth, sampleStats } from "../data/sampleDirectory";

export type DataSourceMode = "auto" | "live" | "demo";
export type ConnectionStatus = "checking" | "online" | "offline";

interface DirectoryContextValue {
  baseUrl: string;
  setBaseUrl: (url: string) => void;
  resetBaseUrl: () => void;
  dataSourceMode: DataSourceMode;
  setDataSourceMode: (mode: DataSourceMode) => void;
  connectionStatus: ConnectionStatus;
  health: DirectoryHealth | null;
  stats: DirectoryStats | null;
  effectiveHealth: DirectoryHealth | null;
  effectiveStats: DirectoryStats | null;
  isUsingSampleData: boolean;
  lastCheckedAt: string | null;
  lastError: string | null;
  apiLog: RequestTrace[];
  recordTrace: (trace: RequestTrace) => void;
  refresh: () => Promise<void>;
}

const ENDPOINT_STORAGE_KEY = "axpace-directory-url";
const MODE_STORAGE_KEY = "axpace-directory-mode";

const DirectoryContext = createContext<DirectoryContextValue | undefined>(undefined);

function readInitialBaseUrl(): string {
  if (typeof window === "undefined") return normalizeBaseUrl(DEFAULT_DIRECTORY_URL);
  try {
    const saved = window.localStorage.getItem(ENDPOINT_STORAGE_KEY);
    if (saved && saved.trim()) return normalizeBaseUrl(saved);
  } catch {
    // Ignore storage read errors
  }
  return normalizeBaseUrl(DEFAULT_DIRECTORY_URL);
}

function readInitialMode(): DataSourceMode {
  if (typeof window === "undefined") return "auto";
  try {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === "auto" || saved === "live" || saved === "demo") return saved;
  } catch {
    // Ignore storage read errors
  }
  return "auto";
}

export function DirectoryProvider({ children }: { children: ReactNode }) {
  const [baseUrl, setBaseUrlState] = useState<string>(readInitialBaseUrl);
  const [dataSourceMode, setDataSourceModeState] = useState<DataSourceMode>(readInitialMode);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("checking");
  const [health, setHealth] = useState<DirectoryHealth | null>(null);
  const [stats, setStats] = useState<DirectoryStats | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [apiLog, setApiLog] = useState<RequestTrace[]>([]);

  const abortRef = useRef<AbortController | null>(null);

  const recordTrace = useCallback((trace: RequestTrace) => {
    setApiLog((prev) => [trace, ...prev].slice(0, 16));
  }, []);

  const setBaseUrl = useCallback((next: string) => {
    const normalized = normalizeBaseUrl(next);
    setBaseUrlState(normalized);
    try {
      window.localStorage.setItem(ENDPOINT_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const resetBaseUrl = useCallback(() => {
    const normalized = normalizeBaseUrl(DEFAULT_DIRECTORY_URL);
    setBaseUrlState(normalized);
    try {
      window.localStorage.removeItem(ENDPOINT_STORAGE_KEY);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const setDataSourceMode = useCallback((mode: DataSourceMode) => {
    setDataSourceModeState(mode);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setConnectionStatus("checking");
    setLastError(null);

    try {
      const [healthRes, statsRes] = await Promise.all([
        getDirectoryHealth(baseUrl, { signal: controller.signal, onTrace: recordTrace }),
        getDirectoryStats(baseUrl, { signal: controller.signal, onTrace: recordTrace }).catch(
          () => null,
        ),
      ]);

      if (controller.signal.aborted) return;

      setHealth(healthRes);
      setStats(statsRes);
      setConnectionStatus("online");
      setLastCheckedAt(new Date().toISOString());
    } catch (err) {
      if (controller.signal.aborted) return;
      setHealth(null);
      setStats(null);
      setConnectionStatus("offline");
      setLastCheckedAt(new Date().toISOString());
      setLastError(err instanceof Error ? err.message : "Unable to reach directory server");
    }
  }, [baseUrl, recordTrace]);

  useEffect(() => {
    void refresh();
    return () => {
      abortRef.current?.abort();
    };
  }, [refresh]);

  const isUsingSampleData = useMemo(() => {
    if (dataSourceMode === "demo") return true;
    if (dataSourceMode === "live") return false;
    return connectionStatus !== "online";
  }, [connectionStatus, dataSourceMode]);

  const effectiveHealth = isUsingSampleData ? sampleHealth : health;
  const effectiveStats = isUsingSampleData ? sampleStats : stats;

  const value: DirectoryContextValue = {
    baseUrl,
    setBaseUrl,
    resetBaseUrl,
    dataSourceMode,
    setDataSourceMode,
    connectionStatus,
    health,
    stats,
    effectiveHealth,
    effectiveStats,
    isUsingSampleData,
    lastCheckedAt,
    lastError,
    apiLog,
    recordTrace,
    refresh,
  };

  return <DirectoryContext.Provider value={value}>{children}</DirectoryContext.Provider>;
}

export function useDirectory(): DirectoryContextValue {
  const ctx = useContext(DirectoryContext);
  if (!ctx) {
    throw new Error("useDirectory must be used within DirectoryProvider");
  }
  return ctx;
}
