---
title: Install Azizam
summary: Start the gateway with Docker Compose and connect it to an engine on the same computer.
---

# Install Azizam

This page installs the gateway with Docker Compose on one computer. At the end, the gateway runs on that computer and its setup page opens in a browser.

Azizam is open source and has no numbered release yet. These steps install the newest code. They were run on Ubuntu Linux. Mac and Windows are not tested.

## Before you start

You need:

- A Linux computer with Git and Docker, including the Docker Compose plugin.
- Network access to download container images and build dependencies.
- An engine: a server that runs a chat model, such as Ollama, LM Studio, llama.cpp or vLLM. It can run on this computer or another one. Most engines want a graphics card. You connect it in [First run](first-run.md).

Each kind of work needs its own engine:

| To get | You need |
| --- | --- |
| Chat | A chat server, as above |
| Speech and transcription | A server with OpenAI-style audio routes, such as Kokoro-FastAPI or Speaches |
| Pictures, video and songs | ComfyUI with its model files, and [the install without Docker](#install-without-docker) |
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

The first start downloads and builds everything. It took under four minutes on a test machine with a fast connection.

When the gateway is running, open this address in a browser on the same computer:

```text
http://127.0.0.1:5000/setup
```

You do not need a `.env` file for a local engine that does not require credentials. For a host-based engine or one that requires a key, complete the connection setup below before continuing with [First run](first-run.md).

The gateway health check probes `/health`; a running or healthy gateway does not prove that an engine can answer. The `litellm` sidecar waits for `/app/data/litellm.config.yaml` before starting its server, so a running sidecar container alone is not a readiness check. Finish engine setup and send the real request in First run.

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

The picture, video and song workflows that come with Azizam run in ComfyUI, on the same computer as Azizam. To add ComfyUI, Azizam needs to see its folder, and a container does not see it. So install Azizam directly on the computer that has ComfyUI and the graphics card.

You need Git, [uv](https://docs.astral.sh/uv/getting-started/installation/) and Node.js 22 with npm. Then run:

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

This part is not easy yet. On 25 December 2026 we followed these steps on a new installation. Azizam reached ComfyUI and sent it a job. The model files were not there, so no picture was made.

ComfyUI needs its own Python environment inside its folder, named `.venv` or `venv`. Azizam does not accept a ComfyUI that uses Conda or the system's Python.

After the owner account exists:

1. Open **Settings**. At **Engine folders**, type the full path of the folder that ComfyUI is in, and select **Add folder**. For a ComfyUI in `/srv/engines/ComfyUI`, that is `/srv/engines`.
2. Open **Engines**, select **Add engine**, and choose **Workflow image engine**.
3. In **Folder**, type the full path of the ComfyUI folder itself, the one that holds `main.py`. Azizam fills in a free port and shows a command. Copy the command.
4. Select **Continue**, name the engine, and select **Add engine**.
5. Stop any ComfyUI that is already running. Then run the copied command in a second terminal, and leave it open. The dialog says that Azizam starts the engine when it is needed. For pictures, video and songs it does not do that yet.
6. Open the engine in Azizam and select **Check now**. Without the model files, the answer is **Nothing recognised**, also when Azizam reached ComfyUI.

You find and download the model files yourself. They are large, and each kind of work needs its own. Azizam does not list the missing files yet. In the code, each file in `manifests/workflows` names the model files it loads, and most give the page they come from.

## Where your data lives

| Data | Where | Kept when you replace the container |
| --- | --- | --- |
| Accounts, apps, keys, settings and receipts | Named volume `gateway-data`, at `/app/data` | Yes |
| Creations (pictures, audio, video) and the key that signs download links | Named volume `gateway-cache`, at `/app/cache` | Yes |

Keep both volumes when you rebuild or replace containers. `docker compose up -d --build` keeps them. `docker compose down --volumes` deletes them, and so does `docker volume rm`. If you installed an earlier version that kept creations inside the container, download the creations you want to keep before your first upgrade. They are not in the new volume.

Read [Upgrade and back up](../operate/upgrade-and-backup.md) before you replace an installation.

## Next step

[First run](first-run.md): create the owner account, connect your engine and get a first reply.
