import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom"; // Import the router
import "./index.css";
import App from "./App.jsx";
import { NetworkStatusProvider } from "./contexts/NetworkStatusContext"; // Import the Provider

createRoot(document.getElementById("root")).render(
  // StrictMode should be the outermost wrapper if used
  <StrictMode>
    {/* Wrap the entire app in BrowserRouter */}
    <BrowserRouter>
      {/* NetworkStatusProvider wraps the App component */}
      <NetworkStatusProvider>
        <App />
      </NetworkStatusProvider>
    </BrowserRouter>
  </StrictMode>
);
