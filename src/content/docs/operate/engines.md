---
title: Connect engines
summary: Add an engine, map model names, and read its health status correctly.
---

# Connect engines

An engine is a server that does model work: chat, pictures, speech or video. The gateway keeps a record for each engine. The record holds its address, its model names, its health probe and any changes the gateway makes to requests for it.

These records are settings. Use the values for the engines you actually run. No engine or model name in these docs is required.

## Add an engine

1. Open **Engines**, in the **Gateway** group of the menu, and select **Add engine**.
2. Choose the server kind and enter its address as seen from the gateway. In Docker Compose, see [Connect to an engine on the same computer](../start/install.md#connect-to-an-engine-on-the-same-computer).
3. If the engine needs a key, put the key in an environment variable of the gateway, and enter the variable's name in **Key environment variable**. In Docker Compose, add the variable to the `.env` file in the repository, then run `docker compose up -d` again.
4. Select **Continue**. Read what the engine can do and select the abilities you want.
5. Keep or rename the model names the dialog found. Select **Continue**, name the engine and select **Add engine**.

Then check the engine's status and send a real request, for example from **Try**, before you tell other people to use it.

## Change an engine safely

- Save a copy of the current settings before you change them.
- Change one engine at a time.
- After the change, check both its status and a real request.

The gateway applies a saved change without a restart.

## Use the computer for something else for a while

A mode keeps some engines out of use for a while, for example while the computer trains a model. Only the owner can make a mode or turn it on. The engines' own settings stay as they are.

1. Open **Engines**. Under **Modes**, select **Make a mode**.
2. Give it a name, such as `Reserved for training`. You can add a reason for people to read. Under **Keep these engines off**, select the engines, then select **Save mode**.
3. Open the mode's actions menu and select **Turn on with an end time**. Enter the time under **End**.
4. Keep **Go back to normal** if the mode should end by itself at that time. Choose **Only remind me** if you want to end it yourself. Then select **Turn on**.

To start without an end time, select **Turn on** next to the mode. Only one mode can be on: turning on another one ends the first.

Each engine finishes the work it has, then stops. Before you start your other work, read the panel at the top of **Engines**. It names every engine that is still running or may still use memory. In the same panel you can change the end time or select **Back to normal**.

While a mode is on, a request for one of its engines is refused, and the answer gives your reason. After the mode ends, an engine starts again with the next request that needs it.

## Read health status

A health probe can report one of three things: healthy, not healthy, or unknown. Unknown does not mean healthy.

An engine record can declare positive health evidence:

- `health_endpoint`: the address the gateway probes.
- `health_success_path`: a dot-separated path into the probe's JSON response.

For example, if a probe response contains a `system` object, set `health_success_path` to `system`. A 2xx response whose selected value is not null and not false counts as healthy. Explicit failure, starting and busy states take precedence.

Without a success path, a 2xx JSON response counts as healthy only when it says so in a common form: a non-empty model list, a `status` of `ok`, `up`, `healthy` or `ready`, or a true `ready`, `available`, `ok` or `healthy` field. Any other response stays unknown. That is why `/v1/models` works for an OpenAI-compatible engine.

## Change request and response shapes

Some engines need small changes to requests, such as a renamed or dropped parameter. Put these in the engine record as data, not in the gateway's code.

Before you change one, save an example request and response with secrets removed. After the change, compare the new request, response and errors. Test with the value left out as well as with it set. A healthy probe does not prove that the request is right.

Read [Engines and models](../concepts/engines-and-models.md) for how engines, models and workflows fit together, and [Troubleshooting](troubleshooting.md) when an engine is reachable but requests fail.
