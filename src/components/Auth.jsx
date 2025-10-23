import React, { useState, useRef } from "react";
import axios from "axios";
import "./Auth.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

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
    setIsLoading(true);
    setLoadingMessage("Registering...");

    coldStartTimer.current = setTimeout(() => {
      setLoadingMessage("Waking up the server, please wait...");
    }, 3000);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/register`, {
        email: email,
        password: password,
      });
      setMessage(response.data.message); // Set success message ONLY if try block succeeds
      setError(""); // Clear any previous error
    } catch (err) {
      setMessage(""); // Clear potential success message if error occurred
      if (err.response && err.response.data) {
        // Error from our server (e.g., "Email already exists")
        setError(err.response.data.error);
      } else if (
        err.message === "Network Error" ||
        !navigator.onLine ||
        (!err.response && err.request)
      ) {
        // --- Triple check for network error ---
        setError("Registration failed. Please check your connection.");
      } else {
        // Other unexpected error
        setError("Registration failed. Please try again.");
      }
    } finally {
      clearTimeout(coldStartTimer.current);
      setIsLoading(false);
    }
  };

  // --- Login Function ---
  const handleLogin = async (e) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);
    setLoadingMessage("Logging in...");

    coldStartTimer.current = setTimeout(() => {
      setLoadingMessage("Waking up the server, please wait...");
    }, 3000);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/login`, {
        email: email,
        password: password,
      });
      // Clear potential error before calling success handler
      setError("");
      onLoginSuccess(response.data.access_token);
      // No need to setMessage or setIsLoading(false) here, component will unmount
    } catch (err) {
      setMessage(""); // Clear potential success message if error occurred
      if (err.response && err.response.data) {
        // Error from our server (e.g., "Invalid email or password")
        setError(err.response.data.error);
      } else if (
        err.message === "Network Error" ||
        !navigator.onLine ||
        (!err.response && err.request)
      ) {
        // --- Triple check for network error ---
        setError("You are offline. Please check your connection.");
      } else {
        // Other unexpected error
        setError("Login failed. Please try again later.");
      }
      // Ensure loading stops AFTER error is set
      clearTimeout(coldStartTimer.current);
      setIsLoading(false);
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
            disabled={isLoading}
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
            disabled={isLoading}
          />
        </div>

        <div className="button-group">
          <button type="submit" onClick={handleLogin} disabled={isLoading}>
            Login
          </button>

          <button
            type="button"
            onClick={handleRegister}
            className="secondary"
            disabled={isLoading}
          >
            Register
          </button>
        </div>

        {/* Display loading, success, or error messages */}
        {isLoading && <p className="loading-message">{loadingMessage}</p>}
        {!isLoading && message && <p className="success-message">{message}</p>}
        {!isLoading && error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
}

export default Auth;
