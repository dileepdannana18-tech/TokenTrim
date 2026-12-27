# User interviews

[Read the full notes, excerpts and product decisions](CUSTOMER_CONVERSATIONS.md)

Dileep confirmed that each of the three calls lasted about 15 minutes and that the nine quotations match the participants’ words. Initials protect participants’ privacy. The full notes explain how earlier AI examples relate to the write-up.

| Account | Question raised | Change in the [results panel](app/Savings.tsx) |
| --- | --- | --- |
| [AR](CUSTOMER_CONVERSATIONS.md#ar--backend-developer) | Would a cheaper model preserve classification quality? | Compare both models on the same examples and define unacceptable mistakes. |
| [S](CUSTOMER_CONVERSATIONS.md#s--startup-founder) | What happens to the bill as volume grows? | Show the current monthly estimate with a hypothetical 20% increase in requests. |
| [JN](CUSTOMER_CONVERSATIONS.md#jn--aiml-engineer) | Which document jobs can wait? | Separate batchable work from live traffic and check caching and response times. |

Open **What should I check before switching?** under the calculator results. Budget alerts, automated accuracy tests and measured latency filters remain proposals.

The [interview guide](INTERVIEW_GUIDE.md) and the synthetic calculator tests serve different purposes. The tests establish arithmetic behavior only.
