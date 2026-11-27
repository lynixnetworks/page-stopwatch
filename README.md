# Page Stopwatch

A lightweight browser extension that displays a small stopwatch on webpages. It starts automatically after the page finishes loading, with a configurable delay.

Built as a simple side project. Nothing complicated.

## Features

- Automatically displays a stopwatch on supported webpages.
- Starts counting after the page has finished loading and the selected delay has passed.
- Configurable automatic-start delay (default: **5 seconds**; range: 0–3600 seconds).
- Start immediately, pause, resume, and reset the stopwatch.
- Exclude specific websites from displaying the stopwatch.
- Website exclusions also apply to subdomains.
- Changes to the exclusion list take effect without refreshing the page.
- Lightweight, with no external libraries or dependencies.

## Installation

1. Download or clone this repository.
2. Extract the ZIP file if you downloaded the repository as an archive.
3. Open your browser's extension management page:
   - Chrome: `chrome://extensions/`
   - Microsoft Edge: `edge://extensions/`
4. Enable **Developer Mode**.
5. Click **Load Unpacked**.
6. Select the `page-stopwatch` folder (the folder containing `manifest.json`).

## How To Use

### Stopwatch Controls

After installation, open any supported website. The stopwatch appears in the bottom-right corner of the page. When the page finishes loading, the stopwatch begins its configured countdown and then starts automatically.

The stopwatch has three controls:

- **▶** — Start immediately while the stopwatch is waiting, or resume it after pausing.
- **⏸** — Pause the stopwatch.
- **⏹** — Reset the stopwatch to `00:00` and leave it paused.

### Exclude A Website

1. Visit the website you want to exclude.
2. Click the **Page Stopwatch** extension icon in your browser toolbar.
3. Under **Current Website**, check that the displayed domain is the website you want to exclude.
4. Click **Hide Stopwatch On This Website**.
5. The domain will appear under **Excluded Websites**, and the stopwatch will be hidden on that website.

To allow the stopwatch on that website again, open the extension popup on that website and click **Show Stopwatch On This Website**. You can also remove a domain from the **Excluded Websites** list using the **✕** button.

Excluding a domain also excludes its subdomains. For example, excluding `example.com` also excludes `shop.example.com`.

### Change The Automatic Start Delay

1. Click the **Page Stopwatch** extension icon.
2. Under **Automatic Start Delay**, enter the number of seconds you want.
3. Click **Save**.

The default delay is **5 seconds** after the page finishes loading. Set the value to `0` to start immediately after the page finishes loading. The allowed range is 0–3600 seconds.

## Compatibility

Page Stopwatch uses **Manifest V3** and is intended for browsers that support Chromium-style Manifest V3 extensions, such as Google Chrome and Microsoft Edge. Compatibility with other browsers may vary.

## License

This project is licensed under the [MIT License](LICENSE).
