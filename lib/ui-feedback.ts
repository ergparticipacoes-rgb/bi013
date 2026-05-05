export const UI_FEEDBACK_EVENT = "bi013:ui-feedback";

export type UiFeedbackPayload = {
  message: string;
  type?: "success" | "error" | "info";
};

export function emitUiFeedback(message: string, type: UiFeedbackPayload["type"] = "info") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<UiFeedbackPayload>(UI_FEEDBACK_EVENT, { detail: { message, type } }));
}
