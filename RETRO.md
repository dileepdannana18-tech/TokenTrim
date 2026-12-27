# TokenTrim retrospective

This retrospective covers the assisted build through 27 December 2026.

## 1. The hardest bug

The most dangerous failure looked like a working calculator. In a live extraction test, one monthly summarisation job appeared as two workloads. Both were individually valid. A default request count filled a gap in the second row, so the engine could charge for work the user never described. A successful response and a plausible dollar total hid the mistake.

The first question was whether the arithmetic duplicated a charge. Comparing the text against the review rows showed that the extra line existed before calculation. The first fix rejected a detached model fragment. That stopped the extra charge, but a live retest sent the user back to manual entry. It solved the billing risk while leaving the original task unfinished.

The working change combined a clearer prompt with a narrow rule for joining compatible details. The follow-up test produced one workload with 7,500 requests. A separate two-job case still produced two rows. The useful debugging habit was to count jobs at the review boundary before checking any dollar amounts. A regression test now checks both safe joining and rejection of conflicting fields.

## 2. A decision that changed

The intake initially treated a detached row as a reason to reject the entire response. That was an attractive rule because a model name and a pair of token counts do not establish a new billable workload. Guessing the missing volume could distort every recommendation downstream. Rejecting it kept the arithmetic honest.

The retest changed the decision. The description itself contained enough information to connect the two parts. It named a counted group of articles and then described what each article used. Asking the visitor to retype every value discarded information the application could safely retain.

The revised approach looks for a narrow connection between the counted item and its per-item description. It checks field compatibility before combining anything. When the evidence is missing or contradictory, manual entry remains available. Two independent jobs can share a provider or even a model, so neither is a sufficient reason to combine rows.

The trade-off is language coverage. A new phrasing may still fall back to manual entry. That is acceptable until there are more examples to test against. The next useful test would pair two similarly named jobs with conflicting quantities and check that neither disappears.

## 3. How the prompt evolved

The live input that exposed the problem was:

> Summarise 7500 articles monthly with Gemini Carbon. Each article uses 2200 input tokens and 300 output tokens. 60% of requests can wait 24 hours.

The early prompt described the shape of the answer more clearly than the unit of work. The model put the count and task on one line and separated the model and token details. The schema could validate each number without knowing whether those numbers belonged together.

The revised prompt makes the job the unit of extraction. It illustrates one job described across multiple sentences and contrasts that with two distinct activities. The positive example uses different wording from the failing test. A separate check preserves the distinction between support chats and ticket classification.

The corrected live result contained one Gemini Carbon summarisation row, 7,500 requests, 2,200 input tokens, 300 output tokens and 60% batch eligibility. The review screen still matters because a plausible number can pass validation even when the model misunderstood the description. [PROMPTS.md](PROMPTS.md) contains the full prompt and schema. The calculation engine only receives structured workloads after confirmation.

## 4. How AI coding tools were used

OpenAI Codex in ChatGPT implemented substantial parts of this project, including the React interface, TypeScript cost engine, Worker routes, database changes, automated tests, documentation and deployment checks. It also prepared the screenshots, captioned walkthrough and this retrospective draft. The runtime extraction model is a separate component. It proposes workload fields and has no authority to set prices or choose the cheapest qualifying model.

One concrete coding error surfaced in a route test. The generated report handler checked for a client IP before rejecting an unsupported HTTP method. A request without an IP received a service-unavailable response even though the route did not accept that method. The test expected 405 and observed 503. Moving the method check earlier fixed the behavior and kept the regression test meaningful.

The limits of this process matter. Mocked email responses demonstrate how the application handles acceptance, failure and quotas. They cannot demonstrate inbox delivery. The commercial projections are assumptions. AI cannot supply customer testimony, confirm personal experience or establish that a cheaper model will meet a particular team’s quality bar. Those claims need evidence outside the generated implementation.

On 25 December, Codex also drafted three hypothetical buyer scenarios and tested their calculations. The scenarios exposed the difference between a list-price saving and a discounted invoice, the effect of a quality constraint and the visibility of exact request volumes. No interviews took place as part of that exercise. The scenarios are labelled separately from customer evidence.

## 5. Personal assessment

I reviewed and approved all five ratings. Codex helped draft the explanations using the commit history, automated tests and deployed calculator.

- **Discipline — 6/10.** I reached five distinct commit days, but I left sender setup until the final day and had little time to investigate the first missing receipt.
- **Code quality — 8/10.** The browser and Worker share one typed calculation engine covered by automated tests, though separate rendering code still makes it possible to show different warnings for the same report.
- **Design sense — 7/10.** The comparison puts current and projected monthly costs together, but a large bill exposed an overflow at 375 pixels that I should have checked earlier.
- **Problem-solving — 8/10.** Reproducing an inflated estimate isolated an extra workload in the AI extraction step and led to a regression test that also protects legitimate multi-task requests.
- **Product thinking — 6/10.** The growth estimate helps a founder budget for higher request volume, but I still need to learn whether the fixed 20% example reflects how teams plan customer onboarding.
