import type { Page } from "@playwright/test";

export interface ConsoleEntry {
  type: string;
  text: string;
}

export function collectConsole(page: Page): ConsoleEntry[] {
  const entries: ConsoleEntry[] = [];

  page.on("console", (msg) => {
    entries.push({ type: msg.type(), text: msg.text() });
  });

  page.on("pageerror", (err) => {
    entries.push({ type: "pageerror", text: err.message });
  });

  return entries;
}

const EXPECTED_ERROR_PATTERNS = [
  "CopilotKit",
  "copilotkit",
  "Failed to fetch",
  "Failed to load resource",
  "alchemyClientState",
  "alchemy-account-state",
  "NotFoundErrorBoundary",
  "Internal Server Error",
  "useContext",
];

export function getErrors(entries: ConsoleEntry[]): ConsoleEntry[] {
  return entries.filter(
    (e) => e.type === "error" || e.type === "pageerror",
  );
}

export function getCriticalErrors(entries: ConsoleEntry[]): ConsoleEntry[] {
  return getErrors(entries).filter(
    (e) => !EXPECTED_ERROR_PATTERNS.some((p) => e.text.includes(p)),
  );
}

export function hasSpam(
  entries: ConsoleEntry[],
  patterns: string[],
): ConsoleEntry[] {
  return entries.filter((e) =>
    patterns.some((p) => e.text.includes(p)),
  );
}
