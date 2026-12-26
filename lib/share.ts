export const bands = [
  "Under $50",
  "$50–$999",
  "$1,000–$9,999",
  "$10,000+",
] as const;
export const intents = ["save", "alert", "call"] as const;
export type Intent = (typeof intents)[number];

export function reportEmailDraft(url: string) {
  const subject = "TokenTrim cost report";
  const body = [
    "Here is the TokenTrim estimate:",
    url,
    "Anyone with this link can see the models, tasks, monthly request counts and estimated savings.",
  ].join("\r\n\r\n");
  return (
    "mailto:?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(body)
  );
}
