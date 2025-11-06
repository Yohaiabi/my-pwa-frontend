import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import "./WorkoutPlanPage.css";

// Added API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function WorkoutPlanPage({ isReachable, isServerWaking }) {
  const { planId } = useParams();

  // --- Add State ---
  const [planDetails, setPlanDetails] = useState(null); // Will hold {id, name}
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Determine if the form should be disabled
  const isDisabled = isLoading || isServerWaking || !isReachable;

  // --- Add useEffect to fetch data ---
  useEffect(() => {
    const fetchPlanDetails = async () => {
      setIsLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("User not authenticated");

        // Call the new endpoint we built
        const response = await axios.get(
          `${API_BASE_URL}/api/workout_plans/${planId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setPlanDetails(response.data); // Save the plan details {id, name}
      } catch (err) {
        console.error("Error fetching plan details:", err);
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
      fetchPlanDetails();
    } else {
      setError("Cannot load plan details. You are offline.");
      setIsLoading(false);
    }
  }, [planId, isReachable, isServerWaking]); // Re-run if any of these change

  return (
    <div className="plan-page-container">
      <div className="plan-page-header">
        <h1>
          {isLoading
            ? "Loading..." // Show loading text
            : error
            ? "Error" // Show error text
            : planDetails
            ? "Plan " + planDetails.name // Show the actual plan name
            : "Workout Plan"}
        </h1>
        <Link to="/" className="back-button">
          Back &rarr;
        </Link>
      </div>

      <div className="plan-details-section">
        {isLoading ? (
          <p>Loading plan details...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : (
          <>
            {/* Exercise list */}
            <p>
              Next step: Fetch and display exercises for plan:{" "}
              {planDetails.name}
            </p>

            {/* A form to add exercises *to this plan* */}
            <form className="add-exercise-form">
              <input
                type="text"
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
