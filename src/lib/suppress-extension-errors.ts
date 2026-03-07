let initialized = false;

/**
 * Suppresses errors originating from browser extensions (e.g. MetaMask's
 * inpage.js) that fire during wagmi's automatic EIP-6963 wallet discovery.
 *
 * These errors are not caused by application code and cannot be prevented
 * through Alchemy Account Kit's config API because wagmi's
 * `multiInjectedProviderDiscovery` defaults to true and is not exposed.
 *
 * Call once on the client side (e.g. in a top-level useEffect).
 */
export function suppressExtensionErrors(): () => void {
  if (initialized || typeof window === "undefined") {
    return () => {};
  }
  initialized = true;

  const isExtensionError = (value: unknown): boolean => {
    const str = String(value);
    return (
      str.includes("chrome-extension://") ||
      str.includes("moz-extension://") ||
      str.includes("Failed to connect to MetaMask") ||
      str.includes("inpage.js")
    );
  };

  const handleError = (event: ErrorEvent) => {
    if (
      isExtensionError(event.message) ||
      isExtensionError(event.filename) ||
      isExtensionError(event.error)
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  const handleRejection = (event: PromiseRejectionEvent) => {
    if (isExtensionError(event.reason)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  window.addEventListener("error", handleError, true);
  window.addEventListener("unhandledrejection", handleRejection, true);

  return () => {
    window.removeEventListener("error", handleError, true);
    window.removeEventListener("unhandledrejection", handleRejection, true);
    initialized = false;
  };
}
