import { EMPTY_OBJ, SETTINGS_KEY, readStore } from "./storage";

// A random id for this tab's visit. It goes when the tab closes and isn't linked to a person.
function visitId() {
  let id = sessionStorage.getItem("cg-visit");
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem("cg-visit", id);
  }
  return id;
}

/** Tell our own server something happened. Never throws or slows the page down. */
export function logActivity(type, data = {}) {
  try {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
    if (readStore(SETTINGS_KEY, EMPTY_OBJ).noLog) return; // turned off in profile settings
    navigator.sendBeacon(
      "/api/log",
      JSON.stringify({
        type,
        visit: visitId(),
        path: window.location.pathname,
        language: navigator.language,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screen: `${window.innerWidth}x${window.innerHeight}`,
        ...data,
      })
    );
  } catch {
    /* logging is optional */
  }
}
