import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import "./WorkoutPlanPage.css";

// Added API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function WorkoutPlanPage({ isReachable, isServerWaking }) {
  const { planId } = useParams();

  // --- State ---
  const [planDetails, setPlanDetails] = useState(null); // Will hold {id, name}
  const [exercises, setExercises] = useState([]); // Will hold the list of exercises for this plan
  const [newExerciseName, setNewExerciseName] = useState(""); // Will hold the input value
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  // Track which exercises are expanded (accordion style)
  const [expandedExercises, setExpandedExercises] = useState({});

  // Determine if the form should be disabled
  const isDisabled = isLoading || isServerWaking || !isReachable;

  // --- Fetch data on mount ---
  useEffect(() => {
    const fetchPlanAndExercises = async () => {
      setIsLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("User not authenticated");

        const headers = { Authorization: `Bearer ${token}` };

        // 1. Fetch plan details
        const planResponse = await axios.get(
          `${API_BASE_URL}/api/workout_plans/${planId}`,
          { headers },
        );
        setPlanDetails(planResponse.data);

        // 2. Fetch exercises for this plan (now includes sets, reps, weight)
        const exercisesResponse = await axios.get(
          `${API_BASE_URL}/api/workout_plans/${planId}/exercises`,
          { headers },
        );
        setExercises(exercisesResponse.data);
      } catch (err) {
        console.error("Error fetching data:", err);
        if (
          err.response &&
          (err.response.status === 401 || err.response.status === 404)
        ) {
          setError("Plan not found or session expired.");
        } else {
          setError("Failed to load plan details.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    // Only fetch if the server might be reachable
    if (isReachable || isServerWaking) {
      fetchPlanAndExercises();
    } else {
      setError("Cannot load plan details. You are offline.");
      setIsLoading(false);
    }
  }, [planId, isReachable, isServerWaking]); // Re-run if any of these change

  // Toggle accordion visibility for a specific exercise
  const toggleAccordion = (exerciseId) => {
    setExpandedExercises((prev) => ({
      ...prev,
      [exerciseId]: !prev[exerciseId],
    }));
  };

  // --- Function to handle adding an exercise ---
  const handleAddExercise = async (e) => {
    e.preventDefault();

    if (!isReachable) {
      setError("Cannot add exercise while offline or server is waking up.");
      return;
    }
    if (!newExerciseName.trim()) {
      setError("Exercise name cannot be empty.");
      return;
    }

    setError(""); // Clear previous errors BEFORE making the request

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");

      // Send POST request to add the exercise to the plan
      const response = await axios.post(
        `${API_BASE_URL}/api/workout_plans/${planId}/exercises`,
        { name: newExerciseName },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Add the new exercise to the list with default 0s for the accordion
      setExercises((prev) => [
        ...prev,
        {
          id: response.data.id,
          name: response.data.name,
          sets: 0,
          reps: 0,
          weight: 0,
        },
      ]);
      setNewExerciseName(""); // Clear the input field
    } catch (err) {
      console.error("Error adding exercise:", err);
      let errorMessage = "Failed to add exercise. Please try again.";
      if (err.response && err.response.status === 409) {
        errorMessage = "This exercise is already in the plan."; // Handle duplicates
      } else if (err.response && err.response.status === 401) {
        errorMessage = "Session expired. Please log out and log back in.";
      }
      setError(errorMessage);
    }
  };

  // --- Function to handle removing an exercise ---
  const handleDeleteExercise = async (exerciseId) => {
    if (
      !window.confirm(
        "Are you sure you want to remove this exercise from the plan?",
      )
    ) {
      return;
    }

    if (!isReachable) {
      setError("Cannot remove exercise while offline or server is waking up.");
      return;
    }

    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");

      // Send DELETE request
      await axios.delete(
        `${API_BASE_URL}/api/workout_plans/${planId}/exercises/${exerciseId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Remove the exercise from the list shown on screen immediately
      setExercises(exercises.filter((ex) => ex.id !== exerciseId));
    } catch (err) {
      console.error("Error removing exercise:", err);
      if (err.response && err.response.status === 401) {
        setError("Session expired. Please log out and log back in.");
      } else {
        setError("Failed to remove exercise. Please try again.");
      }
    }
  };

  // --- Function to handle removing all the exercises ---
  const handleClearAllExercises = async () => {
    if (!window.confirm("Remove ALL exercises from this plan?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${API_BASE_URL}/api/workout_plans/${planId}/exercises`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setExercises([]); // Clear UI
    } catch (err) {
      setError("Failed to clear exercises.");
    }
  };

  return (
    <div className="plan-page-container">
      <div className="plan-page-header">
        <h1>
          {isLoading
            ? "Loading..." // Show loading text
            : error
              ? "Error" // Show error text
              : planDetails
                ? planDetails.name // Show the actual plan name
                : "Workout Plan"}
        </h1>
        <div className="header-actions">
          <button
            onClick={handleClearAllExercises}
            className="clear-exercises-btn"
            disabled={isDisabled || exercises.length === 0}
          >
            Clear All
          </button>
          <Link to="/" className="back-button">
            Back &rarr;
          </Link>
        </div>
      </div>

      <div className="plan-details-section">
        {isLoading ? (
          <p>Loading plan details...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : (
          <>
            {/* --- Exercise List --- */}
            <ul>
              {exercises.length === 0 && !error ? (
                <p>No exercises added to this plan yet.</p>
              ) : (
                exercises.map((exercise) => (
                  <li key={exercise.id} className="exercise-item">
                    {/* Main row triggers accordion */}
                    <div
                      className="exercise-main-row"
                      onClick={() => toggleAccordion(exercise.id)}
                    >
                      <span className="exercise-name">
                        {expandedExercises[exercise.id] ? "▼" : "▶"}{" "}
                        {exercise.name}
                      </span>

                      {/* Stop propagation so clicking buttons doesn't close accordion */}
                      <div
                        className="exercise-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link
                          to={`/plan/${planId}/exercise/${exercise.id}`}
                          className="edit-button"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteExercise(exercise.id)}
                          className="delete-button"
                          disabled={isDisabled}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Accordion content */}
                    {expandedExercises[exercise.id] && (
                      <div className="exercise-details-accordion">
                        <p>
                          <strong>Sets:</strong> {exercise.sets} |{" "}
                          <strong>Reps:</strong> {exercise.reps} |{" "}
                          <strong>Weight:</strong> {exercise.weight}
                        </p>
                      </div>
                    )}
                  </li>
                ))
              )}
            </ul>

            {/* --- Add Exercise Form --- */}
            <form onSubmit={handleAddExercise} className="add-exercise-form">
              <input
                type="text"
                value={newExerciseName}
                onChange={(e) => setNewExerciseName(e.target.value)}
                placeholder="Add exercise to this plan"
                disabled={isDisabled}
              />
              <button type="submit" disabled={isDisabled}>
                Add
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default WorkoutPlanPage;
