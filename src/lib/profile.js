// The player's profile on this device: { name, color }.
const KEY = "feud-profile";

// Avatar colours that keep white initials readable on the dark design.
export const COLORS = ["#1e4fd8", "#e5383b", "#178a55", "#b86e00", "#7b3fb8", "#d1460b"];

export function loadProfile() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Private browsing can block storage; the score is saved anyway.
  }
}

// The same name always starts with the same colour.
export function defaultColor(name) {
  let sum = 0;
  for (const ch of name) sum += ch.codePointAt(0);
  return COLORS[sum % COLORS.length];
}
