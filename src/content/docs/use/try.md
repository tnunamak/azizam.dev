---
title: Try
summary: Send a message, make a picture, make speech, or turn audio into text in the browser.
---

# Try

Use **Try** to run a single request in the browser. When a result offers **Copy request as**, open it if you want to repeat the request from your own app.

## Choose a task and a model

1. Open **Try** and select the task you want. On a phone, swipe the row of tasks to see more.
2. Open **Model name** and choose a model (for **Videos and more**, choose a workflow under **What to use**).
3. Read any availability message before you run the task. If no connected engine can perform a task, the gateway does not offer those models in the list. A stopped or busy engine can still count as connected.

Some models show a paid label. A paid model sends your request to an outside provider.

## Send a message

1. Choose **Chat**.
2. Enter your message in **Prompt**.
3. Select **Run**.

The reply appears in the result area. Each run sends only the message in the box. Earlier replies are not sent as conversation history.

## Make a picture

1. Choose **Make a picture** and a model.
2. Describe the picture in **Prompt**.
3. Select **Run**.

While the picture is made, Try says that you can switch to another app and it keeps going.

To start from a picture you already have, for example to edit or upscale it, look under **Videos and more** for a workflow that accepts a picture.

## Make speech

1. Choose **Read text aloud** and a model.
2. Enter the words in **Prompt**.
3. Choose a **Voice** if the model offers a list. Otherwise, the model uses its default voice unless you enter a supported **Voice ID**.
4. Select **Run**.

Play the result in the audio player, or use the download link when one is shown.

## Turn audio into text

1. Choose **Transcribe a recording** and a transcription model under **Model name**.
2. Select an **Audio file**, or select **Record**. Select **Stop** when you finish recording.
3. Select **Run**.

The text appears in the result area. Recording replaces the selected audio file. Try transcribes the saved recording when you select **Run**.

For long-audio transcription, the gateway's default input limit is 512 MiB and its default duration limit is four hours. Your engine and gateway settings set the limit for your request. If the gateway refuses a recording for its size or duration, use a shorter recording. When a long recording is transcribed in parts, the gateway joins the text into one transcript.

If recording does not start, check that the browser can use the microphone, or choose a file.

## Run a workflow

A workflow is a named task, such as making a video or a piece of music. The gateway shows the workflows it offers, along with their availability.

1. Choose **Videos and more**, then choose a workflow under **What to use**.
2. Fill in the fields it shows, and add any files it asks for.
3. Select **Run**.

If a required input is missing, the form points to it. When the gateway accepts a job, its status updates automatically while you watch. A job may be waiting its turn, or making the result. Work on a video, picture or song can continue if you close Try. Open it in Library when it is ready. Use the download link if the result offers one.

For a long song or video, a usual-time estimate uses finished work of similar length when enough history exists. Treat it as an estimate, not a deadline. If the job is paused or busy, read the reason before starting it again. A finished long video can say that some parts repeat.

## Make a long video from one picture

You give one picture. You get a video of about a minute, with the sound of the place in the picture.

There are two kinds. In one, the picture moves in small ways that fit it: an animal breathes and turns its ears, water in a landscape keeps moving, and a thing stays rigid while the light moves. The movement goes on across the joins between the short clips it is made from. In the other, you get a film with several shots of the same person, in the same clothes and place. Each shot is framed in its own way.

To order one in the app, open the picture in **Library** and select **Make a long video**, when it is shown. Choose the kind under **Which kind**, then select **Make a long video** again. In **Try** it is under **Long videos**, or under **More tools** when your gateway offers more than one such job. The app makes it about a minute long. Through the [API](../api/media-jobs.md#make-a-long-video-from-one-picture) you can also give a sentence that says what should happen, and a length: up to three minutes for the moving picture, and 40 to 90 seconds for the film with shots.

It runs as a job. On a graphics card it takes from several minutes to over half an hour, so you can leave the page and come back. The finished video is in **Library**. If it fails, the app shows the reason.

## Don't keep a prompt

Before you make a picture, speech or a workflow result, look above **Run** for **Don’t keep this prompt**. Turn it on when you do not want the prompt kept with the creation.

- The creation still goes to Library. The result can show **Prompt not kept**.
- Try remembers the switch for this browser session, when the browser allows it. Check it before later runs.
- Picture and workflow jobs with a prompt that is not kept cannot resume after a gateway restart.

If prompt keeping is already off, the row says **Prompts aren’t kept** instead. If you turned it off yourself, **Change** opens **Your settings**. If the owner turned it off for everyone, the row says so.

Read [Prompt saving](../concepts/prompt-saving.md) to learn what is kept and for how long.
