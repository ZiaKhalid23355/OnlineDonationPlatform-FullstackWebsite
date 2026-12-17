import { useId } from "react";

// Label + input + hint + error, wired together for screen readers
export default function Field({ label, hint, error, as = "input", children, ...props }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const Control = as;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <span id={hintId} className="hint">{hint}</span>}
      <Control
        id={id}
        className="input"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        {...props}
      >
        {children}
      </Control>
      {error && <span id={errorId} className="field-error">{error}</span>}
    </div>
  );
}
