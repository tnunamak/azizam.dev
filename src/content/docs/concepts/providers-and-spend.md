---
title: Providers and spend
summary: How permission to use a paid provider works, and why recorded spend is not a bill.
---

# Providers and spend

A provider is a remote service that the gateway can send requests to. Most providers charge for use.

## Permission to use a provider

Each access plan has a list of allowed providers. A request for a provider that is not on the list is refused.

Paid fallback is a separate permission. Allowing a provider does not allow the gateway to fall back to it when a local engine is unavailable. A local model that is down does not become a paid request unless you set that up.

## Spend settings

An access plan can hold a per-request limit, a daily budget and a monthly budget, in US dollars. All apps on the plan share its budgets. The daily budget covers the last 24 hours. The monthly budget covers the calendar month.

Before a paid request, the gateway estimates its cost and reserves it against the budgets. It refuses the request if the reservation would go over a limit. After the request, it records the actual cost. Requests that are already running can take spend past a budget.

When a budget is set, the gateway refuses paid requests whose cost it cannot estimate. A charge that is not yet reconciled blocks further paid requests.

Set a spending limit with the provider too.

## Use a ChatGPT or Claude plan you already pay for

The owner can connect a ChatGPT or Claude subscription, so that requests use the plan instead of a paid API.

1. Open **Providers**. Under **Subscriptions**, select **Connect** next to the subscription.
2. Sign in on the provider's page, and follow the instructions to finish.
3. Add the subscription to the access plans of the people and apps that may use it. Connecting alone gives nobody access.

Plan models read pictures and PDF files that an app sends with a chat or that a tool returns. They call the tool an app demands. They also answer in a fixed JSON form when an app asks for one. The model list says which models take pictures and files. See [Pictures and files](../api/openai.md#pictures-and-files).

Open the subscription to see two kinds of numbers. **Plan limits** are what the provider reports: how much of each limit is used, when it resets and when the gateway last read it. If the provider sends no number, or the last one is too old, the page says so. **Used through Azizam** counts only the requests that this gateway sent in the last 24 hours and 7 days, not what you use elsewhere.

**Disconnect** stops requests from using the subscription at once. It does not cancel the subscription. A request moves to a paid route only if its access plan allows that. If you connect again, the access you gave stays as it was.

## Recorded spend is not a bill

Usage adds up the costs recorded in receipts. Some requests have no recorded cost. Usage shows how many requests have a measured cost, and how many paid requests have an unknown cost.

A total of zero with no measured requests does not prove that nothing was spent. Use the provider's billing records to check what it actually charged.

See [Receipts and usage](receipts-and-usage.md).
