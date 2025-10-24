// src/App.jsx

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import Auth from "./components/Auth";
import Home from "./components/Home";
import { useNetworkStatus } from "./contexts/NetworkStatusContext"; // Import the Network hook

// Define the API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

// --- Banner Component ---
const OfflineBanner = () => (
  <div className="offline-banner">
    You are currently offline. Some features may be unavailable.
  </div>
);

function App() {
  const [token, setToken] = useState(null);
  const { isOnline } = useNetworkStatus(); // Use the Network hook

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
    } else if (isOnline) {
      // Only pre-warm if online
      axios
        .get(`${API_BASE_URL}/api/test`)
        .then(() => console.log("Server pre-warm ping sent."))
        .catch((err) => console.error("Server pre-warm failed:", err.message));
    }
  }, [isOnline]); // isOnline dependency

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  return (
    <div className="App">
      {/* --- Conditionally render the banner --- */}
      {!isOnline && <OfflineBanner />}

      {/* Conditionally render Auth/Home */}
      {token ? <Home /> : <Auth onLoginSuccess={handleLoginSuccess} />}
    </div>
  );
}

export default App;
