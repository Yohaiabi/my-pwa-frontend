import React from "react";
import "./App.css"; // We'll keep the main app CSS for background color etc.
import Auth from "./components/Auth"; // Import our new Auth component

function App() {
  // For now, we just display the Auth component
  return (
    <div className="App">
      <Auth />
    </div>
  );
}

export default App;
