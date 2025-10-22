import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";
import Auth from "./components/Auth";
import Home from "./components/Home";

// Define the API URL (needed for the pre-warm ping)
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function App() {
  // State to track if the user is authenticated
  const [token, setToken] = useState(null);

  // This effect runs once when the app loads
  useEffect(() => {
    // Check if a token is saved in localStorage
    const storedToken = localStorage.getItem("token");

    if (storedToken) {
      setToken(storedToken);
    } else {
      // --- Pre-warm the server ---
      /* If the user is not logged in, send a "ping" to wake up the server
       while they are typing their credentials.
       We don't need to do anything with the response.
       */
      axios
        .get(`${API_BASE_URL}/api/test`)
        .then(() => console.log("Server pre-warm ping sent."))
        .catch((err) => console.error("Server pre-warm failed:", err.message));
    }
  }, []); // The empty array [] means this runs only once on mount

  /* This function will be passed down to the Auth component
   so it can update the state *after* a successful login.
   */
  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  // --- Conditional Rendering ---
  return (
    <div className="App">
      {token ? <Home /> : <Auth onLoginSuccess={handleLoginSuccess} />}
    </div>
  );
}

export default App;
