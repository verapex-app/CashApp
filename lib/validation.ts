const MAX_USD_AMOUNT = 10_000;
const MAX_NOTE_LENGTH = 200;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{1,32}$/;

export function validateUsername(username: unknown): string {
  if (typeof username !== "string" || username.trim().length === 0) {
    throw new Error("Username is required.");
  }
  const trimmed = username.trim();
  if (!USERNAME_REGEX.test(trimmed)) {
    throw new Error("Username contains invalid characters.");
  }
  return trimmed;
}

export function validateAmountUSD(amountUSD: unknown): number {
  const amount =
    typeof amountUSD === "string" ? Number(amountUSD) : amountUSD;

  if (typeof amount !== "number" || Number.isNaN(amount) || !isFinite(amount)) {
    throw new Error("Amount must be a valid number.");
  }
  if (amount <= 0) {
    throw new Error("Amount must be greater than 0.");
  }
  if (amount > MAX_USD_AMOUNT) {
    throw new Error(`Amount must be less than $${MAX_USD_AMOUNT}.`);
  }
  return Math.round(amount * 100) / 100;
}

export function sanitizeNote(note: unknown): string {
  if (note === undefined || note === null) {
    return "";
  }
  if (typeof note !== "string") {
    return "";
  }
  const stripped = note.replace(/[<>]/g, "").replace(/[\r\n]+/g, " ").trim();
  return stripped.slice(0, MAX_NOTE_LENGTH);
}

export function buildInvoiceDescription(
  username: string,
  note: string
): string {
  if (note) {
    return `Payment to ${username}: ${note}`;
  }
  return `Payment to ${username}`;
}
