import { writeFileSync } from "node:fs";
import { schema, system } from "../server/prompt.ts";
writeFileSync(
  "PROMPTS.md",
  `# Workload extraction

The only model task is extracting fields. The system message is identical for both backends. The user message is a JSON-encoded object with one description string. The schema is supplied as a structured-output constraint, separately from the messages.

## Full system message

\`\`\`text
${system}
\`\`\`

## User message template

\`\`\`json
{"description":"<visitor text, escaped using JSON.stringify>"}
\`\`\`

## Output schema

\`\`\`json
${JSON.stringify(schema, null, 2)}
\`\`\`

## Design and failure cases

Requiring the model to complete every field would hide uncertainty. For example, “40k chats and 200k ticket tags” gives no token averages. Instead, the server fills omitted fields and marks their origin. It uses the model's provider if identifiable, otherwise OpenAI, and the first listed model if missing. Other defaults are chat, standard quality, 1,000 monthly requests, 500 input tokens, 100 output tokens and zero eligibility for caching and batching. Review these placeholders before applying. A model may still infer a value without omitting it, so the UI asks for review of every field.

The prompt asks for an empty list on unrelated text. The strict schema disallows empty results, so either a provider rejection or an empty list leads to the manual path. String counts such as “40k” fail numeric validation if emitted literally. A model/provider mismatch fails the final workload schema. Unknown prices or extra fields fail strict validation. These are fixture results, not observed model failures. Live test on 2026-12-22: “Summarise 7500 articles monthly with Gemini Carbon. Each article uses 2200 input tokens and 300 output tokens. 60% of requests can wait 24 hours.” The first prompt split the count and task from the model and token details, creating an unintended second line with a default request count. The revised prompt groups by job, includes a different single-job example across sentences and contrasts it with two jobs. Validation alone prevented the duplicate but forced manual entry on retest. For a two-part response with a token-only continuation, the server now checks for a matching counted noun and a phrase like “each article”. Only compatible fields can be combined. Otherwise a model fragment with neither task nor request count is rejected. The original two-job test correctly separated support chats from ticket classification.

Responses use temperature zero and at most 768 generated tokens. No streaming or retries. The API receives neither email addresses from the lead form nor pricing instructions. Refresh this file with \`node scripts/prompts.mjs\` when the catalog or schema changes.
`,
);
