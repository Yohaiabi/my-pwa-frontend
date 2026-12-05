import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { plansApi, exercisesApi, getErrorMessage } from "../api";
import "./WorkoutPlanPage.css";

// --- DND Kit Imports ---
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  TouchSensor,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// --- Sortable Item Component ---
function SortableExerciseItem({
  exercise,
  isExpanded,
  onToggle,
  onDelete,
  isDisabled,
  planId,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: exercise.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1000 : 1,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`exercise-item ${isDragging ? "dragging" : ""}`}
    >
      <div className="exercise-main-row" onClick={() => onToggle(exercise.id)}>
        {/* Drag handle specifically for the icon */}
        <span className="drag-handle" {...attributes} {...listeners}>
          ⠿
        </span>
        <span className="exercise-name">
          {isExpanded ? "▼" : "▶"} <bdi>{exercise.name}</bdi>
        </span>

        <div className="exercise-actions" onClick={(e) => e.stopPropagation()}>
          <Link
            to={`/plan/${planId}/exercise/${exercise.id}`}
            className="edit-button"
          >
            Edit
          </Link>
          <button
            onClick={() => onDelete(exercise.id)}
            className="delete-button"
            disabled={isDisabled}
          >
            Delete
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="exercise-details-accordion">
          <p>
            <strong>Sets:</strong> {exercise.sets} | <strong>Reps:</strong>{" "}
            {exercise.reps} | <strong>Weight:</strong> {exercise.weight}
          </p>
        </div>
      )}
    </li>
  );
}

function WorkoutPlanPage({ isReachable, isServerWaking }) {
  const { planId } = useParams();
  const [isProcessing, setIsProcessing] = useState(false);
  const [planDetails, setPlanDetails] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedExercises, setExpandedExercises] = useState({});

  // Configure sensors for touch and mouse
  const sensors = useSensors(
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 15,
      },
    }),
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const isDisabled =
    isLoading || isServerWaking || !isReachable || isProcessing;

  useEffect(() => {
    const fetchPlanAndExercises = async () => {
      setIsLoading(true);
      setError("");
      try {
        const [planResponse, exercisesResponse] = await Promise.all([
          plansApi.get(planId),
          exercisesApi.list(planId),
        ]);
        setPlanDetails(planResponse.data);
        setExercises(exercisesResponse.data);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load plan details."));
      } finally {
        setIsLoading(false);
      }
    };
    if (isReachable || isServerWaking) fetchPlanAndExercises();
  }, [planId, isReachable, isServerWaking]);

  const toggleAccordion = (exerciseId) => {
    setExpandedExercises((prev) => ({
      ...prev,
      [exerciseId]: !prev[exerciseId],
    }));
  };

  // Lock scrolling during drag
  const handleDragStart = () => {
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
  };

  // --- Handle Drag End ---
  const handleDragEnd = async (event) => {
    // Unlock scrolling
    document.body.style.overflow = "auto";
    document.body.style.touchAction = "auto";

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = exercises.findIndex((ex) => ex.id === active.id);
    const newIndex = exercises.findIndex((ex) => ex.id === over.id);

    const previousOrder = exercises;
    const newOrder = arrayMove(exercises, oldIndex, newIndex);
    setExercises(newOrder); // Update UI immediately (optimistic)

    try {
      await exercisesApi.reorder(
        planId,
        newOrder.map((ex) => ex.id),
      );
    } catch (err) {
      console.error("Failed to save new order", err);
      setExercises(previousOrder); // Revert so the UI matches the server
      setError(getErrorMessage(err, "Failed to save exercise order."));
    }
  };

  const handleAddExercise = async (e) => {
    e.preventDefault();
    if (isDisabled) return;
    if (!newExerciseName.trim()) {
      setError("Exercise name required.");
      return;
    }
    setIsProcessing(true);
    setError("");
    try {
      const response = await exercisesApi.add(planId, newExerciseName.trim());
      // Newest first, matching the server's default order.
      setExercises((prev) => [response.data, ...prev]);
      setNewExerciseName("");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to add exercise."));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteExercise = async (exerciseId) => {
    if (!window.confirm("Remove this exercise?")) return;
    setIsProcessing(true);
    try {
      await exercisesApi.remove(planId, exerciseId);
      // Functional updater: two quick deletes must not resurrect an item.
      setExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to remove exercise."));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearAllExercises = async () => {
    if (!window.confirm("Clear all exercises?")) return;
    setIsProcessing(true);
    try {
      await exercisesApi.removeAll(planId);
      setExercises([]);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to clear exercises."));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="plan-page-container">
      <div className="plan-page-header">
        <h1 dir="auto">
          {isLoading ? "Loading..." : planDetails?.name || "Workout Plan"}
        </h1>
        <div className="header-actions">
          <button
            onClick={handleClearAllExercises}
            className="clear-exercises-btn"
            disabled={isDisabled || exercises.length === 0}
          >
            {isProcessing ? "..." : "Clear All"}
          </button>
          <Link to="/" className="back-button">
            Back &rarr;
          </Link>
        </div>
      </div>

      <div className="plan-details-section">
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          <>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={exercises}
                strategy={verticalListSortingStrategy}
              >
                <ul>
                  {exercises.length === 0 ? (
                    <p>No exercises added yet.</p>
                  ) : (
                    exercises.map((exercise) => (
                      <SortableExerciseItem
                        key={exercise.id}
                        exercise={exercise}
                        isExpanded={expandedExercises[exercise.id]}
                        onToggle={toggleAccordion}
                        onDelete={handleDeleteExercise}
                        isDisabled={isDisabled}
                        planId={planId}
                      />
                    ))
                  )}
                </ul>
              </SortableContext>
            </DndContext>

            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleAddExercise} className="add-exercise-form">
              <input
                type="text"
                dir="auto"
                value={newExerciseName}
                onChange={(e) => {
                  setNewExerciseName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Add exercise"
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
