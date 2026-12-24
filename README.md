# Saltpine art

The art part of [Saltpine Isles](https://saltpine-isles.github.io/): every house, ship, tree and person, the patterns on them, the Modelled and Simple looks of the board, the walk through town, the wardrobe and the workshop. It goes on top of the [engine](https://github.com/saltpine-isles/saltpine) and does not run without it.

**Free for noncommercial use only**, source included: the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Play it, host it, change it and share it, but not for money. The engine itself is Apache-2.0.

Everything is drawn by code, in your browser. There is no image-generated art in here. See [CREDITS.md](CREDITS.md).

```sh
git clone https://github.com/saltpine-isles/saltpine
git clone https://github.com/saltpine-isles/saltpine-art
node saltpine/tools/serve.mjs 8000 saltpine-art      # http://localhost:8000, with Node 22 or later
```

| | |
|---|---|
| `art/js/page.mjs`, `art/js/kit.mjs` | The two doors: one for the board, one for the host of a world |
| `art/js/models/` | Every building and person, made in code: shapes, patterns, variants, designs |
| `art/js/board/` | The island seen from the side, and its pictures |
| `art/js/walk/`, `pages/`, `games/` | The same world on foot; the workshop and the wardrobe; games set in the world, not offered yet |
| `art/workshop/` | The patterns, painted by the programs in `tools/materials/` |
| `docs/` | [Art packs](docs/ART-PACKS.md), pictures of your own for a copy you run; [notes on VR](docs/VR.md) |

`node test/run.mjs ../saltpine` tests it inside the engine. `node test/run.mjs ../saltpine tools/check.mjs` looks at every wall and thing of the workshop, and there are more such checks in `tools/`.

The houses and people you make in the game are yours.
