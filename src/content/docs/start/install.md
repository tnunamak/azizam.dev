---
title: Install Azizam
summary: Start the gateway with Docker Compose or directly on Linux, and connect your engines.
---

# Install Azizam

This page installs the gateway with Docker Compose on one computer. At the end, the gateway runs on that computer and its setup page opens in a browser.

## Before you start

You need:

- A Linux computer with Git and Docker, including the Docker Compose plugin.
- Network access to download container images and build dependencies.
- An engine for what you want to do. For chat, this could be Ollama, LM Studio, llama.cpp or vLLM running on this computer or another one. Connect your chat engine in [First run](first-run.md).

Each kind of work needs an engine that supports it. An engine can support more than one kind:

| To get | You need |
| --- | --- |
| Chat | A chat server, as above |
| Speech | A speech server with an OpenAI-style audio route, such as Kokoro-FastAPI |
| Transcription | A server that turns recordings into text, with an OpenAI-style transcription route |
| Pictures, video and songs | ComfyUI with its model files: [already running](#add-comfyui-that-already-runs), or [started by Azizam without Docker](#install-without-docker) |
| Pictures only | Or AUTOMATIC1111 or Forge, started with its web API on |

Compose starts two containers: the gateway and its execution sidecar. Neither one downloads a model.

## Start the gateway

Get the code and start it:

```sh
git clone https://github.com/tnunamak/azizam.git
cd azizam
docker compose up -d
docker compose ps
```

The first start downloads and builds everything, which takes a few minutes.

When the gateway is running, open this address in a browser on the same computer:

```text
http://127.0.0.1:5000/setup
```

You do not need a `.env` file for a local engine that does not require credentials. For a host-based engine or one that requires a key, complete the connection setup below before continuing with [First run](first-run.md).

## Use a different port

The gateway publishes port 5000 on the computer's loopback address only. Other devices cannot reach it yet. See [Security](../operate/security.md) before you open it to other devices.

To use another port, set `AZIZAM_PORT` when you start Compose. This example uses 5001:

```sh
AZIZAM_PORT=5001 docker compose up -d
```

Then open `http://127.0.0.1:5001/setup`. Use the same setting every time you run a Compose command that recreates the gateway.

## Connect to an engine on the same computer

Azizam runs in containers, so `127.0.0.1` there means the container and not your computer. Use the name `host.docker.internal` instead:

| Engine | Address to enter in Azizam |
| --- | --- |
| Ollama | `http://host.docker.internal:11434` |
| An OpenAI-compatible server on port 8080 | `http://host.docker.internal:8080/v1` |

Most engines listen only to their own computer at first, and the containers cannot reach them. Make the engine listen on all addresses. For Ollama that runs as a service, run `sudo systemctl edit ollama`, add these lines, then run `sudo systemctl restart ollama`:

```ini
[Service]
Environment="OLLAMA_HOST=0.0.0.0:11434"
```

This also opens the engine to your home network. Use your firewall to limit who can reach it.

Check the path from the container. This prints `200` when it works:

```sh
docker compose exec gateway python3 -c "import urllib.request as r; print(r.urlopen('http://host.docker.internal:11434/api/tags', timeout=5).status)"
```

If the Compose network conflicts with another network on your computer, set `AZIZAM_DOCKER_SUBNET` and `AZIZAM_DOCKER_GATEWAY` together. See [Configuration](../reference/configuration.md#listener-and-network).

## Configure engine credentials

Skip this section if your engine does not require a key. Otherwise, choose an environment variable name, such as `MY_ENGINE_API_KEY`, and put its value in the repository's local `.env` file. Keep that file private; do not commit it or paste the value into the browser's **Key environment variable** field.

The supplied Compose file loads `.env` into the gateway, but not into the `litellm` sidecar. Pass the engine credential to the sidecar too. Add this setting under `services.litellm` in a file named `compose.override.yaml` next to the supplied Compose file:

```yaml
services:
  litellm:
    environment:
      MY_ENGINE_API_KEY: ${MY_ENGINE_API_KEY:?Set MY_ENGINE_API_KEY in .env}
```

Use your chosen variable name in both places. This forwards only that variable to the sidecar rather than every value in `.env`. Then recreate the containers so both processes receive the new environment:

```sh
docker compose up -d
```

In First run, enter `MY_ENGINE_API_KEY` (the name, not its value) as the engine's key environment variable. Repeat the recreation after changing its value. `AZIZAM_LITELLM_API_KEY` is the gateway-to-sidecar credential; it is not your engine provider key.

## Install without Docker

Install Azizam directly on Linux to let it start ComfyUI from its folder. To [connect a running ComfyUI](#add-comfyui-that-already-runs), use either installation.

You need Git, curl, the GNU coreutils commands `sha256sum` and `timeout`, [uv](https://docs.astral.sh/uv/getting-started/installation/) (with Python 3.12 available to it), and Node.js 22 with npm. Then run:

```sh
git clone https://github.com/tnunamak/azizam.git
cd azizam
npm --prefix web ci
npm --prefix web run build
AZIZAM_REQUIREMENTS_FILE=tests/requirements-hermetic.lock AZIZAM_REQUIREMENTS_HASHES=true ./start.sh
```

Leave the terminal open. When the gateway answers, open `http://127.0.0.1:5000/setup` on the same computer.

An engine on this computer can keep listening only to its own computer. Its address is then `http://127.0.0.1:11434` for Ollama, or `http://127.0.0.1:8080/v1` for a server on port 8080.

### Add ComfyUI

You need [ComfyUI](https://docs.comfy.org/installation/system_requirements) with its own Python environment inside its folder, named `.venv` or `venv`. On Linux it also needs a C compiler: on Ubuntu, `sudo apt install gcc libc6-dev`.

Download the three model files for a first picture with Krea 2 Turbo. Run these commands in the ComfyUI folder.

```sh
P=https://huggingface.co/Comfy-Org/Krea-2/resolve/main
curl -L --create-dirs -o models/diffusion_models/krea2_turbo_int8_convrot.safetensors $P/diffusion_models/krea2_turbo_int8_convrot.safetensors
curl -L --create-dirs -o models/text_encoders/qwen3vl_4b_fp8_scaled.safetensors $P/text_encoders/qwen3vl_4b_fp8_scaled.safetensors
curl -L --create-dirs -o models/vae/qwen_image_vae.safetensors $P/vae/qwen_image_vae.safetensors
```

Create your owner account, as in [First run](first-run.md). Pictures need no chat engine. Then:

1. Open **Settings**. At **Engine folders**, select **Edit**, type the full path of the folder that ComfyUI is in, and select **Add folder**. For a ComfyUI in `/srv/engines/ComfyUI`, that is `/srv/engines`.
2. In **Settings**, at **Computer commands**, allow Azizam to start programs on this computer. Azizam starts ComfyUI itself.
3. Open **Engines**, select **Add engine**, and choose **Workflow image engine**. Under **Who starts it?**, choose **Azizam starts it from its folder**.
4. In **Folder**, type the full path of the ComfyUI folder itself, the one that holds `main.py`. Azizam fills in a free port.
5. Select **Continue**, name the engine, and select **Add engine**. Saving does not start it.
6. Open **Try**, then **Make a picture**. Under **Model name**, choose **Krea 2 Turbo**, describe a picture in **Prompt**, and select **Run**. On the first run, Azizam starts ComfyUI if it is stopped, and ComfyUI loads the model.

For more models, open the engine and select **Check now**. It says how many of the workflows that come with Azizam can run. The **Workflows** page names the files that the others still need.

## Add ComfyUI that already runs

Use this method when another program starts ComfyUI on the same computer. Azizam sends it work and leaves it running.

- **Azizam installed directly on Linux:** use `http://127.0.0.1:8188` if ComfyUI uses its usual port.
- **Azizam in Docker:** use `http://host.docker.internal:8188` if ComfyUI uses its usual port. [Follow the same-computer setup above](#connect-to-an-engine-on-the-same-computer) so the container can reach the engine.

1. Open **Engines**, select **Add engine**, and choose **Workflow image engine**.
2. Under **Who starts it?**, choose **It already runs, at an address**.
3. Enter the address and select **Continue**. Tick the abilities you want to use. If **What the others need** appears, open it to see which files and nodes are missing.
4. Select **Continue** through the model list and name the engine. Select **Add engine**.
5. Once a picture workflow is available, use **Try → Make a picture** and select it under **Model name**, then describe the picture and select **Run**.

Install the files and nodes listed for the Azizam workflow you want to use. For **Krea 2 Turbo**, use [the three model files above](#add-comfyui).

## Where your data lives

| Data | Where | Kept when you replace the container |
| --- | --- | --- |
| Accounts, apps, keys, settings and receipts | Named volume `gateway-data`, at `/app/data` | Yes |
| Creations (pictures, audio, video) and the key that signs download links | Named volume `gateway-cache`, at `/app/cache` | Yes |

The owner can later keep the Library on storage of their own, such as a NAS. Then older creations live there, and this computer keeps the ones used last. See [Keep the Library on your own storage](../operate/library-storage.md).

Keep both volumes when you rebuild or replace containers. `docker compose up -d --build` keeps them. `docker compose down --volumes` deletes them, and so does `docker volume rm`. If you installed an earlier version that kept creations inside the container, download the creations you want to keep before your first upgrade. They are not in the new volume.

Read [Upgrade and back up](../operate/upgrade-and-backup.md) before you replace an installation.

## Next step

[First run](first-run.md): create the owner account, connect your engine and get a first reply.
