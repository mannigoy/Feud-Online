import { MAX_STRIKES } from "../lib/rules.js";

function Strikes({ count }) {
  const marks = Array.from({ length: MAX_STRIKES }, (_, i) => i < count);
  return (
    <div className="strikes" role="img" aria-label={`${count} of ${MAX_STRIKES} strikes`}>
      {marks.map((on, i) => (
        <span key={i} className={on ? "strike strike-on" : "strike"}>
          ✕
        </span>
      ))}
    </div>
  );
}

export default Strikes;
