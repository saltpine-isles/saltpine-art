# Credits

Saltpine Isles is made by [Mechanacor3](https://github.com/Mechanacor3) together with AI coding agents. This page says who made what.

## Pictures

The game ships with no painted or image-generated art. Everything on screen is drawn by code, in your browser, from the models and patterns below.

| What | Made by | How |
|---|---|---|
| The 31 patterns in `art/workshop/` (roofs, walls, ground, materials) | Codex, OpenAI's coding agent | Programs that paint them with NumPy, SciPy and Pillow, all in [`tools/materials/`](tools/materials). The game uses 512-pixel WebP copies |
| Buildings, people, animals, ships, trees and other 3D models; the pixel art; land, sea and sky | Claude, Anthropic's coding agent | Code in [`art/js/`](art/js) |
