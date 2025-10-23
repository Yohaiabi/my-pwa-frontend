import React, { useState, useRef } from "react";
import axios from "axios";
import "./Auth.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function Auth({ onLoginSuccess }) {
  // State for the form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // State for messages from the server
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // --- Loading State ---
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Logging in...");

  // A timer to track long waits (for cold starts)
  const coldStartTimer = useRef(null);

  // Function to clear messages
  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  // --- Register Function ---
  const handleRegister = async (e) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true); // Start loading
    setLoadingMessage("Registering..."); // Set initial message

    // Start the timer for cold start
    coldStartTimer.current = setTimeout(() => {
      setLoadingMessage("Waking up the server, please wait...");
    }, 3000); // 3 seconds

    try {
      const response = await axios.post(`${API_BASE_URL}/api/register`, {
        email: email,
        password: password,
      });
      setMessage(response.data.message);
    } catch (err) {
      if (err.response && err.response.data) {
        // Error from our server (e.g., "Email already exists")
        setError(err.response.data.error);
      } else if (err.message === "Network Error") {
        // Network failure
        setError("Registeraion failed. Please check your connection.");
      } else {
        // Other errors
        setError("Registration failed. Please try again.");
      }
    } finally {
      clearTimeout(coldStartTimer.current); // Stop the timer
      setIsLoading(false); // Stop loading
    }
  };

  // --- Login Function ---
  const handleLogin = async (e) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true); // Start loading
    setLoadingMessage("Logging in..."); // Set initial message

    // Start the timer for cold start
    coldStartTimer.current = setTimeout(() => {
      setLoadingMessage("Waking up the server, please wait...");
    }, 3000); // 3 seconds

    try {
      const response = await axios.post(`${API_BASE_URL}/api/login`, {
        email: email,
        password: password,
      });

      // Call the function from App.jsx to log the user in
      onLoginSuccess(response.data.access_token);
    } catch (err) {
      if (err.response && err.response.data) {
        // Error from our server (e.g., "Email already exists")
        setError(err.response.data.error);
      } else if (err.message === "Network Error") {
        // Network failure
        setError("You are offline. Please check your connection.");
      } else {
        // Other errors
        setError("Login failed. Please try again later.");
      }
      setIsLoading(false); // Stop loading ONLY if login fails
      clearTimeout(coldStartTimer.current); // Stop the timer
    }
    /* Note: We don't set isLoading(false) on SUCCESS,
    because the component will unmount anyway. */
  };

  return (
    <div className="auth-container">
      <form className="auth-form">
        <h2>LiftLog Auth</h2>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={isLoading} // Disable input when loading
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            disabled={isLoading} // Disable input when loading
          />
        </div>

        <div className="button-group">
          <button
            type="submit"
            onClick={handleLogin}
            disabled={isLoading} // Disable button when loading
          >
            Login
          </button>

          <button
            type="button"
            onClick={handleRegister}
            className="secondary"
            disabled={isLoading} // Disable button when loading
          >
            Register
          </button>
        </div>

        {/* Show messages only when NOT loading */}
        {/* Display loading, success, or error messages */}
        {isLoading && <p className="loading-message">{loadingMessage}</p>}
        {!isLoading && message && <p className="success-message">{message}</p>}
        {!isLoading && error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
}

export default Auth;
