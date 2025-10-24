import React, { useState, useRef, useEffect } from "react"; // Added useEffect for cleanup
import axios from "axios";
import "./Auth.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// --- Email regex for client-side validation ---
const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-]{2,}$/;

function Auth({ onLoginSuccess, isReachable, isServerWaking }) {
  // State for the form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // State for messages from the server
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // --- Loading State ---
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Logging in...");

  // A timer to track long waits (for cold starts)
  const coldStartTimer = useRef(null);

  // --- Cleanup effect for timers ---
  useEffect(() => {
    // This function runs when the component unmounts
    return () => {
      clearTimeout(coldStartTimer.current);
    };
  }, []); // Empty dependency array means it runs only on unmount

  // Function to clear messages
  const clearMessages = () => {
    setMessage("");
    setError("");
    setEmailError("");
    setPasswordError("");
  };

  // --- Email Validation Function ---
  const validateEmail = (value) => {
    if (!value) {
      setEmailError("Email is required."); // Error if empty
    } else if (!emailRegex.test(value)) {
      setEmailError("Invalid email format."); // Error if format is wrong
    } else {
      setEmailError(""); // Clear error if valid
    }
  };

  // --- Password Validation Function ---
  const validatePassword = (value) => {
    if (!value) {
      setPasswordError("Password is required.");
    } else if (value.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
    } else if (!/\d/.test(value) || !/[a-zA-Z]/.test(value)) {
      // Check if password contains at least one digit (\d) AND one letter ([a-zA-Z])
      setPasswordError("Password must contain both letters and numbers.");
    } else {
      setPasswordError(""); // Clear error if all checks pass
    }
  };

  // --- Register Function ---
  const handleRegister = async (e) => {
    e.preventDefault();

    // --- NEW: Check reachability first ---
    if (!isReachable) {
      setError("Cannot register. Please check your network connection.");
      return;
    }

    // --- Validation first ---
    validateEmail(email);
    validatePassword(password);
    if (emailError || passwordError) {
      return; // Stop if email/password is invalid
    }

    clearMessages(); // Clear messages
    setIsLoading(true); // Start loading only if validation passed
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
      setError(""); // Clear potential previous error
      setMessage(response.data.message);
    } catch (err) {
      setMessage(""); // Clear potential success message if error occurred
      if (err.response && err.response.data) {
        setError(err.response.data.error);
      } else {
        /* Assume network or other generic error if no response data
           Check if the browser thinks it's offline for a more specific message */
        if (!navigator.onLine) {
          setError("Registration failed. You seem to be offline.");
        } else {
          setError("Registration failed. Please try again later.");
        }
      }
    } finally {
      clearTimeout(coldStartTimer.current); // Stop the timer
      setIsLoading(false); // Stop loading regardless of success/fail
    }
  };

  // --- Login Function ---
  const handleLogin = async (e) => {
    e.preventDefault();

    // --- Check reachability first ---
    if (!isReachable) {
      setError("Cannot login. Please check your network connection.");
      return;
    }

    // --- Validation first ---
    validateEmail(email);
    validatePassword(password);
    if (emailError || passwordError) {
      return; // Stop if email/password is invalid
    }
    clearMessages(); // Clear messages
    setIsLoading(true); // Start loading only if validation passed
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

      setError(""); // Clear potential previous error before calling success
      // Call the function from App.jsx to log the user in
      onLoginSuccess(response.data.access_token);
      // No need to setIsLoading(false) here on success as component unmounts
    } catch (err) {
      setMessage(""); // Clear potential success message if error occurred
      if (err.response && err.response.data) {
        setError(err.response.data.error);
      } else {
        /* Assume network or other generic error if no response data
           Check if the browser thinks it's offline for a more specific message */
        if (!navigator.onLine) {
          setError("Login failed. You seem to be offline.");
        } else {
          setError("Login failed. Please try again later.");
        }
      }
      // Stop loading ONLY if login fails (as component doesn't unmount)
      setIsLoading(false);
      clearTimeout(coldStartTimer.current); // Stop the timer
    }
    /* Note: We don't set isLoading(false) on SUCCESS,
       because the component will unmount anyway. */
  };

  // Determine if the form should be disabled
  const isDisabled = isLoading || isServerWaking || !isReachable;

  return (
    <div className="auth-container">
      <form className="auth-form">
        <h2>LiftLog Auth</h2>

        {/* Display waking message if applicable, but only if not fully offline */}
        {isServerWaking && isReachable && !isLoading && (
          <p className="waking-message">Connecting to server...</p>
        )}

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(""); // Clear general error on typing
              validateEmail(e.target.value);
            }}
            placeholder="you@example.com"
            disabled={isDisabled} // Use combined disabled state
          />
          {emailError && <p className="validation-error">{emailError}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(""); // Clear general error on typing
              validatePassword(e.target.value);
            }}
            placeholder="Your password"
            disabled={isDisabled} // Use combined disabled state
          />
          {passwordError && <p className="validation-error">{passwordError}</p>}
        </div>

        <div className="button-group">
          <button
            type="submit"
            onClick={handleLogin}
            disabled={isDisabled} // Use combined disabled state
          >
            {/* Show loading message OR default text */}
            {isLoading ? loadingMessage : "Login"}
          </button>

          <button
            type="button"
            onClick={handleRegister}
            className="secondary"
            disabled={isDisabled} // Use combined disabled state
          >
            {/* Show loading message OR default text */}
            {isLoading ? loadingMessage : "Register"}
          </button>
        </div>

        {/* Display loading, success, or error messages (adjust conditions) */}
        {isLoading && <p className="loading-message">{loadingMessage}</p>}
        {!isLoading && !isServerWaking && message && (
          <p className="success-message">{message}</p>
        )}
        {!isLoading && !isServerWaking && error && (
          <p className="error-message">{error}</p>
        )}
      </form>
    </div>
  );
}

export default Auth;
