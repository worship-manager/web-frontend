---
draft: false
title: "Sending Worship Manager to OBS or vMix with NDI"
snippet: "Put your song words, verses and slides in OBS, vMix or another program that takes NDI"
image: {
    src: "/blog/streaming-with-ndi.webp",
    alt: "The NDI settings in Worship Manager, with the output on"
}
publishDate: "2026-07-25 12:00"
category: "Features"
author: "Worship Manager"
tags: [features, ndi, streaming, obs]
---

If you already stream with OBS, vMix or something similar, Worship Manager can send it the words and slides over your network. The video travels over NDI, so you need no extra cable and no window capture.

NDI is part of the free version, with our logo on the picture. A [license](/pricing) takes the logo off.

## Do you need NDI?

Worship Manager can also stream by itself. The **Studio** tab, which needs a license, takes your cameras and sound and streams to YouTube, Facebook or another address. If you are starting from nothing, that is one program to learn instead of two.

Use NDI if you have a setup in OBS or vMix that you want to keep.

## Check that NDI is on

Worship Manager starts NDI by itself soon after it opens. To check, open **Settings** and scroll to **NDI**.

<picture>
  <source srcset="/blog/streaming-with-ndi-dark.webp" media="(prefers-color-scheme: dark)" />
  <img src="/blog/streaming-with-ndi.webp" alt="The NDI section of Settings, marked On, with its source name and number of connections" width="1394" height="538" loading="lazy" />
</picture>

- **On**, at the top right, means the picture is being sent. If it says **Off**, click **Start**.
- **Source name** is what to look for in the other program. It is the name of your computer followed by "Worship Manager Output".
- **Connections** is how many programs are receiving it.

**Unavailable** means NDI could not start on this computer. The reason is shown at the bottom of the section.

## Add it to OBS

1. Install the NDI plugin for OBS, if you have not already.
2. Add an **NDI Source** to your scene.
3. Choose the source with "Worship Manager Output" in its name.
4. Put it above your camera in the list of sources.

In vMix, add an NDI input and choose the same source.

## Put the words over a camera

Leave **Transparent background** on in the NDI settings. The space around the words is then see-through, so your camera shows behind them. Turn it off, and click **Save changes**, if you would rather have a black background.

Large centered words suit a projector but cover the person speaking. You can give the stream a look of its own:

1. In the **Songs** tab, click the **…** button at the top right and choose **Song look**.
2. Click **Stream**, then turn on **Different look on the stream**. The words move to the bottom of the picture.
3. Make any other changes and click **Save changes**.

Do the same for verses in **Scripture look**, which is behind the gear in the Bible tab.

## Run the service as usual

NDI and the room screen work at the same time. What you show in the room goes to OBS too.

If the room screen is off but a program is receiving the picture, the Room picture says **Live over NDI**. Someone may be watching, even with the projector off.

## If the source does not appear

- Check that both computers are on the same network. Guest Wi-Fi often stops devices from seeing each other.
- Allow Worship Manager and OBS through the firewall on each computer.
- Click **Stop** and then **Start** in the NDI settings.
- Turn on **Details** and look at **Last error**.

If the picture stutters, use a network cable instead of Wi-Fi.

## Where to go next

- [Building your song library](/blog/building-your-song-library)
- [Presenting scripture](/blog/presenting-scripture)
