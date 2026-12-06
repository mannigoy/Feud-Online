import { useState } from "react";
import Button from "./ui/Button.jsx";
import Card from "./ui/Card.jsx";
import { defaultColor, loadProfile, saveProfile } from "../lib/profile.js";
import { saveScore } from "../lib/results.js";

// Lets the player check the name the Leaderboard will show, then saves.
function SaveScoreForm({ game, role, defaultName, onSaved }) {
  const [name, setName] = useState(defaultName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError("Type the name to show on the Leaderboard.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const profile = loadProfile();
      const color = profile?.color ?? defaultColor(clean);
      await saveScore({ game, role, name: clean, color });
      saveProfile({ name: clean, color });
      onSaved(clean, color);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Card title="Save your score" className="save-card">
      <form className="save-form" onSubmit={handleSubmit}>
        <label htmlFor="display-name">Name on the Leaderboard</label>
        <div className="save-row">
          <input
            id="display-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            autoComplete="nickname"
          />
          <Button type="submit" variant="secondary" disabled={busy}>
            Save to Leaderboard
          </Button>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Card>
  );
}

export default SaveScoreForm;
