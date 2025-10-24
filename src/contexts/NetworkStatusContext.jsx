import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  useRef,
} from "react";
import axios from "axios";

// Get the API URL - needed for pinging
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Define ping interval (every 15 seconds)
const PING_INTERVAL_MS = 15000;

// Create the context with default values
const NetworkStatusContext = createContext({
  isOnline: navigator.onLine, // Browser's best guess
  isServerReachable: navigator.onLine, // Our verified status (starts optimistic)
});

// Create the Provider component
export const NetworkStatusProvider = ({ children }) => {
  const [browserOnline, setBrowserOnline] = useState(navigator.onLine);
  const [isServerReachable, setIsServerReachable] = useState(navigator.onLine);
  const intervalRef = useRef(null); // Ref to hold the interval ID

  // Effect for browser's online/offline events
  useEffect(() => {
    const handleOnline = () => {
      console.log("Browser status: Online");
      setBrowserOnline(true);
      // Immediately assume server might be reachable when browser comes online
      // The ping will verify shortly.
      setIsServerReachable(true);
    };
    const handleOffline = () => {
      console.log("Browser status: Offline");
      setBrowserOnline(false);
      setIsServerReachable(false); // If browser is offline, server is unreachable
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // --- Effect for periodic server ping ---
  useEffect(() => {
    // Function to perform the ping
    const checkServerStatus = async () => {
      if (!browserOnline) {
        // Don't ping if the browser already knows it's offline
        setIsServerReachable(false);
        return;
      }
      try {
        // Use a timeout for the request (5 seconds)
        await axios.get(`${API_BASE_URL}/api/test`, { timeout: 5000 });
        // If request succeeds, server is reachable
        if (!isServerReachable) {
          // Update state only if it changed
          console.log("Ping successful: Server is reachable");
          setIsServerReachable(true);
        }
      } catch (error) {
        // If request fails (timeout, network error, server error), server is unreachable
        if (isServerReachable) {
          // Update state only if it changed
          console.log("Ping failed: Server is unreachable", error.message);
          setIsServerReachable(false);
        }
      }
    };

    // Run the check immediately when the component mounts or browser status changes
    checkServerStatus();

    // Set up the interval for periodic checks
    intervalRef.current = setInterval(checkServerStatus, PING_INTERVAL_MS);

    // Clean up the interval when the component unmounts or browser goes offline
    return () => {
      clearInterval(intervalRef.current);
    };
    // Rerun this effect if the browser's online status changes
  }, [browserOnline, isServerReachable]); // Rerun ping logic if browser status or our verified status changes

  // Provide both statuses, but components should primarily use isServerReachable
  const contextValue = {
    isOnline: browserOnline,
    isServerReachable: isServerReachable,
  };

  return (
    <NetworkStatusContext.Provider value={contextValue}>
      {children}
    </NetworkStatusContext.Provider>
  );
};

// Update the custom hook to return the full context value
export const useNetworkStatus = () => {
  return useContext(NetworkStatusContext);
};
