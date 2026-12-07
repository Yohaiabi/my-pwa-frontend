import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { plansApi, exercisesApi, getErrorMessage } from "../api";
import { useI18n } from "../i18n";
import LangToggle from "../ui/LangToggle";
import { useConfirm } from "../ui/Confirm";
import Plate from "../ui/Plate";
import UnitToggle from "../ui/UnitToggle";
import Stepper from "../ui/Stepper";
import { formatCount, WEIGHT_STEP, inOtherUnit, otherUnit, toKg } from "../ui/format";
import { ChevronBack, Grip, Play, Sliders, Trash } from "../ui/icons";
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

const SAVE_DELAY_MS = 500;
const isHttpUrl = (value) => /^https?:\/\//i.test(value || "");

// --- One exercise row: index, plate, name, sets x reps, drag grip.
// Tapping the row opens the quick editor underneath it.
function SortableExerciseItem({
  exercise,
  index,
  load,
  isExpanded,
  details,
  saveState,
  onToggle,
  onStep,
  onDelete,
  isDisabled,
  planId,
}) {
  const { t } = useI18n();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: exercise.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
  };
  const panelId = `quick-${exercise.id}`;
  const editorOff = isDisabled || !details;
  const unit = exercise.weight_unit === "lb" ? "lb" : "kg";
  const hasWeight = Number(exercise.weight) > 0;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`exercise${isExpanded ? " is-open" : ""}${isDragging ? " is-dragging" : ""}`}
    >
      <div className="exercise-row">
        <button
          type="button"
          className="exercise-main"
          onClick={() => onToggle(exercise.id)}
          aria-expanded={Boolean(isExpanded)}
          aria-controls={panelId}
        >
          <span className="exercise-index num">{String(index + 1).padStart(2, "0")}</span>
          <Plate kg={exercise.weight} unit={unit} load={load} />
          <span className="exercise-text">
            <span className="exercise-name"><bdi>{exercise.name}</bdi></span>
            <span className="exercise-sr">
              <span className="exercise-sr-nums">
                <span className="num">{formatCount(exercise.sets)}</span>
                {" × "}
                <span className="num">{formatCount(exercise.reps)}</span>
              </span>
              <span className="exercise-sr-label">{t("plan.setsReps")}</span>
            </span>
          </span>
        </button>
        <button
          type="button"
          className="icon-btn exercise-grip"
          aria-label={t("plan.drag", { name: exercise.name })}
          {...attributes}
          {...listeners}
        >
          <Grip />
        </button>
      </div>

      {isExpanded && (
        <div className="quick" id={panelId}>
          <p className="quick-state" aria-live="polite">
            {saveState === "saving" && t("plan.saving")}
            {saveState === "saved" && t("plan.saved")}
          </p>
          <div className="quick-steppers">
            <div className="quick-weight">
              <Stepper id={`w-${exercise.id}`} label={t("plan.weight")} step={WEIGHT_STEP[unit]} max={999.99}
                value={exercise.weight || ""} disabled={editorOff}
                onChange={(v) => onStep(exercise.id, "weight", v)} />
              <div className="unit-row">
                <span className="unit-equiv" aria-live="polite">
                  {hasWeight && (
                    <>
                      ≈ <span className="num">{inOtherUnit(exercise.weight, unit)}</span>{" "}
                      {t(`common.${otherUnit(unit)}`)}
                    </>
                  )}
                </span>
                <UnitToggle value={unit} disabled={editorOff}
                  onChange={(u) => onStep(exercise.id, "weight_unit", u)} />
              </div>
            </div>
            <Stepper id={`s-${exercise.id}`} label={t("plan.sets")} max={100}
              value={exercise.sets || ""} disabled={editorOff}
              onChange={(v) => onStep(exercise.id, "sets", v)} />
            <Stepper id={`r-${exercise.id}`} label={t("plan.reps")} max={1000}
              value={exercise.reps || ""} disabled={editorOff}
              onChange={(v) => onStep(exercise.id, "reps", v)} />
          </div>

          {details?.notes && <p className="quick-notes" dir="auto">{details.notes}</p>}

          <div className="quick-actions">
            {isHttpUrl(details?.video_url) && (
              <a className="btn btn-steel" href={details.video_url} target="_blank" rel="noopener noreferrer">
                <Play />
                {t("plan.video")}
              </a>
            )}
            <Link className="btn btn-steel" to={`/plan/${planId}/exercise/${exercise.id}`}>
              <Sliders />
              {t("plan.edit")}
            </Link>
            <button type="button" className="btn btn-danger quick-remove" onClick={() => onDelete(exercise.id)}
              disabled={isDisabled} aria-label={t("plan.removeNamed", { name: exercise.name })}>
              <Trash />
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function WorkoutPlanPage({ isReachable, isServerWaking }) {
  const { t } = useI18n();
  const { planId } = useParams();
  const confirm = useConfirm();
  const [isProcessing, setIsProcessing] = useState(false);
  const [planDetails, setPlanDetails] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  // Full record (incl. notes and video link) per exercise, loaded when its
  // quick editor opens. The API replaces the whole record on update, so the
  // quick editor must send these back untouched.
  const [detailsById, setDetailsById] = useState({});
  const [saveStates, setSaveStates] = useState({});
  const saveTimers = useRef({});
  // Latest rows for the delayed save: several taps may land before it fires.
  const exercisesRef = useRef(exercises);
  useEffect(() => {
    exercisesRef.current = exercises;
  }, [exercises]);

  // Configure sensors for touch and mouse
  const sensors = useSensors(
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 12 } }),
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const isDisabled = isLoading || isServerWaking || !isReachable || isProcessing;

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
        setError(getErrorMessage(err, t("plan.err.load")));
      } finally {
        setIsLoading(false);
      }
    };
    if (isReachable || isServerWaking) fetchPlanAndExercises();
    // `t` is left out on purpose: switching language must not refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, isReachable, isServerWaking]);

  // Leaving the screen cancels a save that has not fired yet.
  useEffect(() => {
    const timers = saveTimers.current;
    return () => Object.values(timers).forEach(clearTimeout);
  }, []);

  const toggleQuickEditor = async (exerciseId) => {
    if (expandedId === exerciseId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(exerciseId);
    if (detailsById[exerciseId]) return;
    try {
      const { data } = await exercisesApi.get(planId, exerciseId);
      setDetailsById((prev) => ({
        ...prev,
        [exerciseId]: { video_url: data.video_url || "", notes: data.notes || "" },
      }));
    } catch (err) {
      setError(getErrorMessage(err, t("plan.err.load")));
    }
  };

  // Stepper change: update the row at once, save shortly after the last tap.
  const handleStep = (exerciseId, field, value) => {
    const extra = detailsById[exerciseId];
    if (!extra) return;
    setExercises((prev) =>
      prev.map((ex) => (ex.id === exerciseId ? { ...ex, [field]: value === "" ? 0 : value } : ex)),
    );
    setError("");
    setSaveStates((prev) => ({ ...prev, [exerciseId]: "saving" }));
    clearTimeout(saveTimers.current[exerciseId]);
    saveTimers.current[exerciseId] = setTimeout(async () => {
      const row = exercisesRef.current.find((ex) => ex.id === exerciseId);
      if (!row) return;
      try {
        await exercisesApi.update(planId, exerciseId, {
          sets: Number(row.sets) || 0,
          reps: Number(row.reps) || 0,
          weight: Number(row.weight) || 0,
          weight_unit: row.weight_unit === "lb" ? "lb" : "kg",
          video_url: extra.video_url,
          notes: extra.notes,
        });
        setSaveStates((prev) => ({ ...prev, [exerciseId]: "saved" }));
      } catch (err) {
        setSaveStates((prev) => ({ ...prev, [exerciseId]: undefined }));
        setError(getErrorMessage(err, t("plan.err.save")));
      }
    }, SAVE_DELAY_MS);
  };

  // Lock scrolling during drag
  const handleDragStart = () => {
    document.body.style.overflow = "hidden";
  };

  const handleDragEnd = async (event) => {
    document.body.style.overflow = "";

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = exercises.findIndex((ex) => ex.id === active.id);
    const newIndex = exercises.findIndex((ex) => ex.id === over.id);

    const previousOrder = exercises;
    const newOrder = arrayMove(exercises, oldIndex, newIndex);
    setExercises(newOrder); // Update UI immediately (optimistic)

    try {
      await exercisesApi.reorder(planId, newOrder.map((ex) => ex.id));
    } catch (err) {
      console.error("Failed to save new order", err);
      setExercises(previousOrder); // Revert so the UI matches the server
      setError(getErrorMessage(err, t("plan.err.order")));
    }
  };

  const handleAddExercise = async (e) => {
    e.preventDefault();
    if (isDisabled) return;
    if (!newExerciseName.trim()) {
      setError(t("plan.err.nameRequired"));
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
      setError(getErrorMessage(err, t("plan.err.add")));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteExercise = async (exerciseId) => {
    if (!(await confirm(t("plan.confirmRemove"), t("plan.remove")))) return;
    setIsProcessing(true);
    try {
      await exercisesApi.remove(planId, exerciseId);
      // Functional updater: two quick deletes must not resurrect an item.
      setExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
      setExpandedId(null);
    } catch (err) {
      setError(getErrorMessage(err, t("plan.err.remove")));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearAllExercises = async () => {
    if (!(await confirm(t("plan.confirmClear"), t("plan.clearAll")))) return;
    setIsProcessing(true);
    try {
      await exercisesApi.removeAll(planId);
      setExercises([]);
      setExpandedId(null);
    } catch (err) {
      setError(getErrorMessage(err, t("plan.err.clear")));
    } finally {
      setIsProcessing(false);
    }
  };

  const heaviest = Math.max(0, ...exercises.map((ex) => toKg(ex.weight, ex.weight_unit)));
  const countLabel =
    exercises.length === 1 ? t("plan.count.one") : t("plan.count.many", { n: exercises.length });

  return (
    <div className="screen">
      <header className="bar">
        <div className="bar-top">
          <Link to="/" className="bar-link">
            <ChevronBack />
            <span>{t("plan.back")}</span>
          </Link>
          <div className="bar-tools">
            <LangToggle />
          </div>
        </div>
        <h1 className="bar-title">
          <bdi>{isLoading ? t("common.loading") : planDetails?.name || t("plan.fallbackTitle")}</bdi>
        </h1>
        <div className="bar-meta">
          <span>{isLoading ? "" : countLabel}</span>
          {exercises.length > 0 && (
            <button type="button" className="btn btn-quiet" onClick={handleClearAllExercises}
              disabled={isDisabled}>
              {t("plan.clearAll")}
            </button>
          )}
        </div>
      </header>

      <main className="screen-body">
        {isLoading ? (
          <div aria-busy="true" aria-label={t("common.loading")}>
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        ) : (
          <>
            {exercises.length === 0 && !error && (
              <div className="empty">
                <Plate kg={0} size={96} />
                <h2>{t("plan.empty.title")}</h2>
                <p>{t("plan.empty.body")}</p>
              </div>
            )}

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={exercises} strategy={verticalListSortingStrategy}>
                <ul>
                  {exercises.map((exercise, index) => (
                    <SortableExerciseItem
                      key={exercise.id}
                      exercise={exercise}
                      index={index}
                      load={heaviest ? toKg(exercise.weight, exercise.weight_unit) / heaviest : 0}
                      isExpanded={expandedId === exercise.id}
                      details={detailsById[exercise.id]}
                      saveState={saveStates[exercise.id]}
                      onToggle={toggleQuickEditor}
                      onStep={handleStep}
                      onDelete={handleDeleteExercise}
                      isDisabled={isDisabled}
                      planId={planId}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>

            {error && <p className="msg msg-error msg-toast" role="alert">{error}</p>}
          </>
        )}
      </main>

      <form onSubmit={handleAddExercise} className="dock">
        <input
          className="field"
          type="text"
          dir={newExerciseName ? "auto" : undefined}
          value={newExerciseName}
          onChange={(e) => {
            setNewExerciseName(e.target.value);
            if (error) setError("");
          }}
          placeholder={t("plan.addPh")}
          aria-label={t("plan.addPh")}
          maxLength={100}
          enterKeyHint="done"
          disabled={isDisabled}
        />
        <button type="submit" className="btn btn-primary" disabled={isDisabled}>
          {t("plan.add")}
        </button>
      </form>
    </div>
  );
}

export default WorkoutPlanPage;
