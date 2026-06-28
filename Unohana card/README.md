# Bleach 3D Parallax Character Card

A lightweight, interactive 3D trading card themed after the anime *Bleach*. It tilts dynamically with your mouse, flips to reveal stats and quotes, and includes customizable color themes.

This project is built using only vanilla web technologies with no external frameworks or complex build setups.

---

## Features

* **3D Mouse Parallax:** The card tilts dynamically in three dimensions as you move your mouse over it, featuring a glossy light reflection overlay.
* **Double-Sided Flipping:** Click the flip button to rotate the card and see character stats, quote history, and origin details on the back.
* **Faction Themes:** Switch between four custom color schemes representing different factions from the anime (Soul Society, Hueco Mundo, Wandenreich, and Karakura Town).
* **Energy Particles:** Glowing spiritual pressure particles float behind the card and change color to match the selected theme.

---

## Developer Optimizations

To keep the page running smoothly at 60+ FPS without lag:
* **No Layout Thrashing:** Card and button coordinates are cached inside the JavaScript when the mouse enters the card (instead of being re-read on every pixel movement). This prevents browser lag.
* **Hardware-Accelerated Glow:** Shifting gradient colors are animated using a 3D rotation (`transform: rotate`) on a separate background layer, letting your graphics card (GPU) handle the rendering effort.
* **Seamless Art Blending:** Card back artwork blends smoothly using CSS mask gradients instead of split-screen lines.

---

## How to Run

1. Clone or download this repository.
2. Double-click the `index.html` file to run it immediately in any modern web browser. No server setup, Node.js, or build installations required!
