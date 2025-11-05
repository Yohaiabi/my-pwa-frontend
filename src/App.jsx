import React, { useState, useEffect } from "react";
import axios from "axios";
import { Routes, Route, Navigate } from "react-router-dom"; // Import routing components
import "./App.css";
import Auth from "./components/Auth";
import Home from "./components/Home";
import WorkoutPlanPage from "./components/WorkoutPlanPage"; // Import the new page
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
  const [token, setToken] = useState(localStorage.getItem("token")); // Initialize from localStorage
  // Get all needed values from the context
  const { networkStatus, isReachable, STATUS } = useNetworkStatus();

  // Variable to check if server is potentially slow/waking
  const isServerWaking = networkStatus === STATUS.WAKING_UP;
  // Variable to check if completely offline
  const isOffline = networkStatus === STATUS.OFFLINE;

  // Pre-warm effect
  useEffect(() => {
    // This effect now only handles pre-warm, token is managed separately
    const storedToken = localStorage.getItem("token");
    if (!storedToken && networkStatus === STATUS.ONLINE) {
      // Only ping if not logged in and confirmed online
      axios
        .get(`${API_BASE_URL}/api/test`)
        .then(() => console.log("Server pre-warm ping sent."))
        .catch((err) => console.error("Server pre-warm failed:", err.message));
    }
  }, [networkStatus, STATUS.ONLINE]); // Re-run if network status changes

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    // No reload needed, router will handle the change
  };

  return (
    <div className="App">
      {/* Show full overlay ONLY when OFFLINE */}
      {isOffline && <OfflineBanner />}

      {/* Show Waking banner if WAKING_UP and not already OFFLINE */}
      {isServerWaking && !isOffline && <WakingBanner />}

      {/* --- Routing Logic --- */}
      <Routes>
        {!token ? (
          /* --- Logged-Out Routes --- */
          <>
            <Route
              path="/login"
              element={
                <Auth
                  onLoginSuccess={handleLoginSuccess}
                  isReachable={isReachable}
                  isServerWaking={isServerWaking}
                />
              }
            />
            {/* Any other path redirects to /login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          /* --- Logged-In (Protected) Routes --- */
          <>
            <Route
              path="/"
              element={
                <Home
                  isReachable={isReachable}
                  isServerWaking={isServerWaking}
                  onLogout={handleLogout} // Pass logout handler to Home
                />
              }
            />
            <Route
              path="/plan/:planId"
              element={
                <WorkoutPlanPage
                  isReachable={isReachable}
                  isServerWaking={isServerWaking}
                />
              }
            />
            {/* Any unknown path (or /login) redirects to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </div>
  );
}

export default App;
