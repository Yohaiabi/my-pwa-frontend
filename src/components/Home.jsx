import React from "react";

function Home() {
  const handleLogout = () => {
    // Remove the token from storage
    localStorage.removeItem("token");

    // Reload the page to automatically go back to the Auth screen
    window.location.reload();
  };

  return (
    <div className="home-container">
      <h1>Welcome to LiftLog!</h1>
      <p>This is your dashboard. You are logged in.</p>

      <button onClick={handleLogout} className="logout-button">
        Logout
      </button>
    </div>
  );
}

export default Home;
