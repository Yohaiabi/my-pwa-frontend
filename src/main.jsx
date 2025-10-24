import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { NetworkStatusProvider } from "./contexts/NetworkStatusContext"; // Import the Provider

createRoot(document.getElementById("root")).render(
  // StrictMode should be the outermost wrapper if used
  <StrictMode>
    {/* NetworkStatusProvider wraps the App component */}
    <NetworkStatusProvider>
      <App />
    </NetworkStatusProvider>
  </StrictMode>
);
