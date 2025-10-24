import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import Auth from "./components/Auth";
import Home from "./components/Home";
import { useNetworkStatus } from "./contexts/NetworkStatusContext";

// Define the API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

// Banner component - only for OFFLINE state
const OfflineBanner = () => (
  <div className="offline-overlay">
    <div className="offline-message">
      NO CONNECTION: <br /> Please check your internet.
    </div>
  </div>
);

// --- Waking Banner Component ---
const WakingBanner = () => (
  <div className="waking-banner">Connecting to LiftLog server...</div>
);

function App() {
  const [token, setToken] = useState(null);
  // Get all needed values from the context
  const { networkStatus, isReachable, STATUS } = useNetworkStatus();

  // Variable to check if server is potentially slow/waking
  const isServerWaking = networkStatus === STATUS.WAKING_UP;
  // Variable to check if completely offline
  const isOffline = networkStatus === STATUS.OFFLINE;

  // Pre-warm effect
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
    } else if (networkStatus === STATUS.ONLINE) {
      // Only ping if confirmed online
      axios
        .get(`${API_BASE_URL}/api/test`)
        .then(() => console.log("Server pre-warm ping sent."))
        .catch((err) => console.error("Server pre-warm failed:", err.message));
    }
  }, [networkStatus]); // Depend on the full status

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  return (
    <div className="App">
      {/* Show full overlay ONLY when OFFLINE */}
      {isOffline && <OfflineBanner />}

      {/* Show Waking banner if WAKING_UP and not already OFFLINE */}
      {isServerWaking && !isOffline && <WakingBanner />}

      {/* Existing conditional rendering for Auth/Home */}
      {token ? (
        <Home isReachable={isReachable} isServerWaking={isServerWaking} />
      ) : (
        <Auth
          onLoginSuccess={handleLoginSuccess}
          isReachable={isReachable}
          isServerWaking={isServerWaking}
        />
      )}
    </div>
  );
}

export default App;
