import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { exercisesApi, getErrorMessage } from "../api";
import "./ExerciseDetailsPage.css";

function ExerciseDetailsPage({ isReachable, isServerWaking }) {
  const { planId, exerciseId } = useParams();

  // --- State ---
  const [exerciseName, setExerciseName] = useState("");
  const [originalData, setOriginalData] = useState(null); // Track original fetch for dirty check
  const [formData, setFormData] = useState({
    sets: "",
    reps: "",
    weight: "",
    video_url: "",
    notes: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState(""); // replaces the form
  const [error, setError] = useState(""); // shown under the form (save failures)
  const [successMsg, setSuccessMsg] = useState("");

  // --- Fetch data on mount ---
  useEffect(() => {
    const fetchExerciseDetails = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        const response = await exercisesApi.get(planId, exerciseId);

        // Populate the state with fetched data
        setExerciseName(response.data.name);

        const fetchedData = {
          // If the DB returns 0 (default), set it to empty string so the input is clear
          sets: response.data.sets === 0 ? "" : response.data.sets,
          reps: response.data.reps === 0 ? "" : response.data.reps,
          weight: response.data.weight === 0 ? "" : response.data.weight,
          video_url: response.data.video_url,
          notes: response.data.notes,
        };

        setFormData(fetchedData);
        setOriginalData(fetchedData); // Save copy to detect changes
      } catch (err) {
        console.error("Error fetching exercise details:", err);
        // A 401 is handled globally (api.js logs the user out).
        if (err.response?.status === 404) {
          setLoadError("Exercise not found.");
        } else {
          setLoadError(getErrorMessage(err, "Failed to load exercise details."));
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (isReachable || isServerWaking) {
      fetchExerciseDetails();
    } else {
      setLoadError("Cannot load details. You are offline.");
      setIsLoading(false);
    }
  }, [planId, exerciseId, isReachable, isServerWaking]);

  // --- Handle input changes ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    // Clear success message when user starts typing again
    setSuccessMsg("");
  };

  // --- Handle Reset ---
  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all fields?")) {
      setFormData({
        sets: "",
        reps: "",
        weight: "",
        video_url: "",
        notes: "",
      });
      setSuccessMsg("");
    }
  };

  // --- Dirty State & Disable Logic ---
  const isDirty =
    originalData && JSON.stringify(formData) !== JSON.stringify(originalData);
  // Disable if loading, saving, offline, or if NO changes were made
  const isDisabled = isLoading || isSaving || isServerWaking || !isReachable;
  const isSaveDisabled = isDisabled || !isDirty;

  // --- Handle form submission (Save) ---
  const handleSave = async (e) => {
    e.preventDefault();

    if (!isReachable) {
      setError("Cannot save changes while offline.");
      return;
    }

    setIsSaving(true);
    setError("");
    setSuccessMsg("");

    // Prepare data: convert empty strings to 0 for the database
    const payload = {
      ...formData,
      sets: formData.sets === "" ? 0 : Number(formData.sets),
      reps: formData.reps === "" ? 0 : Number(formData.reps),
      weight: formData.weight === "" ? 0 : Number(formData.weight),
    };

    try {
      await exercisesApi.update(planId, exerciseId, payload);

      setSuccessMsg("Changes saved successfully!");
      setOriginalData(formData); // Update original data to match current state (not dirty anymore)
    } catch (err) {
      console.error("Error saving exercise:", err);
      // Server-side validation errors (400) carry a readable message.
      setError(getErrorMessage(err, "Failed to save changes. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="exercise-details-container">
      <div className="exercise-details-header">
        <h1 dir="auto">{isLoading ? "Loading..." : loadError ? "Error" : exerciseName}</h1>
        <Link to={`/plan/${planId}`} className="back-button">
          Back &rarr;
        </Link>
      </div>

      <div className="exercise-form-section">
        {isLoading ? (
          <p>Loading details...</p>
        ) : loadError ? (
          <p className="error-message">{loadError}</p>
        ) : (
          <form onSubmit={handleSave} className="exercise-details-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="sets">Sets</label>
                <input
                  type="number"
                  id="sets"
                  name="sets"
                  min="0"
                  value={formData.sets}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
              </div>

              <div className="form-group">
                <label htmlFor="reps">Reps</label>
                <input
                  type="number"
                  id="reps"
                  name="reps"
                  min="0"
                  value={formData.reps}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
              </div>

              <div className="form-group">
                <label htmlFor="weight">Weight</label>
                <input
                  type="number"
                  id="weight"
                  name="weight"
                  min="0"
                  step="0.5" // Allow half kilos
                  value={formData.weight}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="video_url">
                Video URL
                {/^https?:\/\//i.test(formData.video_url) && (
                  <a
                    href={formData.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="watch-video-link"
                  >
                    (Watch Video)
                  </a>
                )}
              </label>
              <input
                type="url"
                id="video_url"
                name="video_url"
                placeholder="https://youtube.com/..."
                value={formData.video_url}
                onChange={handleChange}
                disabled={isDisabled}
              />
            </div>

            <div className="form-group">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                dir="auto"
                rows="4"
                placeholder="Add personal notes here..."
                value={formData.notes}
                onChange={handleChange}
                disabled={isDisabled}
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="reset-button"
                onClick={handleReset}
                disabled={isDisabled}
              >
                Reset
              </button>
              <button
                type="submit"
                className="save-button"
                disabled={isSaveDisabled}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            {error && <p className="error-message">{error}</p>}
            {successMsg && <p className="success-message">{successMsg}</p>}
          </form>
        )}
      </div>
    </div>
  );
}

export default ExerciseDetailsPage;
