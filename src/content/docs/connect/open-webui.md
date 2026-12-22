---
title: "Connect Open WebUI"
summary: "Set up Open WebUI to connect through your gateway."
---

# Connect Open WebUI

Use these settings to configure Open WebUI as a Client for your gateway.

## Key setup

**Status:** documented
**Checked:** 2026-10-13

### Settings

- **URL:** `https://<your gateway>/openai/v1`
- **API Key:** `<your key>`
- **Model IDs:** `<model name>`

### Steps

1. Open Admin Panel, then Settings, then Connections.
2. Under OpenAI API, choose Add Connection.
3. Fill in these fields, then choose Verify Connection and Save.

> Note: Tested with Open WebUI v0.11.4 using host networking and non-streaming.

Source: [Open WebUI's own documentation](<https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/starting-with-openai-compatible/>)

## Creations in each person's Library

When several people use one Open WebUI, it has one key, so the gateway does not know who made a picture. You can let Open WebUI say who is signed in there. If that person's email address matches exactly one person in the gateway, the pictures, videos and audio they make are then in their own Library, and in no one else's.

**Status:** documented
**Checked:** 2026-12-22

### Before you start

- Open WebUI 0.9.6 or later.
- Its key belongs to a service app. See [Apps and keys](../concepts/apps-and-keys.md).
- Each person uses the same email address in Open WebUI and in the gateway.
- People can't change their own email address in Open WebUI. The gateway matches people by email, so someone who could change theirs could act as someone else.
- Every model, picture, audio and tool service in Open WebUI is one you trust. Open WebUI sends the signed-in person's name and email to all of them, not only to the gateway. Tell the people who use it.

### Steps

1. In the gateway, open **Apps & keys**.
2. Open the menu of the Open WebUI app and select **Creations in each person's Library…**.
3. Select **Turn on**. The gateway shows two settings, `ENABLE_FORWARD_USER_INFO_HEADERS` and `FORWARD_USER_INFO_HEADER_JWT_SECRET`. The second is a secret that is shown only now, so copy both before you close the dialog.
4. Add both to the environment settings of Open WebUI, where it is hosted, then restart it. If someone else runs Open WebUI, turn this on only if you trust them to say correctly who is signed in, and send them the secret in a safe way.

If an email address matches no one here, or more than one person, the request still runs, and the file is in no one's Library. Creations made before you turned this on stay as they were. The app keeps its own access plan and budget.

## MCP setup

**Status:** documented
**Checked:** 2026-10-13

**Authentication:** Sign in or use a Key.

### Settings

- **Server URL:** `https://<your gateway>/mcp`

### Steps

1. An admin adds an MCP (Streamable HTTP) tool server with the server address.
2. Choose OAuth 2.1 (dynamic registration) so each person signs in, or Bearer with a key.
3. Do not choose the OAuth or Session modes: they send Open WebUI's own sign-in, which this server refuses.

Source: [Open WebUI's own documentation](<https://docs.openwebui.com/features/extensibility/mcp/>)
