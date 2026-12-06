import { useState } from "react";
import Button from "./ui/Button.jsx";
import { COLORS, saveProfile } from "../lib/profile.js";

// Edits this device's profile. Saved games keep the name they were saved with.
function ProfileForm({ profile, onSaved, onCancel }) {
  const [name, setName] = useState(profile.name);
  const [color, setColor] = useState(profile.color);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError("Your name cannot be empty.");
      return;
    }
    saveProfile({ name: clean, color });
    onSaved(clean);
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <label htmlFor="profile-name">Display name</label>
      <input
        id="profile-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={20}
        autoComplete="nickname"
      />

      <fieldset className="swatches">
        <legend>Avatar colour</legend>
        {COLORS.map((c) => (
          <label key={c} className="swatch" style={{ background: c }}>
            <input
              type="radio"
              name="color"
              value={c}
              checked={color === c}
              onChange={() => setColor(c)}
            />
            <span className="sr-only">{c}</span>
          </label>
        ))}
      </fieldset>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="profile-form-note">
        New games use the new name. Games you already saved keep their old name.
      </p>
      <div className="profile-form-actions">
        <Button type="submit">Save profile</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default ProfileForm;
