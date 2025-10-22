import React, { useState, useEffect } from "react";
import "./App.css";
import Auth from "./components/Auth"; // Import the Auth component
import Home from "./components/Home"; // Import the new Home component

function App() {
  // State to track if the user is authenticated
  const [token, setToken] = useState(null);

  // This effect runs once when the app loads
  useEffect(() => {
    // Check if a token is saved in localStorage
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
    }
  }, []); // The empty array [] means this runs only once on mount

  // This function will be passed down to the Auth component
  // so it can update the state *after* a successful login.
  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  // --- Conditional Rendering ---
  // This is the core logic:
  // If there is a token, show the Home component.
  // Otherwise, show the Auth component.
  return (
    <div className="App">
      {token ? <Home /> : <Auth onLoginSuccess={handleLoginSuccess} />}
    </div>
  );
}

export default App;
