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
  WAKING_UP: "WAKING_UP", // Cold Start or slow response detected
};

// Create the context with a default value
const NetworkStatusContext = createContext({
  networkStatus: STATUS.ONLINE, // Start optimistically ONLINE
  isReachable: true, // Assume reachable initially
  STATUS: STATUS,
});

// Create the Provider component
export const NetworkStatusProvider = ({ children }) => {
  const [networkStatus, setNetworkStatus] = useState(STATUS.ONLINE); // Start ONLINE
  const intervalRef = useRef(null); // Ref to hold the interval ID
  const isInitialCheck = useRef(true); // Ref to track the very first check

  // --- Core Server Check ---
  const checkServerStatus = async () => {
    // If the browser thinks it's completely offline, set OFFLINE immediately
    if (!navigator.onLine) {
      setNetworkStatus((prevStatus) => {
        if (prevStatus !== STATUS.OFFLINE) {
          console.log("Browser offline event -> Setting OFFLINE");
          return STATUS.OFFLINE;
        }
        return prevStatus; // Return previous state if no change needed
      });
      return;
    }

    try {
      // 1. Try to ping the server with a timeout
      await axios.get(`${API_BASE_URL}/api/test`, { timeout: PING_TIMEOUT_MS });

      // 2. Success: Set status to ONLINE if it wasn't already
      setNetworkStatus((prevStatus) => {
        if (prevStatus !== STATUS.ONLINE) {
          console.log("Ping successful -> Setting ONLINE");
          return STATUS.ONLINE;
        }
        return prevStatus; // Return previous state if no change needed
      });
      isInitialCheck.current = false; // Mark initial check as done after first success/failure
    } catch (error) {
      // 3. Failure: Determine the cause and set appropriate status

      // Check for Timeout error
      if (
        error.code === "ECONNABORTED" ||
        (error.message && error.message.toLowerCase().includes("timeout"))
      ) {
        // --- On timeout, set WAKING_UP ---
        setNetworkStatus((prevStatus) => {
          if (prevStatus !== STATUS.WAKING_UP) {
            console.log("Ping Timeout -> Setting WAKING_UP");
            return STATUS.WAKING_UP;
          }
          return prevStatus; // Return previous state if no change needed
        });
      }
      // Check for immediate network failure
      else if (!error.response) {
        setNetworkStatus((prevStatus) => {
          if (prevStatus !== STATUS.OFFLINE) {
            console.log(
              "Immediate Network Error (no response) -> Setting OFFLINE"
            );
            return STATUS.OFFLINE;
          }
          return prevStatus; // Return previous state if no change needed
        });
      }
      // Handle other HTTP errors from the server
      else {
        setNetworkStatus((prevStatus) => {
          if (prevStatus !== STATUS.OFFLINE) {
            console.log(
              `Server responded with error ${error.response.status} -> Setting OFFLINE`
            );
            return STATUS.OFFLINE;
          }
          return prevStatus; // Return previous state if no change needed
        });
      }
      isInitialCheck.current = false; // Mark initial check as done even if failed
    }
  };

  // --- Initial Check (Delayed) and Periodic Ping Effect (FIXED) ---
  useEffect(() => {
    isInitialCheck.current = true; // Mark that we are doing the initial check
    setNetworkStatus(STATUS.ONLINE); // Start optimistically online

    // --- Function to run the first check AND THEN start the interval ---
    const runInitialCheckAndStartInterval = async () => {
      console.log("Running delayed initial check...");
      // Wait for the first check to complete (success, timeout, or error)
      await checkServerStatus();

      // Clear any previous interval just in case (good practice)
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      // NOW, after the first check is done, set up the interval
      console.log("Initial check complete. Starting periodic interval.");
      intervalRef.current = setInterval(checkServerStatus, PING_INTERVAL_MS);
    };

    // --- Delay the VERY FIRST check slightly ---
    const initialCheckTimeout = setTimeout(
      runInitialCheckAndStartInterval,
      500
    ); // Delay of 500ms

    // Clean up BOTH the timeout and the interval on unmount
    return () => {
      clearTimeout(initialCheckTimeout); // Clear the initial delay timer
      clearInterval(intervalRef.current); // Clear the interval timer
    };
  }, []); // Run this effect only once on mount

  // --- Browser Online/Offline Event Listener ---
  useEffect(() => {
    const handleBrowserStatusChange = () => {
      console.log(
        `Browser reported ${
          navigator.onLine ? "online" : "offline"
        }. Triggering check.`
      );
      checkServerStatus();
    };

    window.addEventListener("online", handleBrowserStatusChange);
    window.addEventListener("offline", handleBrowserStatusChange);

    // Clean up: Remove listeners when the component unmounts
    return () => {
      window.removeEventListener("online", handleBrowserStatusChange);
      window.removeEventListener("offline", handleBrowserStatusChange);
    };
    // Run this effect only once on mount
  }, []); // Empty dependency array means it runs only once

  /* Compute the boolean reachability status based on the detailed status
     Only ONLINE is considered truly reachable for immediate actions */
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
