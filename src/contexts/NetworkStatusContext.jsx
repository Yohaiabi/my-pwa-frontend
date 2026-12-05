import {
  createContext,
  useState,
  useEffect,
  useContext,
  useRef,
  useCallback,
} from "react";
import { healthApi } from "../api";

// How often to re-check the server. An external cron keeps Render awake, so
// this only tracks reachability; while the server is waking we poll faster
// so the UI unlocks as soon as it answers.
const PING_INTERVAL_MS = 60000;
const WAKING_RETRY_MS = 5000;
// A cold-starting server will miss this timeout and show as WAKING_UP.
const PING_TIMEOUT_MS = 8000;

// --- Define possible statuses ---
const STATUS = {
  ONLINE: "ONLINE", // Everything is fast and reachable
  OFFLINE: "OFFLINE", // No internet
  WAKING_UP: "WAKING_UP", // Cold start or slow response detected
};

const NetworkStatusContext = createContext({
  networkStatus: STATUS.ONLINE, // Start optimistically ONLINE
  isReachable: true,
  STATUS: STATUS,
});

export const NetworkStatusProvider = ({ children }) => {
  const [networkStatus, setNetworkStatus] = useState(STATUS.ONLINE);
  const timerRef = useRef(null);

  // --- Core server check. Returns the status it observed. ---
  const checkServerStatus = useCallback(async () => {
    // 1. Browser status first. This is the ONLY way to be OFFLINE.
    if (!navigator.onLine) {
      setNetworkStatus(STATUS.OFFLINE);
      return STATUS.OFFLINE;
    }

    // 2. Ping /api/health: it also runs a query, so ONLINE means web + DB are up.
    try {
      await healthApi.ping(PING_TIMEOUT_MS);
      setNetworkStatus(STATUS.ONLINE);
      return STATUS.ONLINE;
    } catch (error) {
      // 3. ANY failure (timeout, 503, DNS error) is treated as WAKING_UP,
      //    giving the server a chance to recover.
      console.log(`Ping failed (${error.message}) -> WAKING_UP`);
      setNetworkStatus(STATUS.WAKING_UP);
      return STATUS.WAKING_UP;
    }
  }, []);

  // --- Polling loop: one timer, re-armed after each check with a delay
  //     that depends on what the check found. ---
  useEffect(() => {
    let cancelled = false;

    const loop = async () => {
      const status = await checkServerStatus();
      if (cancelled) return;
      const delay = status === STATUS.ONLINE ? PING_INTERVAL_MS : WAKING_RETRY_MS;
      timerRef.current = setTimeout(loop, delay);
    };

    // Delay the very first check slightly so the app paints first.
    timerRef.current = setTimeout(loop, 500);

    // Re-check immediately when connectivity changes or the tab comes back.
    const recheck = () => {
      clearTimeout(timerRef.current);
      loop();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") recheck();
    };
    window.addEventListener("online", recheck);
    window.addEventListener("offline", recheck);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      clearTimeout(timerRef.current);
      window.removeEventListener("online", recheck);
      window.removeEventListener("offline", recheck);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [checkServerStatus]);

  // Only ONLINE is considered truly reachable for immediate actions
  const isReachable = networkStatus === STATUS.ONLINE;

  return (
    <NetworkStatusContext.Provider
      value={{ networkStatus, isReachable, STATUS }}
    >
      {children}
    </NetworkStatusContext.Provider>
  );
};

// Custom hook for easy access
// eslint-disable-next-line react-refresh/only-export-components -- hook and provider belong together
export const useNetworkStatus = () => useContext(NetworkStatusContext);
