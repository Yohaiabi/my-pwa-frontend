import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import Auth from "./components/Auth";
import Home from "./components/Home";
import WorkoutPlanPage from "./components/WorkoutPlanPage";
import ExerciseDetailsPage from "./components/ExerciseDetailsPage";
import { useNetworkStatus } from "./contexts/NetworkStatusContext";
import {
  getToken,
  setToken as storeToken,
  clearToken,
  setUnauthorizedHandler,
} from "./api";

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
  const [token, setToken] = useState(getToken()); // Initialize from localStorage
  // Shown on the login page after the API rejected an expired/invalid token
  const [sessionNotice, setSessionNotice] = useState("");
  // Get all needed values from the context
  const { networkStatus, isReachable, STATUS } = useNetworkStatus();

  // Variable to check if server is potentially slow/waking
  const isServerWaking = networkStatus === STATUS.WAKING_UP;
  // Variable to check if completely offline
  const isOffline = networkStatus === STATUS.OFFLINE;

  // Any 401 from the API (token expired) logs the user out from one place,
  // whichever page they were on.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setSessionNotice("Your session expired. Please log in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const handleLoginSuccess = (newToken) => {
    storeToken(newToken);
    setSessionNotice("");
    setToken(newToken);
  };

  const handleLogout = () => {
    clearToken();
    setSessionNotice("");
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
                  notice={sessionNotice}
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
            <Route
              path="/plan/:planId/exercise/:exerciseId"
              element={
                <ExerciseDetailsPage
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
