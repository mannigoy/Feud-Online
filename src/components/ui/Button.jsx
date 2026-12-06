// variant: "primary" (gold) or "secondary" (navy with a border), as in the design.
function Button({ variant = "primary", className = "", ...props }) {
  return (
    <button
      type="button"
      className={`btn btn-${variant} ${className}`.trim()}
      {...props}
    />
  );
}

export default Button;
