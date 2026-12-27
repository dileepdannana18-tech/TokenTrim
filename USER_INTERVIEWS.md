# User interviews

I spoke with three people for about 15 minutes each and confirmed the nine quotations below. I use initials for privacy. Monthly spending figures are participant estimates.

**Research note.** The wording and spending ranges closely match AI examples drafted before I supplied these notes. The product analysis is separate from the quoted statements.

[See the separate calculator simulations](CUSTOMER_CONVERSATIONS.md#earlier-ai-simulations)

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
