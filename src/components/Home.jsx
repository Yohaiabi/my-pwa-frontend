import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Home.css";

// Get the API URL from the environment
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Home({ isReachable, isServerWaking }) {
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
          // localStorage.removeItem("token");
          // window.location.reload();
        } else {
          // Simplified general error handling for fetch
          setError("Failed to load exercises. Please try again.");
        }
      } finally {
        setIsLoading(false); // Stop loading state
      }
    };

    // Only fetch if the server might be reachable
    if (isReachable || isServerWaking) {
      fetchExercises();
    } else {
      setError("Cannot load exercises. You are offline.");
      setIsLoading(false); // Ensure loading stops if offline from start
    }
  }, [isReachable, isServerWaking]); // Re-run if reachability changes

  const handleLogout = () => {
    localStorage.removeItem("token");
    // Reload the page to automatically go back to the Auth screen
    window.location.reload();
  };

  // --- Function to handle adding a new exercise ---
  const handleAddExercise = async (e) => {
    e.preventDefault();

    // --- Check reachability first ---
    if (!isReachable) {
      setError("Cannot add exercise while offline or server is waking up.");
      return;
    }
    // --- Check if input is empty ---
    if (!newExerciseName.trim()) {
      setError("Exercise name cannot be empty.");
      return;
    }

    setError(""); // Clear previous errors BEFORE making the request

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

      /* Add the new exercise to the list shown on screen immediately
         Make sure to handle potential duplicates visually if needed, though DB prevents it */
      setExercises(
        [...exercises, response.data].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );
      setNewExerciseName(""); // Clear the input field
    } catch (err) {
      console.error("Error adding exercise:", err);
      // Check for specific server errors first
      let errorMessage = "Failed to add exercise. Please try again."; // Default message
      if (err.response && err.response.status === 409) {
        // Specific error for duplicate exercise name
        errorMessage = err.response.data.error;
      } else if (err.response && err.response.status === 401) {
        // Handle unauthorized error (e.g., expired token)
        errorMessage = "Session expired. Please log out and log back in.";
        // Force logout on auth error during add
        localStorage.removeItem("token");
        window.location.reload();
      }
      setError(errorMessage);
      // *** Ensure setExercises is NOT called here on error ***
    }
  };

  // --- Function to handle deleting an exercise ---
  const handleDeleteExercise = async (exerciseId) => {
    if (!window.confirm(`Are you sure you want to delete this exercise?`)) {
      return;
    }

    // --- Check reachability first ---
    if (!isReachable) {
      setError("Cannot delete exercise while offline or server is waking up.");
      return;
    }

    setError(""); // Clear previous errors

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");

      // Send DELETE request to the specific exercise endpoint
      await axios.delete(`${API_BASE_URL}/api/exercises/${exerciseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Remove the exercise from the list shown on screen immediately
      setExercises(exercises.filter((ex) => ex.id !== exerciseId));
    } catch (err) {
      console.error("Error deleting exercise:", err);
      // Check for specific server errors first
      let errorMessage = "Failed to delete exercise. Please try again."; // Default message
      if (err.response && err.response.status === 401) {
        errorMessage = "Session expired. Please log out and log back in.";
        // Force logout on auth error during delete
        localStorage.removeItem("token");
        window.location.reload();
      } else if (err.response && err.response.status === 404) {
        errorMessage = "Exercise not found or already deleted.";
        // Remove from list if server says not found
        setExercises(exercises.filter((ex) => ex.id !== exerciseId)); // Sync UI if 404
      }
      setError(errorMessage);
    }
  };

  // Determine if inputs/buttons should be disabled
  const isDisabled = isServerWaking || !isReachable;

  return (
    <div className="home-container">
      <div className="header">
        <h1>LiftLog Dashboard</h1>
        <button
          onClick={handleLogout}
          className="logout-button"
          disabled={isDisabled} // Disabled condition
        >
          Logout
        </button>
      </div>

      {/* Display Waking message OR the main content */}
      {isServerWaking ? (
        <p className="waking-message">Connecting to server...</p> // Display waking message prominently
      ) : (
        <div className="exercises-section">
          <h2>Your Exercises</h2>
          {/* Display loading indicator OR the list/empty message */}
          {isLoading ? (
            <p>Loading exercises...</p>
          ) : (
            <>
              {/* Display general errors first, if any */}
              {error && <p className="error-message">{error}</p>}

              <ul>
                {/* Show the 'no exercises' message if the list is empty AND there is no loading or general error */}
                {exercises.length === 0 && !error ? (
                  <p>You haven't added any exercises yet.</p>
                ) : (
                  exercises.map((exercise) => (
                    <li key={exercise.id}>
                      <span>{exercise.name}</span>
                      <button
                        onClick={() => handleDeleteExercise(exercise.id)}
                        className="delete-button"
                        disabled={isDisabled} // Disabled condition
                      >
                        Delete
                      </button>
                    </li>
                  ))
                )}
              </ul>

              {/* Form section */}
              <form onSubmit={handleAddExercise} className="add-exercise-form">
                <input
                  type="text"
                  value={newExerciseName}
                  onChange={(e) => setNewExerciseName(e.target.value)}
                  placeholder="New exercise name"
                  disabled={isDisabled} // Disabled condition
                />
                <button
                  type="submit"
                  disabled={isDisabled} // Disabled condition
                >
                  Add Exercise
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Home;
