<p align="center"><a href="https://github.com/rahulwaskale99"><img src="https://raw.githubusercontent.com/rahulwaskale99/rahulwaskale99/main/gallery/signature.svg" width="145" alt="waskel_ji"></a><br><sub>after-hours &nbsp; · &nbsp; <a href="https://rahulwaskale99.github.io/stressframe/?guide=after-hours">Quick start &amp; optional AI help</a></sub></p>

<div align="center">

# After Hours

**Type your name. Watch a city light up for you.**

[**Build your city**](https://rahulwaskale99.github.io/after-hours/) &nbsp; · &nbsp; [Watch the 18-second film](https://rahulwaskale99.github.io/after-hours/images/trailer.mp4) &nbsp; · &nbsp; [Take the night train](https://rahulwaskale99.github.io/after-hours/#demo=1&view=1&light=1)

[![A swarm of lights spells Rahul above the waterfront at night](https://rahulwaskale99.github.io/after-hours/images/city.gif)](https://rahulwaskale99.github.io/after-hours/#demo=1&view=4&light=1)

Made by [**waskel_ji**](https://github.com/rahulwaskale99)

</div>

## Put a name in the sky

Open [After Hours](https://rahulwaskale99.github.io/after-hours/), choose **Create city**, then choose **Any name**. Add a message if you like. Start **Drone show** and use the share button to send someone their own skyline.

You can also enter a GitHub username. Click a landmark to see the project inside it. Select the handle above the city name to browse the whole collection.

| [Sunset over the harbour](https://rahulwaskale99.github.io/after-hours/#demo=1&view=0&light=0) | [Midnight express](https://rahulwaskale99.github.io/after-hours/#demo=1&view=1&light=1) |
| --- | --- |
| ![City reflected in the water at sunset](https://rahulwaskale99.github.io/after-hours/images/skyline.jpg) | ![Following the train across the harbour](https://rahulwaskale99.github.io/after-hours/images/metro.jpg) |
| [**Fly over downtown**](https://rahulwaskale99.github.io/after-hours/#demo=1&view=3&light=0) | [**Walk the skyline at midnight**](https://rahulwaskale99.github.io/after-hours/#demo=1&view=0&light=1) |
| ![Aerial view of the city](https://rahulwaskale99.github.io/after-hours/images/flight.jpg) | ![View from the harbour at night](https://rahulwaskale99.github.io/after-hours/images/midnight.jpg) |

## Give your GitHub profile a skyline

1. Choose **Create city → GitHub profile** and enter your handle.
2. Open **Share → Render drone show**. Save `city.gif` next to your profile README.
3. Select **Copy README snippet** and paste it into the README. Visitors can click your animation to explore your city.

The GIF is a snapshot. Generate it again to capture new projects. The interactive link fetches public data on each visit.

## Explore

Drag or use the arrow keys to orbit the skyline. Pinch or scroll to zoom. The speaker starts an original synthesizer soundtrack based on your city seed.

| Key | Action |
| --- | --- |
| 1–5 | Skyline, metro, street drive, flight, drone show |
| T | Change the light |
| Space | Pause or resume |
| H | Hide or show controls |
| Esc | Leave a panel or return to the skyline |

## How it works

- The skyline is fictional. A seeded generator builds the waterfront, blocks, towers and street grid. A public GitHub handle or a name sets the seed.
- The GitHub option considers the 100 most recently pushed public repositories, prioritizing original projects over forks and profile READMEs. Up to eight become landmarks. Language sets accent lighting and stars add height on a logarithmic scale. The opening city is a curated example.
- The metro follows the same closed curve used to build the viaduct. A second camera renders the city beneath the waterline for rippled reflections. Shaders draw the office interiors, haze, glass and sun.
- Each drone flies from a launch point into a letter sampled from a local canvas. The browser renders and encodes the animated GIF on your device.

## Privacy and offline use

No sign-in or API key is needed. GitHub mode sends the requested handle to GitHub’s public API. If GitHub is rate-limited, use **Any name**. Names and optional messages are kept in the URL fragment. **Anyone with the link can read the message**, so leave out sensitive information. The README snippet omits the message.

Download [index.html](https://github.com/rahulwaskale99/after-hours/blob/main/index.html) and open it in a browser with WebGL 2. The demo and name mode work offline. Public repository lookups need a connection.

## Build locally

Use Node.js 20 or newer. The build bundles Three.js and gifenc with their license notices into a single HTML file.

```sh
npm ci
npm run build
npm test
```

The smoke test uses an installed Chrome browser and a local GitHub API fixture. Set `BROWSER_CHANNEL` to another installed Playwright Chromium channel if needed. Source changes belong in `world.js`, `extras.js`, `ui.js`, `exports.js`, `style.css` or `index.src`. Rebuild `index.html` before publishing.
