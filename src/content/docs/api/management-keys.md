---
title: Management keys
summary: Manage your account, or the whole gateway if you are the owner, from a script, an agent or the command line.
---

# Management keys

A management key lets a script or an agent do what you do on the gateway's website: read your usage, manage your apps and their keys, or change your settings. It acts as you. If you are the owner, it can also do the owner's actions.

It is not an app key. An app key sends requests to models. The management routes refuse app keys.

## Make a key

1. Open **Account**.
2. Under **Management keys**, select **Make a key**.
3. In **Key name**, enter the script or agent that will use it.
4. Select **Manage** to let it make changes, or **Read only**.
5. Under **Lasts for**, choose 30 days, 90 days, 180 days or 1 year.
6. Select **Make key**. Copy the key to a private place. It is shown only once.

A management key cannot make another management key. Only a person who is signed in can make one.

The list shows when each key was last used. Select **Revoke** to stop a key at once. Signing out, also everywhere, does not stop management keys.

## Find an action

Open `/docs` on your own gateway, or select **See every action** next to your keys. The page lists each action, what it needs, and whether it is for every person or for the owner. Send the key as a bearer token:

```sh
export AZIZAM_BASE_URL='https://<your gateway>'
read -rs AZIZAM_MANAGEMENT_KEY && export AZIZAM_MANAGEMENT_KEY
curl --fail-with-body -sS "$AZIZAM_BASE_URL/me/api/activity" \
  -H "Authorization: Bearer $AZIZAM_MANAGEMENT_KEY"
```

A few actions work only in a browser, because they belong to a sign-in: signing in and out, making a management key, and approving an app that asks to connect.

## Use the command line

[Restish](https://rest.sh/) builds its commands from the gateway's own description of its actions, so there is no separate program to keep up to date. These steps were tested with Restish 2.3.0. They keep the key in a settings file that only you can read.

```sh
umask 077
export RSH_CONFIG="$PWD/azizam-restish.json"
test -e "$RSH_CONFIG" || printf '{}\n' > "$RSH_CONFIG"
curl --fail-with-body -sS "$AZIZAM_BASE_URL/openapi.json" \
  -H "Authorization: Bearer $AZIZAM_MANAGEMENT_KEY" > azizam-openapi.json
restish api connect azizam "$AZIZAM_BASE_URL" \
  'prompt.credentials.OwnerBearer.token: set-below' \
  'prompt.credentials.ManagementKey.token: set-below' \
  --spec "$PWD/azizam-openapi.json" --replace --yes < /dev/null
python3 - <<'PY'
import json, os
path = os.environ["RSH_CONFIG"]
with open(path) as file:
    settings = json.load(file)
profile = settings["apis"]["azizam"]["profiles"]["default"]
for credential in profile["credentials"].values():
    credential["auth"]["params"]["token"] = os.environ["AZIZAM_MANAGEMENT_KEY"]
with open(path, "w") as file:
    json.dump(settings, file, indent=2)
PY
```

Then list the commands and run one:

```sh
restish azizam --help
restish azizam account-get-activity -o json
restish azizam account-post-apps 'name: My script' -o json
```

Commands that start with `account-` act on your own account. Commands that start with `owner-` need the owner's key. After you upgrade the gateway, run the steps again to get its new actions.

Keep the key private, and revoke it when you no longer need it. See [Security](../operate/security.md).
