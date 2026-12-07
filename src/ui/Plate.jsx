import { useI18n } from "../i18n";
import { formatKg } from "./format";

/**
 * A cast plate seen head-on with the working weight stamped on it.
 * `load` (0..1, the weight relative to the plan's heaviest lift) thickens the
 * ring, so a glance down the list shows which lifts are the heavy ones.
 */
function Plate({ kg, unit = "kg", load = 0, size = 64, children }) {
  const { t } = useI18n();
  const text = formatKg(kg);
  const ring = Math.round((1 + Math.max(0, Math.min(1, load)) * 5) * (size / 64));
  return (
    <div className="plate" style={{ "--size": `${size}px`, "--ring": `${ring}px` }}>
      <div>
        {children ?? (
          <span className={`plate-kg${text.length > 4 ? " is-long" : ""}`}>{text}</span>
        )}
        <span className="plate-unit">{t(unit === "lb" ? "common.lb" : "common.kg")}</span>
      </div>
    </div>
  );
}

export default Plate;
