---
title: OpenAI-compatible API
summary: Use Chat Completions, Responses and the media routes with OpenAI SDKs.
---

# OpenAI-compatible API

Set your SDK's base URL to `$AZIZAM_BASE_URL/openai/v1` and its API key to your app key. `/v1` also works as a base URL.

The routes cover chat completions, legacy completions, embeddings, models, images, audio and video. Which models and media tasks work depends on the gateway's engines and workflows.

Set the environment variables in the [API overview](index.md#set-up-your-environment) first.

## Chat with curl

```sh
python3 - <<'PY' | curl --fail-with-body -sS "$AZIZAM_BASE_URL/openai/v1/chat/completions" -H "Authorization: Bearer $AZIZAM_API_KEY" -H 'Content-Type: application/json' --data-binary @-
import json, os
print(json.dumps({"model": os.environ["AZIZAM_MODEL"], "messages": [{"role": "user", "content": "Say hello in one sentence."}]}))
PY
```

Add `"stream": true` to get the reply as a stream of events.

## Pictures and files

A chat request can carry a picture or a PDF with the words. A model on your Claude plan or your ChatGPT plan can read both. A local model that cannot read a file says so. With a list of [backup models](../concepts/engines-and-models.md#backup-models), the next model is asked instead.

Send a picture as an `image_url` part. The address is the picture itself, as a data URL, or a web address:

```sh
python3 - <<'PY' | curl --fail-with-body -sS "$AZIZAM_BASE_URL/openai/v1/chat/completions" -H "Authorization: Bearer $AZIZAM_API_KEY" -H 'Content-Type: application/json' --data-binary @-
import base64, json, os
picture = base64.b64encode(open("picture.png", "rb").read()).decode()
content = [
    {"type": "text", "text": "What is in this picture?"},
    {"type": "image_url", "image_url": {"url": "data:image/png;base64," + picture}},
]
print(json.dumps({"model": os.environ["AZIZAM_MODEL"], "messages": [{"role": "user", "content": content}]}))
PY
```

Send a PDF as a `file` part. The file itself goes in `file_data`, as a data URL:

```sh
python3 - <<'PY' | curl --fail-with-body -sS "$AZIZAM_BASE_URL/openai/v1/chat/completions" -H "Authorization: Bearer $AZIZAM_API_KEY" -H 'Content-Type: application/json' --data-binary @-
import base64, json, os
pdf = base64.b64encode(open("document.pdf", "rb").read()).decode()
content = [
    {"type": "text", "text": "Sum up this document in three sentences."},
    {"type": "file", "file": {"filename": "document.pdf", "file_data": "data:application/pdf;base64," + pdf}},
]
print(json.dumps({"model": os.environ["AZIZAM_MODEL"], "messages": [{"role": "user", "content": content}]}))
PY
```

In Responses, the parts are `input_image` and `input_file`, with the same addresses and `file_data`. A model on your ChatGPT or Claude plan also takes the web address of a PDF, as `file_url` in an `input_file` part. The provider opens that address itself, so it must be public. For every other model, send the file itself. A file ID from another service does not work.

On a Claude plan, one message holds at most 20 pictures and files together, and 20 MB of them. One picture is at most 9 MB, and is a JPEG, PNG, GIF or WebP file. A picture's web address must start with `https://`. If a web address in an older message has died, the chat goes on without that picture or PDF, and the model is told it is unavailable. A dead address in the newest message is refused with HTTP 400. On a ChatGPT plan, a dead address in an older message stops the chat too. Send the file itself if the chat will be long.

A file in an older message does not stop a local model. The file is left out, and the model is told a file was not shown. Only a file in the newest message is refused, with HTTP 400 and the code `files_not_accepted`.

The model list says what each model takes. In `/v1/models`, `architecture.input_modalities` holds `text`, and `image` and `file` when the model takes pictures and files. Plan models list all three. A backup list shows only what every model in it takes.

## Tools on plan models

Models on your ChatGPT or Claude plan take tools the way their provider does:

- `tool_choice` can demand a call: `required` for any tool, or one tool by name. It counts for that one request. If the model still makes no such call, a Claude plan answers with the error `plan_tool_choice_unmet`.
- A tool with `strict` set to `true` gets arguments that fit its schema. On a Claude plan the gateway checks them, and answers with the error `plan_strict_tool_mismatch` if they do not fit.
- A tool result can hold pictures and PDFs, so a model can look at a screenshot or a document that your tool returns.
- A schema can use `$ref` to point at its own definitions.

## Answers in a fixed JSON form

An app can ask for an answer in a fixed JSON form. Set `response_format` to `json_schema` with the schema, or to `json_object` for any JSON object. In Responses, set `text.format` the same way. Plan models follow the form. On a Claude plan, a schema that is not a valid JSON Schema is refused with HTTP 400 before the model is asked.

## Stopping a request

If the app stops a request early, Azizam stops the model too. The model does not keep working on an answer nobody will read, and no backup model is asked.

## Chat with Python

Install the `openai` package first.

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url=os.environ["AZIZAM_BASE_URL"].rstrip("/") + "/openai/v1",
    api_key=os.environ["AZIZAM_API_KEY"],
)
response = client.chat.completions.create(
    model=os.environ["AZIZAM_MODEL"],
    messages=[{"role": "user", "content": "Say hello in one sentence."}],
)
print(response.choices[0].message.content)
```

## Responses

The Responses API runs through the same chat pipeline. It supports streaming, function tools, image and file inputs, reasoning items and structured text output. See [Pictures and files](#pictures-and-files).

```python
response = client.responses.create(
    model=os.environ["AZIZAM_MODEL"],
    input="Say hello in one sentence.",
)
print(response.output_text)
```

You can retrieve or delete a stored response, and continue from it with `previous_response_id`. A stored response belongs to the app and person that created it. Any key of that app can read it. For anyone else, `previous_response_id` returns HTTP 404 with `previous_response_not_found`.

## Video

`POST /v1/videos` accepts multipart requests. To start a video from a picture, send the picture as the `input_reference` file part.

How long a video can be depends on the workflow. Read its limits in `/gateway/v1/capabilities`. Some workflows make a longer video by joining segments: `max_total_seconds` is the longest whole video, including any source video, and `segment_seconds` is the longest single segment. The defaults are 40 and 8 seconds, and the owner can change them.

## Live voice calls

An app can hold a live voice call on the owner's ChatGPT plan. It opens the call with its app key at `POST /v1/live/sessions`, in the shape of OpenAI's Live API with the `webrtc` transport. The sound then goes directly between the person's device and OpenAI.

The owner connects the plan's voice once and selects it in the access plans of the person and the app. The steps and an example request are in [Subscriptions](https://github.com/tnunamak/azizam/blob/main/docs/ops/SUBSCRIPTIONS.md) in the product repository.

## Limits

- Assistants, the Files API, batches and fine-tuning are not available. Their routes return HTTP 400 with `unsupported_operation`. Sending a file with a chat is different; see [Pictures and files](#pictures-and-files).
- Responses does not support `background`, `conversation`, `prompt`, cancel or input token counting.
- Hosted tools are left out, and the `x-azizam-omitted-tools` header names them. Forcing a hosted tool returns HTTP 400.
- Reasoning summaries are not produced.
- Realtime over WebSocket needs a speech engine. Realtime over HTTP, client secrets and SIP are not supported. WebRTC works for one thing: live voice calls on a ChatGPT plan, described above.
- Music and sound effects at `/v1/audio/generate` are a gateway extension, not part of the OpenAI SDK.

For picture work that should survive a lost connection, use [Media jobs](media-jobs.md). For every route and field, see the gateway's OpenAPI document (`/openapi.json` on your own gateway).
