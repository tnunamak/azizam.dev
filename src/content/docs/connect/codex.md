---
title: "Connect Codex"
summary: "Set up Codex to connect through your gateway."
---

# Connect Codex

Use these settings to configure Codex as a Client for your gateway.

Pictures and PDFs sent with a chat go to the model you choose. A model on your Claude plan or your ChatGPT plan can read them. A local model that cannot read a file says so. See [Pictures and files](../api/openai.md#pictures-and-files).

## Key setup

### Settings

- **base_url:** `https://<your gateway>/openai/v1`
- **GATEWAY_API_KEY:** `<your key>`
- **model:** `<model name>`

### Steps

1. Add this to ~/.codex/config.toml.
2. In the shell that starts Codex, set GATEWAY_API_KEY to your key.

### Example

```toml
model = "<model name>"
model_provider = "azizam"

[model_providers.azizam]
name = "Azizam"
base_url = "https://<your gateway>/openai/v1"
env_key = "GATEWAY_API_KEY"
wire_api = "responses"
```

Source: [Codex's own documentation](<https://learn.chatgpt.com/docs/config-file/config-advanced#custom-model-providers>)
