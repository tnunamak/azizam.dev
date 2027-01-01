---
title: First run
summary: Create the owner account, connect a chat engine, and get a first reply in your app.
---

# First run

This tutorial takes a new gateway to its first reply. You create the owner account, connect one chat engine, create an app key and send a message.

Before you start, [install Azizam](install.md) and make sure your chat engine is running with a model loaded.

The examples below use the default port, 5000. If you changed AZIZAM_PORT during installation, replace 5000 in every URL on this page with that port. Run curl on the gateway computer. The app URL also assumes the app runs directly on that computer. For an app on another device or in another container, first configure a reachable gateway address using the Security guide.

## 1. Create the owner account

On the computer that runs the gateway, open:

```text
http://127.0.0.1:5000/setup
```

Create the owner account. The owner can configure the gateway and invite other people.

## 2. Connect your engine

1. Open **Engines**, in the **Gateway** group of the menu, and select **Add engine**.
2. Choose the kind of server. For Ollama, choose **Server with its own model list**. For LM Studio, llama.cpp, vLLM and similar servers, choose **Any OpenAI-compatible server**.
3. Enter the address. It must work from where the gateway runs. For an engine on the same computer, see [Connect to an engine on the same computer](install.md#connect-to-an-engine-on-the-same-computer). If the engine needs a key, enter the engine's key here, not an app key.
4. Select **Continue**. The gateway sends a few harmless requests to the engine and shows what it can do. Keep **Chat** ticked.
5. Select **Continue** again. Keep or change the model names it found. Apps use these names, so write one down.
6. Select **Continue**, name the engine and select **Add engine**.

Other tasks, such as pictures, video and music, depend on the engines you add for them. For now, choose the chat model you just connected.

If a check fails, your choices stay. Fix what the message names and check again. The screens say what can be done next, and when nothing can run yet.

This tutorial uses `my-chat` as the model name. It is an example, not a built-in model. Use the name you wrote down.

To check it, open **Try**, choose **Chat**, select the model you just added under **Model name**, write a short message in **Prompt** and select **Run**. A reply there means the gateway, the model name and the engine work together. If it fails, see [Read health status](../operate/engines.md#read-health-status).

The engine and its model names are settings. You can change or replace them later without changing the gateway.

## 3. Create an app key

Open **Apps & keys**. Select **New app**, name it, choose **You** as who it acts for, and select **Create app and key**.

Save the key when it appears. It is shown only once.

Use app keys in apps. Do not put an admin key in an app.

## 4. Get a first reply

In your app, use these settings:

- Base URL: `http://127.0.0.1:5000/openai/v1`
- API key: the app key you saved
- Model: `my-chat`

Send a short message from your app, or use the curl request below. A reply means that the app key, gateway, model mapping and engine work together; a gateway health check alone does not establish this.

### Send the same request with curl

Run this example in Bash on the gateway computer. If your terminal uses another shell, run bash first. It reads the key without echoing it and asks for a streamed reply. Your curl must support --fail-with-body.

```bash
read -r -s -p 'App key: ' AZIZAM_API_KEY && printf '\n' &&
curl --no-buffer --fail-with-body --silent --show-error \
  http://127.0.0.1:5000/openai/v1/chat/completions \
  -H "Authorization: Bearer $AZIZAM_API_KEY" \
  -H 'Content-Type: application/json' \
  --data '{"model":"my-chat","stream":true,"messages":[{"role":"user","content":"Say hello in one sentence."}]}'
unset AZIZAM_API_KEY
```

The reply arrives as a stream of events. The text is in `choices[0].delta.content`. The stream ends with `data: [DONE]`.

### If there is no reply

- **The request is refused.** Check that you used an app key, not an admin key, and that you copied all of it.
- **The model is not found.** Open **Models** to see the model names your key can use.
- **The engine is busy or starting.** Check **Status**, then try again.

See [Troubleshooting](../operate/troubleshooting.md) for error codes.

## Next steps

- [Invite people](../operate/invite-people.md) to use your gateway.
- [Connect more engines](../operate/engines.md) for images, video or audio.
- Before other devices connect, read [Security](../operate/security.md).
- Before you upgrade, read [Upgrade and back up](../operate/upgrade-and-backup.md).
