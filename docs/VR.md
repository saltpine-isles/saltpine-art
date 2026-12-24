# Keeping the door open for VR

VR is not being built now. Later, `/walk/` should be able to go into a headset. These notes come from a small test on a Quest 3 (`saltpine-isles/vr`, 90 frames a second, both in a meadow and in the player's own room) and from reading the walk's code. They say what the game should keep to meanwhile, so that VR stays an addition and does not become a rewrite.

## What the headset asks for

- **A secure address**, and one press of a button to go in. Leaving the page ends it, so nothing in VR may open a tab or another page.
- **No page.** HTML is not shown inside. Every word, button and panel has to be drawn in the world, so words must exist as data first.
- **Two pictures, each with its own camera** given by the headset, off-center and different for each eye. Its own clock too: the session's `requestAnimationFrame`, not the window's.
- **About 11 milliseconds a frame**, for both eyes and everything else.
- **Pointing, not hovering.** Controllers and pinching hands point and press. No keyboard, no tooltips, no right button.
- **A calm horizon.** The player's head is the camera. The game never tilts, bobs or swings it, and turning by stick goes in steps.
- **Only the Modelled look.** Simple is made of flat pictures seen from fixed sides; it stays a look for the board. Models and patterns are the same in both, so nothing is drawn twice.

Sizes: a tile is 6 m when a townsperson is a grown-up's size. The models are x across, y toward the viewer, z up, which is mirrored for a headset: hand it (x, z, y).

## What the game keeps to while it is being built

1. **The rules know no screen.** `world/rules.mjs` and `host/host.mjs` use neither the page nor a renderer. The board, the walk and a headset are three views of one world, and all speak through `link.mjs`.
2. **Words are data before they are HTML.** The guide's steps, a building's card, what a person says: a function returns title, lines and choices, and the page draws them. Not a string of HTML from inside the logic.
3. **Every action has a name and a target**, such as "place house at tile". A click, a finger or a headset's ray all end in the same call.
4. **Nothing can be found out only by hovering or by a key.** What helps a finger on a phone helps a ray in a headset.
5. **Every place has an address**: page, world, tile (`/walk/#46,31`). The buttons on the front page are links to those.
6. **One world goes with you.** Pages on this site share the browser's storage. To another device it goes as a file or, later, a link: a finished town of 356 KB packs down to about 12 KB. A side game hands small results back and never rewrites the world.
7. **Models stay small and named.** One module makes them all, by name, with a real floor at z = 0 and a door whose place is known (`doorways` in `world/town.mjs` of the engine).

## What `/walk/` needs when its turn comes

| Today | For a headset |
|---|---|
| `Scene.look` makes one camera from yaw and pitch, the same width to both sides | Take ready-made camera matrices, one for each eye |
| `Scene.paint` sorts, uploads, draws and then forgets what was put there | Split: prepare once, draw once per eye |
| The sky is drawn from a centered lens | Work it out from the matrix |
| `Scene.work` may build models for 7 ms in every frame | Build before going in, or in much smaller bites |
| A slow machine gets a smaller canvas | The headset sets the size; draw fewer things instead |
| Bubbles, name plates, menus and "Go to" are HTML | Signs in the world, from the same words |
| Keys, mouse and the touch stick set the pace | Stick or teleport, with the same `step` behind them |
| Seen from behind, or by eye | By eye only |

A street in a test town of 75 buildings, one view: 34 kinds of model with 36,000 triangles, 12,000 of grass, and at most 34,000 of land. About 70 models were still waiting to be built, so a full view is more. That should suit a headset, but only a headset can tell.

Houses are closed shells. Going inside, and talking to people, belong to a game of its own in the same world.
