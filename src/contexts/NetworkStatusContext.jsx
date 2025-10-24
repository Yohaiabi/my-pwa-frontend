import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  useRef,
} from "react";
import axios from "axios";

// API URL and constants
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PING_INTERVAL_MS = 15000;
const PING_TIMEOUT_MS = 5000; // Timeout for network requests (5 seconds)

// --- Define possible statuses ---
const STATUS = {
  ONLINE: "ONLINE", // Everything is fast and reachable
  OFFLINE: "OFFLINE", // No internet or server error
  WAKING_UP: "WAKING_UP", // Initial check or slow response (Cold Start)
};

// Create the context with a default value
const NetworkStatusContext = createContext({
  networkStatus: STATUS.WAKING_UP, // Start in a checking state
  isReachable: false, // Computed boolean status
});

// Create the Provider component
export const NetworkStatusProvider = ({ children }) => {
  const [networkStatus, setNetworkStatus] = useState(STATUS.WAKING_UP);
  const intervalRef = useRef(null); // Ref to hold the interval ID

  // --- Core Server Check Logic ---
  const checkServerStatus = async () => {
    // If the browser thinks it's completely offline, don't ping, assume OFFLINE immediately
    if (!navigator.onLine) {
      setNetworkStatus(STATUS.OFFLINE);
      return;
    }

    // If we're already WAKING_UP, don't start a new ping
    if (networkStatus === STATUS.WAKING_UP && intervalRef.current !== null) {
      return;
    }

    // Set status to WAKING_UP if we are coming from a known OFFLINE state,
    // or if this is the initial check.
    if (
      networkStatus === STATUS.OFFLINE ||
      networkStatus === STATUS.WAKING_UP
    ) {
      setNetworkStatus(STATUS.WAKING_UP);
    }

    // Start the WAKING_UP timer (if the server takes too long)
    const timeoutTimer = setTimeout(() => {
      // If 5 seconds pass and we haven't succeeded, it's a slow connection (Cold Start)
      if (networkStatus !== STATUS.ONLINE) {
        setNetworkStatus(STATUS.WAKING_UP);
      }
    }, PING_TIMEOUT_MS);

    try {
      // 1. Try to ping the server
      await axios.get(`${API_BASE_URL}/api/test`, { timeout: PING_TIMEOUT_MS });

      // 2. Success: Clear timeout and set to ONLINE
      clearTimeout(timeoutTimer);
      setNetworkStatus(STATUS.ONLINE);
    } catch (error) {
      // 3. Failure: Determine the cause
      clearTimeout(timeoutTimer);

      if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
        // This is a Timeout (likely Cold Start or very slow internet)
        // We set to WAKING_UP if it's not already, and let the next ping check.
        setNetworkStatus(STATUS.WAKING_UP);
        console.log("Ping Timeout: Server is likely waking up or slow.");
      } else if (!error.response && error.message.includes("Network Error")) {
        // This is an immediate network failure (no connection at all)
        setNetworkStatus(STATUS.OFFLINE);
        console.log("Immediate Network Error: OFFLINE");
      } else {
        // Other HTTP errors (4xx, 5xx) - treat as a server error (OFFLINE for our purposes)
        setNetworkStatus(STATUS.OFFLINE);
        console.log("Server/Unknown Error: OFFLINE");
      }
    }
  };

  // --- Initial Check and Periodic Ping Effect ---
  useEffect(() => {
    // Run the check immediately on mount
    checkServerStatus();

    // Set up the interval for periodic checks
    intervalRef.current = setInterval(checkServerStatus, PING_INTERVAL_MS);

    // Clean up: Clear the interval when the component unmounts
    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);

  // --- Browser Online/Offline Event Listener ---
  useEffect(() => {
    const handleBrowserStatusChange = () => {
      // When browser status changes, run an immediate check.
      checkServerStatus();
    };

    window.addEventListener("online", handleBrowserStatusChange);
    window.addEventListener("offline", handleBrowserStatusChange);

    return () => {
      window.removeEventListener("online", handleBrowserStatusChange);
      window.removeEventListener("offline", handleBrowserStatusChange);
    };
  }, []);

  // The final status is ONLINE or OFFLINE (computed property for component simplicity)
  const isReachable =
    networkStatus === STATUS.ONLINE || networkStatus === STATUS.WAKING_UP;

  const contextValue = {
    networkStatus: networkStatus,
    isReachable: isReachable,
    STATUS: STATUS, // Expose statuses for external checks
  };

  return (
    <NetworkStatusContext.Provider value={contextValue}>
      {children}
    </NetworkStatusContext.Provider>
  );
};

// Custom hook for easy access
export const useNetworkStatus = () => {
  return useContext(NetworkStatusContext);
};
