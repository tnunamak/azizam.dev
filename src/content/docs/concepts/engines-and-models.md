---
title: Engines and models
summary: Why the engines and models you can use depend on each gateway's settings.
---

# Engines and models

Every gateway has its own engines, so there is no fixed list of models for Azizam. Each gateway's catalog shows what that gateway offers.

## Engine, model and workflow

- An **engine** record describes a server that does model work: its address, health probe, priority and capabilities.
- A **model name** is the name apps use. The owner maps it to the engine's own model ID.
- A **workflow** is a named task, with the inputs it needs. A workflow runs on an engine.

For example, an owner could connect one engine for chat and another for pictures. That is an example of settings, not a promise that either engine exists on your gateway.

## Settings, not code

The owner can add, change, turn off and remove engine records. The gateway records each change in its activity history. You can change engine records without editing gateway code. A replacement still needs to support a protocol and capabilities that the gateway can use.

## Configured is not the same as running

A model in the catalog is not always loaded. An [access plan](access-plans.md) decides whether an app sees all configured models or only the ones available now, and whether a request may start a model that is not loaded.

## Backup models

A chat model cannot always answer: its engine is off or busy, or a subscription has reached its limit. The owner can give one name to a list of two to six chat models. An app asks for that name, and the first model that can answer does.

To make a list, open **Discover → Models** as the owner and choose **Make a list** under **Backup models**. Pick the models in the order to ask them. For each model you can also set:

- **Effort**: how much the model thinks. It replaces the effort the app asked for.
- **Stop at**: for a model on a subscription, skip it once this much of the subscription is used. It uses the last known reading, so treat it as a brake and not as a hard limit.

What to expect:

- The next model is asked when a model is off, busy or out of allowance, or fails before its first word. It is not asked when the request itself is wrong, or when the person may not use the first model.
- Nothing is sent twice. Once a model has started to answer, no other model takes over.
- Each person still gets only the models their access plan allows. A paid provider lower on the list also needs the plan's permission to use a paid provider when an engine is unavailable.
- When a model on your equipment cannot answer, the conversation goes to the next model on the list. If that model belongs to an online provider, the provider receives the conversation.
- The reply says which model answered, in the `model` field and in the `x-azizam-model` header. `x-azizam-fallback` says why the others did not. The request's receipt has the same facts.
- An app that asks for a model by its own name never moves to another model.

If an app has its own list of fallback models or retries, turn that off when it uses such a name. Otherwise each retry goes through the whole list again.

To add or change an engine, see [Connect engines](../operate/engines.md).
