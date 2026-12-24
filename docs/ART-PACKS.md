# Art packs

The game draws everything itself. Whoever runs a copy can add pictures of their own as an art pack, which brings back a **Painted** style in the settings. No pack comes with the game, and a pack has its own terms: check them before you put one on a public site.

A pack is a folder with a `pack.json`:

```json
{"name": "My islands", "about": "Who made it, how, and under which terms", "files": ["buildings/hall.webp", "goods/fish.webp"]}
```

On a [server](https://github.com/saltpine-isles/saltpine-server), put the folder into `packs/`. On a static site, name it in `js/config.mjs`, relative to the site or as a full address:

```js
export const packs=['packs/my-islands/']
```

Files are PNG or WebP, named like the entries of [`art/js/board/sprites.mjs`](../art/js/board/sprites.mjs) without the leading `art/`. That file also says how large each one stands on the board. Every picture is optional: where there is none, the game draws its own. Later packs win over earlier ones. A pack on another site must allow this one to load its files (CORS).
