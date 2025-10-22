import React, { useState } from "react";
import axios from "axios";
import "./Auth.css";

// Get the API URL from the environment (we'll set this up later)
// For now, it falls back to our local server
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function Auth() {
  // State for the form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // State for messages from the server
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Function to clear messages
  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  // --- Register Function ---
  const handleRegister = async (e) => {
    e.preventDefault(); // Prevent form from refreshing the page
    clearMessages();

    try {
      // Send POST request to our register endpoint
      const response = await axios.post(`${API_BASE_URL}/api/register`, {
        email: email,
        password: password,
      });
      setMessage(response.data.message); // Show success message
    } catch (err) {
      // Handle errors (like "Email already exists")
      if (err.response && err.response.data) {
        setError(err.response.data.error);
      } else {
        setError("Registration failed. Please try again.");
      }
    }
  };

  // --- Login Function ---
  const handleLogin = async (e) => {
    e.preventDefault();
    clearMessages();

    try {
      // Send POST request to our login endpoint
      const response = await axios.post(`${API_BASE_URL}/api/login`, {
        email: email,
        password: password,
      });

      // We received a token, now we save it in the browser
      localStorage.setItem("token", response.data.access_token);

      setMessage("Login successful! Token saved.");
      // In a real app, we would redirect the user here
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.error);
      } else {
        setError("Login failed. Please try again.");
      }
    }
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
          />
        </div>

        <div className="button-group">
          <button type="submit" onClick={handleLogin}>
            Login
          </button>
          <button type="button" onClick={handleRegister} className="secondary">
            Register
          </button>
        </div>

        {/* Display success or error messages */}
        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
}

export default Auth;
