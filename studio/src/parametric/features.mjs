// SIM-05.2: product feature freeze. Shared by the UI and local proxy.
// Restoring the UI alone must not silently re-enable external inference.
export const AI_PHOTO_MODELING_ENABLED=false;

// Reversible browser-local experiment. External inference remains disabled.
// Trial completed: inference runs, but real-photo recognition did not meet the quality gate.
export const LOCAL_PHOTO_MODELING_ENABLED=false;
