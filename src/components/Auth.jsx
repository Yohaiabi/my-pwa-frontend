import { useState, useRef, useEffect } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { authApi, getErrorMessage } from "../api";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
import "./Auth.css";

// --- Email regex for client-side validation (same rule as the server) ---
const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-]{2,}$/;

// Pure validators: return the error text, or "" when valid.
// Keeping them pure lets submit handlers use the result immediately instead
// of reading state that only updates on the next render.
const getEmailError = (value) => {
  if (!value) return "Email is required.";
  if (!emailRegex.test(value)) return "Invalid email format.";
  return "";
};

const getPasswordError = (value) => {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters long.";
  if (!/\d/.test(value) || !/[a-zA-Z]/.test(value)) {
    return "Password must contain both letters and numbers.";
  }
  return "";
};

function Auth({ onLoginSuccess, isReachable, isServerWaking, notice }) {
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
    return () => {
      clearTimeout(coldStartTimer.current);
    };
  }, []);

  // Function to clear messages
  const clearMessages = () => {
    setMessage("");
    setError("");
    setEmailError("");
    setPasswordError("");
  };

  // Runs both validators, shows their messages, and reports whether the form is valid.
  const validateForm = () => {
    const emailMsg = getEmailError(email);
    const passwordMsg = getPasswordError(password);
    setEmailError(emailMsg);
    setPasswordError(passwordMsg);
    return !emailMsg && !passwordMsg;
  };

  // Shared wrapper: reachability check, validation, loading state and cold-start message.
  const submit = async ({ action, loadingText, onSuccess, failText }) => {
    if (!isReachable) {
      setError(`Cannot ${action}. Please check your network connection.`);
      return;
    }
    if (!validateForm()) return;

    clearMessages();
    setIsLoading(true);
    setLoadingMessage(loadingText);
    coldStartTimer.current = setTimeout(() => {
      setLoadingMessage("Waking up the server, please wait...");
    }, 3000);

    try {
      const response =
        action === "login"
          ? await authApi.login(email, password)
          : await authApi.register(email, password);
      onSuccess(response);
    } catch (err) {
      setMessage("");
      setError(getErrorMessage(err, failText));
    } finally {
      clearTimeout(coldStartTimer.current);
      setIsLoading(false);
    }
  };

  // --- Register Function ---
  const handleRegister = (e) => {
    e.preventDefault();
    submit({
      action: "register",
      loadingText: "Registering...",
      failText: "Registration failed. Please try again later.",
      onSuccess: (response) => setMessage(response.data.message),
    });
  };

  // --- Login Function (form submit, so Enter logs in) ---
  const handleLogin = (e) => {
    e.preventDefault();
    submit({
      action: "login",
      loadingText: "Logging in...",
      failText: "Login failed. Please try again later.",
      onSuccess: (response) => onLoginSuccess(response.data.access_token),
    });
  };

  // --- Sign in with Google: the button gives us a Google ID token, the API
  // verifies it and answers with our own JWT, like a normal login.
  const handleGoogleSuccess = async ({ credential }) => {
    if (!isReachable) {
      setError("Cannot sign in. Please check your network connection.");
      return;
    }
    clearMessages();
    setIsLoading(true);
    setLoadingMessage("Signing in with Google...");
    coldStartTimer.current = setTimeout(() => {
      setLoadingMessage("Waking up the server, please wait...");
    }, 3000);
    try {
      const response = await authApi.google(credential);
      onLoginSuccess(response.data.access_token);
    } catch (err) {
      setError(getErrorMessage(err, "Google sign-in failed. Please try again."));
    } finally {
      clearTimeout(coldStartTimer.current);
      setIsLoading(false);
    }
  };

  // Determine if the form should be disabled
  const isDisabled = isLoading || isServerWaking || !isReachable;

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleLogin}>
        <h2>LiftLog Auth</h2>

        {notice && !isLoading && <p className="error-message">{notice}</p>}

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
              setEmailError(getEmailError(e.target.value));
            }}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isDisabled}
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
              setError("");
              setPasswordError(getPasswordError(e.target.value));
            }}
            placeholder="Your password"
            autoComplete="current-password"
            disabled={isDisabled}
          />
          {passwordError && <p className="validation-error">{passwordError}</p>}
        </div>

        <div className="button-group">
          <button type="submit" disabled={isDisabled}>
            Login
          </button>

          <button
            type="button"
            onClick={handleRegister}
            className="secondary"
            disabled={isDisabled}
          >
            Register
          </button>
        </div>

        {GOOGLE_CLIENT_ID && (
          <>
            <div className="auth-divider">or</div>
            <div className="google-button">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google sign-in failed. Please try again.")}
                theme="filled_black"
                shape="pill"
                text="continue_with"
                width="300"
              />
            </div>
          </>
        )}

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
