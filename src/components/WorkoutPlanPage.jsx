import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import "./WorkoutPlanPage.css";

// API URL from environment
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function WorkoutPlanPage({ isReachable, isServerWaking }) {
  const { planId } = useParams();

  // --- State ---
  const [isProcessing, setIsProcessing] = useState(false);
  const [planDetails, setPlanDetails] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedExercises, setExpandedExercises] = useState({});

  // Unified disabled state for all buttons/inputs
  const isDisabled =
    isLoading || isServerWaking || !isReachable || isProcessing;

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

        // 2. Fetch exercises for this plan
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

    if (isReachable || isServerWaking) {
      fetchPlanAndExercises();
    } else {
      setError("Cannot load plan details. You are offline.");
      setIsLoading(false);
    }
  }, [planId, isReachable, isServerWaking]);

  // Toggle accordion visibility
  const toggleAccordion = (exerciseId) => {
    setExpandedExercises((prev) => ({
      ...prev,
      [exerciseId]: !prev[exerciseId],
    }));
  };

  // --- Add Exercise ---
  const handleAddExercise = async (e) => {
    e.preventDefault();
    if (isDisabled) return;

    if (!newExerciseName.trim()) {
      setError("Exercise name cannot be empty.");
      return;
    }

    setIsProcessing(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_BASE_URL}/api/workout_plans/${planId}/exercises`,
        { name: newExerciseName },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Add exercise with full stats from server response
      setExercises((prev) => [...prev, response.data]);
      setNewExerciseName("");
    } catch (err) {
      console.error("Error adding exercise:", err);
      // Use specific error message from server (e.g., "Already in plan")
      const errMsg = err.response?.data?.error || "Failed to add exercise.";
      setError(errMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Remove Single Exercise ---
  const handleDeleteExercise = async (exerciseId) => {
    if (!window.confirm("Remove this exercise from the plan?")) return;
    if (isDisabled) return;

    setIsProcessing(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${API_BASE_URL}/api/workout_plans/${planId}/exercises/${exerciseId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setExercises(exercises.filter((ex) => ex.id !== exerciseId));
    } catch (err) {
      console.error("Error removing exercise:", err);
      setError("Failed to remove exercise.");
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Remove All Exercises ---
  const handleClearAllExercises = async () => {
    if (!window.confirm("Remove ALL exercises from this plan?")) return;
    if (isDisabled) return;

    setIsProcessing(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${API_BASE_URL}/api/workout_plans/${planId}/exercises`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setExercises([]);
      setError("");
    } catch (err) {
      setError("Failed to clear exercises.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="plan-page-container">
      <div className="plan-page-header">
        <h1>
          {isLoading
            ? "Loading..."
            : planDetails
              ? planDetails.name
              : "Workout Plan"}
        </h1>
        <div className="header-actions">
          <button
            onClick={handleClearAllExercises}
            className="clear-exercises-btn"
            disabled={isDisabled || exercises.length === 0}
          >
            {isProcessing ? "Cleaning..." : "Clear All"}
          </button>
          <Link to="/" className="back-button">
            Back &rarr;
          </Link>
        </div>
      </div>

      <div className="plan-details-section">
        {isLoading ? (
          <p>Loading plan details...</p>
        ) : (
          <>
            <ul>
              {exercises.length === 0 ? (
                <p>No exercises added yet.</p>
              ) : (
                exercises.map((exercise) => (
                  <li key={exercise.id} className="exercise-item">
                    <div
                      className="exercise-main-row"
                      onClick={() => toggleAccordion(exercise.id)}
                    >
                      <span className="exercise-name">
                        {expandedExercises[exercise.id] ? "▼" : "▶"}{" "}
                        {exercise.name}
                      </span>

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
                          {isProcessing ? "..." : "Delete"}
                        </button>
                      </div>
                    </div>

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

            {/* Error display inside the container */}
            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleAddExercise} className="add-exercise-form">
              <input
                type="text"
                value={newExerciseName}
                onChange={(e) => {
                  setNewExerciseName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Add exercise name"
                disabled={isDisabled}
              />
              <button type="submit" disabled={isDisabled}>
                {isProcessing ? "Adding..." : "Add"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default WorkoutPlanPage;
