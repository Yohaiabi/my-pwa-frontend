import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Home.css";

// Get the API URL from the environment
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Pass onLogout from App.jsx
function Home({ isReachable, isServerWaking, onLogout }) {
  // --- State for loading/error ---
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Start in loading state

  // --- State for workout plans ---
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [newPlanName, setNewPlanName] = useState("");

  // --- Fetch workout plans when the component mounts ---
  useEffect(() => {
    const fetchWorkoutPlans = async () => {
      setIsLoading(true);
      setError(""); // Clear previous errors
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("User not authenticated");
        }

        // Make the GET request to the new endpoint
        const response = await axios.get(`${API_BASE_URL}/api/workout_plans`, {
          headers: {
            // Include the token in the Authorization header
            Authorization: `Bearer ${token}`,
          },
        });
        setWorkoutPlans(response.data); // Update state with the fetched plans
      } catch (err) {
        console.error("Error fetching workout plans:", err);
        if (err.response && err.response.status === 401) {
          setError("Session expired. Please log out and log back in.");
        } else {
          // Simplified general error handling for fetch
          setError("Failed to load workout plans. Please try again.");
        }
      } finally {
        setIsLoading(false); // Stop loading state
      }
    };

    // Only fetch if the server might be reachable
    if (isReachable || isServerWaking) {
      fetchWorkoutPlans();
    } else {
      setError("Cannot load plans. You are offline.");
      setIsLoading(false); // Ensure loading stops if offline from start
    }
  }, [isReachable, isServerWaking]); // Re-run if reachability changes

  // Use the onLogout function passed from App.jsx
  const handleLogout = () => {
    onLogout();
  };

  // --- Function to handle Deleting all workout plans ---
  const handleDeleteAllPlans = async () => {
    if (
      !window.confirm(
        "WARNING: Are you sure you want to delete ALL your workout plans? This cannot be undone.",
      )
    )
      return;
    if (!isReachable) return setError("Server unreachable.");

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/api/workout_plans`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkoutPlans([]); // Clear UI
    } catch (err) {
      setError("Failed to delete all plans.");
    }
  };

  // --- Function to handle adding a new workout plan ---
  const handleAddPlan = async (e) => {
    e.preventDefault();

    // --- Check reachability first ---
    if (!isReachable) {
      setError("Cannot add plan while offline or server is waking up.");
      return;
    }
    // --- Check if input is empty ---
    if (!newPlanName.trim()) {
      setError("Plan name cannot be empty.");
      return;
    }

    setError(""); // Clear previous errors BEFORE making the request

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");

      // Send POST request to add the plan
      const response = await axios.post(
        `${API_BASE_URL}/api/workout_plans`,
        { name: newPlanName }, // Request body with the name
        {
          headers: { Authorization: `Bearer ${token}` }, // Auth header
        },
      );

      // Add the new plan to the list (append to end, as API sorts by created_at)
      setWorkoutPlans((prevPlans) => [...prevPlans, response.data]);
      setNewPlanName(""); // Clear the input field
    } catch (err) {
      console.error("Error adding plan:", err);
      let errorMessage = "Failed to add plan. Please try again.";
      if (err.response && err.response.status === 409) {
        errorMessage = err.response.data.error;
      } else if (err.response && err.response.status === 401) {
        errorMessage = "Session expired. Please log out and log back in.";
        onLogout(); // Use the passed logout function
      }
      setError(errorMessage);
    }
  };

  // --- Function to handle deleting a workout plan ---
  const handleDeletePlan = async (planId) => {
    if (!window.confirm(`Are you sure you want to delete this plan?`)) {
      return;
    }

    // --- Check reachability first ---
    if (!isReachable) {
      setError("Cannot delete plan while offline or server is waking up.");
      return;
    }

    setError(""); // Clear previous errors

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not authenticated");

      // Send DELETE request to the specific plan endpoint
      await axios.delete(`${API_BASE_URL}/api/workout_plans/${planId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Remove the plan from the list shown on screen immediately
      setWorkoutPlans(workoutPlans.filter((plan) => plan.id !== planId));
    } catch (err) {
      console.error("Error deleting plan:", err);
      let errorMessage = "Failed to delete plan. Please try again.";
      if (err.response && err.response.status === 401) {
        errorMessage = "Session expired. Please log out and log back in.";
        onLogout(); // Use the passed logout function
      } else if (err.response && err.response.status === 404) {
        errorMessage = "Plan not found or already deleted.";
        setWorkoutPlans(workoutPlans.filter((plan) => plan.id !== planId)); // Sync UI if 404
      }
      setError(errorMessage);
    }
  };

  // Determine if the form should be disabled
  const isDisabled = isLoading || isServerWaking || !isReachable;

  return (
    <div className="home-container">
      <div className="header">
        <h1>LiftLog Dashboard</h1>
        <button
          onClick={handleLogout}
          className="logout-button"
          disabled={isDisabled}
        >
          Logout
        </button>
      </div>
      {/* ---Workout Plans sction --- */}
      <div className="exercises-section">
        <h2>Your Workout Plans</h2>
        {isLoading ? (
          <p>Loading plans...</p>
        ) : (
          <>
            <ul>
              {workoutPlans.length === 0 && !error ? (
                <p>You haven't added any plans yet.</p>
              ) : (
                workoutPlans.map((plan) => (
                  <li key={plan.id}>
                    {/* A Link to the detail page */}
                    <Link to={`/plan/${plan.id}`} className="plan-link">
                      {plan.name}
                    </Link>
                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      className="delete-button"
                      disabled={isDisabled}
                    >
                      Delete
                    </button>
                  </li>
                ))
              )}
            </ul>
            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleAddPlan} className="add-exercise-form">
              <input
                type="text"
                value={newPlanName}
                onChange={(e) => setNewPlanName(e.target.value)}
                placeholder="New plan name (e.g., 'Workout A')"
                disabled={isDisabled}
              />
              <button type="submit" disabled={isDisabled}>
                Add Plan
              </button>
            </form>
            {/* Delete Button */}
            {workoutPlans.length > 0 && (
              <button
                onClick={handleDeleteAllPlans}
                className="clear-all-button"
                disabled={isDisabled}
              >
                Delete All Plans
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
export default Home;
