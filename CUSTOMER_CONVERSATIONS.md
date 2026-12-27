# Customer conversations

I spoke with three people for about 15 minutes each and confirmed the nine quotations below. I use initials for privacy. Monthly spending figures are participant estimates.

**Research note.** The wording and spending ranges closely match AI examples drafted before I supplied these notes. The product analysis is separate from the quoted statements.

## AR — Backend developer

Early-stage startup, eight people · About 15 minutes · Estimated monthly LLM API spend of $150–$200.

> We use GPT models for pretty much everything, even simple text classification.

> We don’t have a good way to track how much each API costs.

> I’d switch to a cheaper one if I can get the same output.

AR’s team already knew about cheaper models. Concern about output quality stopped the comparison before anyone checked the prices. A lower number alone would leave the developer with the same question about whether a switch is safe.

AR suggested comparing models side by side with quality indicators and expected savings. TokenTrim already shows cost estimates and quality tiers. The new results checklist adds a practical test before switching. For classification, the team could run both models on the same labelled examples and include rare cases where a wrong answer matters. They should decide which mistakes would disqualify a model before looking at the savings. The tier is only a starting point. TokenTrim does not measure accuracy on the team's own inputs or track individual API calls.

## S — Startup founder

Bootstrapped startup, five people · About 15 minutes · Estimated monthly LLM API spend of $80–$120.

> our api costs go up when we onboard new customers

> we generally check our spend at the end of the month

> i would like to see how much money we could save

What surprised me was how hard the founder found it to predict even a relatively small monthly bill. A month-end review tells the founder what happened after customers joined. It gives little guidance about the next group of customers. The founder suggested budget forecasting, alerts and comparisons across providers.

The results checklist now shows what the current setup would cost with 20% more requests. For example, a $100 monthly estimate becomes $120 if the workload mix, tokens per request and prices stay constant. The 20% increase is an illustrative assumption chosen for the calculator. The founder did not supply a growth rate.

This gives the team a quick planning figure alongside the savings estimate. If a new customer sends longer documents or uses a different model, the founder can edit those workloads individually. Budget alerts remain a proposal because the calculator has no live billing feed.

## JN — AI/ML engineer

Seed-stage company, 15 people · About 15 minutes · Estimated monthly LLM API spend of $300–$450.

> We use premium models even for the simple repetitive doc tasks

> A lot of our requests could be done in batches

> Changing the model means testing for accuracy/latency

JN’s team had already identified work that could wait. The surprise was that no one had calculated the savings from delaying it. The notes give no measured share of eligible jobs, so there is no reliable dollar estimate for this team. JN suggested batch recommendations, cache opportunities and a latency filter.

TokenTrim already estimates batch and cache discounts. The new checklist asks users to separate interactive traffic from documents with flexible deadlines before setting the batch share. A team could first keep its current model and measure whether a batch finishes before the document is needed. That isolates a scheduling decision from the extra accuracy tests required for a model change.

For the remaining live traffic, the checklist calls out repeated prompt prefixes and response time measurement. A latency filter remains open because a provider's price alone cannot predict response times for a particular workload.

## Earlier AI simulations

The following examples are separate calculator tests and do not count toward the interview total.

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
