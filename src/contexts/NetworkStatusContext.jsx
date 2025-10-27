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
  WAKING_UP: "WAKING_UP", // Cold Start of the server (Render)
};

// Create the context with a default value
const NetworkStatusContext = createContext({
  networkStatus: STATUS.WAKING_UP, // Start in a checking state
  isReachable: false, // Indicates if actions requiring server are likely possible
  STATUS: STATUS, // Expose statuses for external use
});

// Create the Provider component
export const NetworkStatusProvider = ({ children }) => {
  const [networkStatus, setNetworkStatus] = useState(STATUS.WAKING_UP);
  const intervalRef = useRef(null); // Ref to hold the interval ID

  // --- Core Server Check Logic ---
  const checkServerStatus = async () => {
    // If the browser thinks it's completely offline, set OFFLINE immediately
    if (!navigator.onLine) {
      if (networkStatus !== STATUS.OFFLINE) {
        // Update only if status changed
        console.log("Browser offline event -> Setting OFFLINE");
        setNetworkStatus(STATUS.OFFLINE);
      }
      return;
    }

    // If browser is online, attempt to ping the server
    try {
      // Try to ping the server with a timeout
      await axios.get(`${API_BASE_URL}/api/test`, { timeout: PING_TIMEOUT_MS });

      // Success: Set status to ONLINE if it wasn't already
      if (networkStatus !== STATUS.ONLINE) {
        console.log("Ping successful -> Setting ONLINE");
        setNetworkStatus(STATUS.ONLINE);
      }
    } catch (error) {
      // Failure: Determine the cause and set appropriate status

      // Check for Timeout error (covers axios timeout and potentially others)
      if (
        error.code === "ECONNABORTED" ||
        (error.message && error.message.toLowerCase().includes("timeout"))
      ) {
        // Assume Timeout is likely Cold Start or very slow internet -> WAKING_UP
        if (networkStatus !== STATUS.WAKING_UP) {
          // Update only if status changed
          console.log("Ping Timeout -> Setting WAKING_UP");
          setNetworkStatus(STATUS.WAKING_UP);
        }
      } else if (!error.response) {
        /* Check for immediate network failure (e.g., DNS error, connection refused)
           Check if !error.response suggests it never reached the server */
        if (networkStatus !== STATUS.OFFLINE) {
          // Update only if status changed
          console.log(
            "Immediate Network Error (no response) -> Setting OFFLINE"
          );
          setNetworkStatus(STATUS.OFFLINE);
        }
      }
      // Handle other HTTP errors from the server (like 500 Internal Server Error)
      else {
        // Treat server errors as OFFLINE for reachability purposes
        if (networkStatus !== STATUS.OFFLINE) {
          // Update only if status changed
          console.log(
            `Server responded with error ${error.response.status} -> Setting OFFLINE`
          );
          setNetworkStatus(STATUS.OFFLINE);
        }
      }
    }
  };

  // --- Initial Check and Periodic Ping Effect ---
  useEffect(() => {
    // Run the check immediately on mount
    checkServerStatus();

    // Clear any previous interval just in case (e.g., during development hot-reloads)
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Set up the interval for periodic checks
    intervalRef.current = setInterval(checkServerStatus, PING_INTERVAL_MS);

    // Clean up: Clear the interval when the component unmounts
    return () => {
      clearInterval(intervalRef.current);
    };
    // Run this effect only once on mount
  }, []);

  // --- Browser Online/Offline Event Listener ---
  useEffect(() => {
    isInitialCheck.current = true;
    setNetworkStatus(STATUS.ONLINE); // Start optimistically online

    /* Delay the VERY FIRST check slightly -
       This gives the network a moment to stabilize after a page load/reload */
    const initialCheckTimeout = setTimeout(() => {
      console.log("Running delayed initial check...");
      checkServerStatus(); // Run the first check after the delay

      // Clear any previous interval just in case
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      // Set up the interval for periodic checks AFTER the delayed first one
      intervalRef.current = setInterval(checkServerStatus, PING_INTERVAL_MS);
    }, 500); // Delay of 500ms (half a second)

    // Clean up BOTH the timeout and the interval on unmount
    return () => {
      clearTimeout(initialCheckTimeout); // Clear the initial delay timer
      clearInterval(intervalRef.current); // Clear the interval timer
    };
  }, []); // Run this effect only once on mount

  // only ONLINE is truly reachable for immediate actions
  const isReachable = networkStatus === STATUS.ONLINE;

  // Value provided to consuming components
  const contextValue = {
    networkStatus: networkStatus,
    isReachable: isReachable,
    STATUS: STATUS, // Expose statuses for convenience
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
