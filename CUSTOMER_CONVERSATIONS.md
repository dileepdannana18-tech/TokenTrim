# Customer conversations

**Real interviews completed as of 25 December 2026 — 0 of 3.** The required customer research is outstanding. There are no participant quotes, names or reported customer bills here.

## Why use AI at this stage?

ChatGPT and Codex helped turn three assumptions about API buyers into test cases. These simulations let us check what the calculator actually does before asking people to try it. They cannot establish how real teams buy capacity, evaluate quality or decide what to share. Every dollar figure below comes from an invented input or a calculation against the project’s [pricing table](PRICING_SOURCES.md).

Run `node --test tests/scenarios.mjs` to reproduce the calculations. All cases start with the [example workload](lib/workload.ts) and change the fields described below.

## Simulation 1 — Would a support team actually save money?

Imagine a founder at a small support software startup reviewing 12,000 monthly chats. Each chat uses 1,500 input and 350 output tokens. The default model costs $78 at list price. The alternative comes to about $5.98. At first glance, the headline saving of $72.02 looks like a reason to switch immediately.

Now give that team a hypothetical $5 invoice because credits covered most of the bill. The proposed model would cost $0.98 more than the amount paid this month. That changes the question. If the credits expire next month, the founder might still want to test the cheaper model now. If the credits recur, a migration could waste engineering time.

The private invoice comparison already lets someone check that difference without including the bill in a shared link. It does not distinguish temporary credits from recurring discounts. In a real interview, ask the founder to explain the last gap between list and paid costs and which figure they used to forecast the following month.

## Simulation 2 — What does the quality requirement change?

Consider an engineering lead at a growing help desk provider. The team classifies 200,000 tickets monthly and can delay 80% of them. Keep the example token counts unchanged. The current list estimate is $1,300. With the standard quality setting, the engine estimates $37.39 for the recommended option. The calculation says nothing about whether that model will recognise a rare urgent ticket.

Changing only the quality requirement to the frontier setting raises the estimate to $780. The calculator keeps the existing model, flags that it falls below the requested tier and attributes the entire $520 saving to batching. A reviewer who reads only the headline could still assume the existing model satisfies the stricter requirement.

The regression test checks that the warning survives sharing. A useful next experiment would be to ask a lead to interpret the report before explaining the warning. Then ask how they would test missed escalations and which errors would rule out a cheaper model. A successful arithmetic test cannot answer those questions.

## Simulation 3 — What can a shared report reveal?

Imagine a developer preparing a budget review for a seed-stage company. Combine the default 40,000 support chats with the 200,000 classification requests from the second scenario using the standard quality setting. The engine calculates a $1,560 monthly baseline and a $57.34 optimised estimate. A shared link makes those figures available to a finance reviewer without requiring an account.

The risk is that a public snapshot also contains exact volumes. A partner who knows how the company handles support might use those counts to estimate business activity. Removing contact details alone does not address that concern.

The test passes synthetic private fields into the snapshot builder and checks that the resulting data excludes the invoice, company, email and original description. It also verifies that both exact counts remain visible. The sharing screen explains this exposure. For a real conversation, ask the developer to identify what they would remove before forwarding the report outside their team. Rounded volume bands are one possible improvement to evaluate.

## Collecting real evidence

Use the [interview guide](INTERVIEW_GUIDE.md) with three people who pay for LLM APIs. For each 10–15 minute conversation, record 150–300 words with approved initials, role, company stage, approximate monthly spend, three direct quotes, a surprising observation and a resulting product change. Keep private notes outside the public repository.
