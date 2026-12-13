// Ownership check for FPL teams: the user adds a short code to their FPL team name,
// and we look for it through the public FPL API.

// No 0/O, 1/I/L: easy to read and type on a phone.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeVerifyCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `9JA-${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")}`;
}

const normalize = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** True if the team name contains the code, ignoring case, spaces and punctuation. */
export function nameHasCode(teamName: string, code: string): boolean {
  return normalize(teamName).includes(normalize(code));
}

/** The team name with the code removed, for display once verified. */
export function stripCode(teamName: string, code: string): string {
  const pattern = code
    .split("")
    .map((c) => c.replace(/[^A-Za-z0-9]/, ""))
    .filter(Boolean)
    .join("[\\s\\-_.]*");
  const stripped = teamName.replace(new RegExp(pattern, "i"), "").replace(/\s{2,}/g, " ").trim();
  return stripped || teamName.trim();
}
