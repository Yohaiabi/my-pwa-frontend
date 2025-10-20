import { useState } from "react";
import axios from "axios"; // Import axios
import "./App.css";

// Define the base URL for the Flask API
// This is the address where thebackend (Flask) is running locally
const API_BASE_URL = "https://my-pwa-backend-chdz.onrender.com";

function App() {
  // State variables to store the messages from the backend
  const [apiMessage, setApiMessage] = useState("");
  const [dbMessage, setDbMessage] = useState("");
  const [error, setError] = useState("");

  // Function to test the /api/test endpoint
  const testApiConnection = async () => {
    try {
      // Make a GET request to the Flask server
      const response = await axios.get(`${API_BASE_URL}/api/test`);
      setApiMessage(response.data.message); // Store the success message
      setError(""); // Clear any previous errors
    } catch (err) {
      console.error("Error testing API:", err);
      setError("Failed to connect to /api/test. Is the Flask server running?");
      setApiMessage(""); // Clear any previous message
    }
  };

  // Function to test the /api/db-test endpoint
  const testDbConnection = async () => {
    try {
      // Make a GET request to the Flask server's DB endpoint
      const response = await axios.get(`${API_BASE_URL}/api/db-test`);
      setDbMessage(response.data.message); // Store the success message
      setError(""); // Clear any previous errors
    } catch (err) {
      console.error("Error testing DB:", err);
      // This error can happen if Flask is down OR if Flask can't reach Neon
      setError(
        "Failed to connect to /api/db-test. Is the Flask server running AND can it reach Neon?"
      );
      setDbMessage(""); // Clear any previous message
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>PWA Test Panel</h1>
        <div className="card">
          {/* Button to test the basic API */}
          <button onClick={testApiConnection}>1. Test API Connection</button>
          {/* Display the result from the API test */}
          {apiMessage && <p className="success">Success: {apiMessage}</p>}
        </div>

        <div className="card">
          {/* Button to test the database connection */}
          <button onClick={testDbConnection}>
            2. Test Database Connection
          </button>
          {/* Display the result from the DB test */}
          {dbMessage && <p className="success">Success: {dbMessage}</p>}
        </div>

        {/* Display any error messages */}
        {error && <p className="error">{error}</p>}
      </header>
    </div>
  );
}

export default App;
