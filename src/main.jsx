import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom"; // Import the router
import "./index.css";
import App from "./App.jsx";
import { NetworkStatusProvider } from "./contexts/NetworkStatusContext"; // Import the Provider
import { GoogleOAuthProvider } from "@react-oauth/google";

// Sign in with Google is optional: without VITE_GOOGLE_CLIENT_ID the Google
// script is not loaded and the login form shows email/password only.
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
const withGoogle = (node) =>
  GOOGLE_CLIENT_ID ? (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{node}</GoogleOAuthProvider>
  ) : (
    node
  );

// iOS ignores user-scalable=no; this blocks pinch zoom. Double-tap zoom is
// handled by `touch-action: manipulation` in index.css. (A touchend-based
// double-tap guard was tried and swallowed real taps on buttons when the
// keyboard was closing, so "Save Changes" did nothing on iPhone.)
document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });

createRoot(document.getElementById("root")).render(
  // StrictMode should be the outermost wrapper if used
  <StrictMode>
    {/* Wrap the entire app in BrowserRouter */}
    <BrowserRouter>
      {/* NetworkStatusProvider wraps the App component */}
      <NetworkStatusProvider>
        {withGoogle(<App />)}
      </NetworkStatusProvider>
    </BrowserRouter>
  </StrictMode>
);
