import React, { useState, useEffect } from "react";
import axios from "axios";

// Get the API URL from the environment
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Home() {
  // --- State for loading/error ---
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Start in loading state

  // --- State for exercises ---
  const [exercises, setExercises] = useState([]);
  const [newExerciseName, setNewExerciseName] = useState("");

  // --- Fetch exercises when the component mounts ---
  useEffect(() => {
    const fetchExercises = async () => {
      setIsLoading(true);
      setError(""); // Clear previous errors
      try {
        // Get the token from localStorage
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("User not authenticated");
        }

        // Make the GET request to the protected endpoint
        const response = await axios.get(`${API_BASE_URL}/api/exercises`, {
          headers: {
            // Include the token in the Authorization header
            Authorization: `Bearer ${token}`,
          },
        });
        setExercises(response.data); // Update state with the fetched exercises
      } catch (err) {
        console.error("Error fetching exercises:", err);
        if (err.response && err.response.status === 401) {
          setError("Session expired. Please log out and log back in.");
          // --- Force logout ---
          localStorage.removeItem("token");
          window.location.reload();
        } else if (err.message === "Network Error" || !navigator.onLine) {
          setError("Failed to fetch exercises. Check your connection.");
        } else {
          setError("Failed to load exercises.");
        }
        setExercises([]); // Clear exercises on error
      } finally {
        setIsLoading(false); // Stop loading state
      }
    };

    fetchExercises();
  }, []); // Empty array means run only once on mount

  const handleLogout = () => {
    localStorage.removeItem("token");
    // Reload the page to automatically go back to the Auth screen
    window.location.reload();
  };

  // --- Function to handle adding a new exercise ---
  const handleAddExercise = async (e) => {
    e.preventDefault(); // Prevent page refresh
    if (!newExerciseName.trim()) {
      setError("Exercise name cannot be empty.");
      return;
    }
    // Consider adding a loading state here too if needed
    setError(""); // Clear previous errors

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");

      // Send POST request to add the exercise
      const response = await axios.post(
        `${API_BASE_URL}/api/exercises`,
        { name: newExerciseName }, // Request body with the name
        {
          headers: { Authorization: `Bearer ${token}` }, // Auth header
        }
      );

      // Add the new exercise to the list shown on screen immediately
      setExercises(
        [...exercises, response.data].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );
      setNewExerciseName(""); // Clear the input field
    } catch (err) {
      console.error("Error adding exercise:", err);
      if (err.response && err.response.status === 401) {
        setError("Session expired. Please log out and log back in.");
      } else if (err.message === "Network Error" || !navigator.onLine) {
        setError("Failed to add exercise. Check your connection.");
      } else {
        setError("Failed to add exercise.");
      }
    }
  };

  return (
    <div className="home-container">
      <div className="header">
        <h1>LiftLog Dashboard</h1>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>

      <div className="exercises-section">
        <h2>Your Exercises</h2>
        {isLoading && <p>Loading exercises...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isLoading && !error && (
          <ul>
            {exercises.length === 0 ? (
              <p>You haven't added any exercises yet.</p>
            ) : (
              exercises.map((exercise) => (
                <li key={exercise.id}>{exercise.name}</li>
              ))
            )}
          </ul>
        )}
        {/* --- Add Exercise Form --- */}
        <form onSubmit={handleAddExercise} className="add-exercise-form">
          <input
            type="text"
            value={newExerciseName}
            onChange={(e) => setNewExerciseName(e.target.value)}
            placeholder="New exercise name (e.g., Bench Press)"
          />
          <button type="submit">Add Exercise</button>
        </form>
      </div>
      {/* We will add the "Add Exercise" form here later */}
    </div>
  );
}

export default Home;
