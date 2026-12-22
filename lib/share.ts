export const bands = [
  "Under $50",
  "$50–$999",
  "$1,000–$9,999",
  "$10,000+",
] as const;
export const intents = ["save", "alert", "call"] as const;
export type Intent = (typeof intents)[number];
