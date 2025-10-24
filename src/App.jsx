import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import Auth from "./components/Auth";
import Home from "./components/Home";
import { useNetworkStatus } from "./contexts/NetworkStatusContext";

// Define the API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

// --- Banner Component ---
const OfflineBanner = ({ status }) => (
  <div className="offline-overlay">
    <div className="offline-message">
      {status === "OFFLINE"
        ? "NO CONNECTION: Please check your internet."
        : "SERVER SLOW: Waking up LiftLog..."}
    </div>
  </div>
);

function App() {
  const [token, setToken] = useState(null);
  const { networkStatus, STATUS } = useNetworkStatus(); // <-- Use the new status object

  // Pre-warm (only run if we transition from WAKING_UP to ONLINE/OFFLINE)
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
    } else if (networkStatus === STATUS.ONLINE) {
      // Only ping if we confirmed we are ONLINE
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

  // Check if we need to show the full overlay
  const showOverlay =
    networkStatus === STATUS.OFFLINE || networkStatus === STATUS.WAKING_UP;

  return (
    <div className="App">
      {/* Show overlay if OFFLINE or WAKING_UP */}
      {showOverlay && <OfflineBanner status={networkStatus} />}

      {/* Existing conditional rendering for Auth/Home */}
      {token ? (
        <Home isReachable={networkStatus !== STATUS.OFFLINE} /> // Pass status to Home
      ) : (
        <Auth onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;
