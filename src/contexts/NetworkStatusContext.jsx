import React, { createContext, useState, useEffect, useContext } from "react";

// Create the context with a default value
const NetworkStatusContext = createContext({
  isOnline: navigator.onLine, // Initial state based on browser's knowledge
});

// Create the Provider component
export const NetworkStatusProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Event listener for when the browser detects connection is back
    const handleOnline = () => {
      console.log("Network status: Online"); // Log for debugging
      setIsOnline(true);
    };

    // Event listener for when the browser detects connection is lost
    const handleOffline = () => {
      console.log("Network status: Offline"); // Log for debugging
      setIsOnline(false);
    };

    // Add the event listeners when the component mounts
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Clean up the event listeners when the component unmounts
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []); // Empty dependency array means this runs only once on mount and unmount

  return (
    <NetworkStatusContext.Provider value={{ isOnline }}>
      {children}
    </NetworkStatusContext.Provider>
  );
};

// Create a custom hook for easy access to the context value
export const useNetworkStatus = () => {
  return useContext(NetworkStatusContext);
};
