/** 110 -> "110", 77.5 -> "77.5", 0/empty -> an en dash (the field is empty, not missing). */
export const DASH = "–";

export const formatKg = (value) => {
  const n = Number(value);
  if (!value || !Number.isFinite(n) || n === 0) return DASH;
  return String(Math.round(n * 100) / 100);
};

export const formatCount = (value) => {
  const n = Number(value);
  return !value || !Number.isFinite(n) || n === 0 ? DASH : String(n);
};

// --- Weight units. Each exercise keeps the unit its equipment is marked in.
export const UNITS = ["kg", "lb"];
export const KG_PER_LB = 0.45359237;
export const WEIGHT_STEP = { kg: 2.5, lb: 5 };

export const otherUnit = (unit) => (unit === "lb" ? "kg" : "lb");

export const toKg = (value, unit) => (Number(value) || 0) * (unit === "lb" ? KG_PER_LB : 1);

/** The same load in the other unit, to one decimal: 20 lb -> 9.1 (kg). */
export const inOtherUnit = (value, unit) => {
  const n = Number(value) || 0;
  const converted = unit === "lb" ? n * KG_PER_LB : n / KG_PER_LB;
  return Math.round(converted * 10) / 10;
};
