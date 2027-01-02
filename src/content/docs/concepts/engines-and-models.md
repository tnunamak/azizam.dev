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

A saved copy of a workflow counts as ready only when the files it really uses are there.

A model in the catalog is not always loaded. An [access plan](access-plans.md) decides whether an app sees all configured models or only the ones available now, and whether a request may start a model that is not loaded.

## Backup models

A chat model cannot always answer: its engine is off or busy, or a subscription has reached its limit. The owner can give one name to a list of two to six chat models. An app asks for that name, and the first model that can answer does. A conversation that a backup model answered stays with that model for a while.

To make a list, open **Discover → Models** as the owner and choose **Make a list** under **Backup models**. Pick the models in the order to ask them. When decision models are available, **What it answers** also offers **Decisions** for quick answers such as yes or no, or a choice. A decision list can contain up to six models. Open **Options** for a model to see the settings it offers:

- **Effort**: how much the model thinks. It replaces the effort the app asked for.
- **Stop at**: for a chat model on a subscription, skip it once this much of the subscription is used. It uses the last known reading, so treat it as a brake and not as a hard limit. With no reading yet, the model is asked.
- **Move on after**: for a model followed by another, ask the next model if this one has not begun to answer after 0.1 to 600 seconds. Leave it blank for no limit of its own. The last model has no next model to ask.

What to expect:

- The next model is asked when a model is off, busy or out of allowance, or fails before any part of an answer reaches the app. It is not asked when the first model says that the request is wrong, or when the person may not use the first model. When no model answers, the app gets an error.
- The app gets one model’s answer. Once part of an answer has reached the app, no other model takes over. If the app stops the request early, no other model is asked.
- A model that cannot read a file in the newest message does not end the request. The next model in the list is asked, so a list can put a local model first and a plan model after it for PDFs. The same happens in a model group. See [Pictures and files](../api/openai.md#pictures-and-files).
- When a backup model answers, the conversation stays with it until an hour after its last answer. ChatGPT and Claude subscriptions count text they have just read for less than new text, so moving a long conversation back and forth would use them up faster. While the conversation stays, `x-azizam-fallback` says `conversation_kept`. Azizam tries the list again when that model fails, or when the app shortens the conversation to less than half. A local model earlier in the list is also tried again at the next message, once Azizam has not seen it fail for 10 minutes.
- The conversation goes to each model that is tried. If the list has models from online providers, each provider that is tried receives the conversation, and each try can use its allowance or cost money.
- Each person still gets only the models their access plan allows. A paid provider lower on the list also needs the plan's permission to use a paid provider when an engine is unavailable.
- The reply says which model answered, in the `model` field and in the `x-azizam-model` header. When the list moved on, `x-azizam-fallback` says why. Each model that was tried has its own receipt.
- An app that asks for a model by its own name never moves to another model.

If an app has its own list of fallback models, turn that off when it uses such a name. Each retry of the app is a new request that can go through the list again, so keep its retries few.

Speech works the same way. When more than one speech engine serves a model, the gateway asks an engine that speaks the language of the text, when the owner has written down which languages each engine speaks. See [Speech engines and languages](../operate/engines.md#speech-engines-and-languages).

To add or change an engine, see [Connect engines](../operate/engines.md).
