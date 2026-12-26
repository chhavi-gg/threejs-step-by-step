# three.js, Step by Step

Build a lighthouse on an island in twelve small steps. You start with one orange box and end with waves, trees, a turning beam and a night full of stars. Change the code in the page and see it at once.

**[Start step 1](https://chhavi-gg.github.io/threejs-step-by-step/)**

![Step 12: the code on the left, and the lighthouse at night on the right](docs/page.jpg)

You need some JavaScript: variables, functions and loops. You don't need to install anything.

## What you build

![Twelve steps, from the first box to a fade from day to night](docs/cover.jpg)

| Step | You see | You learn |
|---|---|---|
| **[1. Put a box on the screen](https://chhavi-gg.github.io/threejs-step-by-step/#1)**<br>[Code](steps/01-first-box.js) | <img src="docs/01.jpg" width="230" alt="You see a flat orange shape. It is a box, but nothing lights it yet."> | Every three.js page has the same four parts. A renderer draws, a scene holds things, a camera looks, and a mesh is something to look at. |
| **[2. Turn on the light](https://chhavi-gg.github.io/threejs-step-by-step/#2)**<br>[Code](steps/02-light.js) | <img src="docs/02.jpg" width="230" alt="Each side of the box now has its own shade, so it looks solid."> | Swap the plain material for one that reacts to light. Then add two lights: a soft one from the sky and a strong one from the sun. |
| **[3. Make it move](https://chhavi-gg.github.io/threejs-step-by-step/#3)**<br>[Code](steps/03-movement.js) | <img src="docs/03.jpg" width="230" alt="The box turns, at the same speed on every computer."> | A moving picture is many still pictures, one after another. Turn the box a little, draw it, and repeat. |
| **[4. Look around](https://chhavi-gg.github.io/threejs-step-by-step/#4)**<br>[Code](steps/04-look-around.js) | <img src="docs/04.jpg" width="230" alt="Drag the picture to look at the box from any side."> | OrbitControls moves the camera for you when someone drags or scrolls. The page also learns to fit a window that changes size. |
| **[5. Build an island](https://chhavi-gg.github.io/threejs-step-by-step/#5)**<br>[Code](steps/05-island.js) | <img src="docs/05.jpg" width="230" alt="The box is gone. Sand, rock and grass make a small island."> | Big things are made of simple shapes. Three flat cylinders become an island. A small function saves you from writing the same lines again. |
| **[6. Add the lighthouse](https://chhavi-gg.github.io/threejs-step-by-step/#6)**<br>[Code](steps/06-lighthouse.js) | <img src="docs/06.jpg" width="230" alt="A red and white tower stands on the island."> | A group is a box for parts. Move the group and everything inside moves with it. A loop builds the five rings, each a bit thinner than the last. |
| **[7. Switch on shadows](https://chhavi-gg.github.io/threejs-step-by-step/#7)**<br>[Code](steps/07-shadows.js) | <img src="docs/07.jpg" width="230" alt="The tower throws a shadow on the grass."> | Shadows are off at first, because they cost time to draw. You turn them on in three places: the renderer, the light and each mesh. |
| **[8. Plant forty trees](https://chhavi-gg.github.io/threejs-step-by-step/#8)**<br>[Code](steps/08-trees.js) | <img src="docs/08.jpg" width="230" alt="A small wood grows around the lighthouse, new each time you run it."> | Forty separate trees mean forty jobs for the graphics card. An instanced mesh draws them all in one job: one shape, forty places. |
| **[9. Make the sea move](https://chhavi-gg.github.io/threejs-step-by-step/#9)**<br>[Code](steps/09-sea.js) | <img src="docs/09.jpg" width="230" alt="Waves roll around the island and fade into the distance."> | The sea is a flat sheet with about five thousand points. In every picture, each point goes up or down a little. Fog hides the edge of the sheet. |
| **[10. Send out the beam](https://chhavi-gg.github.io/threejs-step-by-step/#10)**<br>[Code](steps/10-beam.js) | <img src="docs/10.jpg" width="230" alt="A beam of light sweeps around the lighthouse."> | You can’t see light in clean air, so games fake it. This beam is a cone you can see through. It turns inside its own group. |
| **[11. Let people click](https://chhavi-gg.github.io/threejs-step-by-step/#11)**<br>[Code](steps/11-click.js) | <img src="docs/11.jpg" width="230" alt="Click the lighthouse. It becomes night. Click again for day."> | A click is a spot on a flat screen. A raycaster sends an invisible line from that spot into the scene and tells you what it hits. |
| **[12. Fade from day to night](https://chhavi-gg.github.io/threejs-step-by-step/#12)**<br>[Code](steps/12-day-to-night.js) | <img src="docs/12.jpg" width="230" alt="Click the lighthouse. The sky fades and the stars come out."> | A jump feels like a mistake. A fade feels finished. In every picture, each value moves part of the way to its goal. That small idea works for almost any movement. |

## How each step works

![Read the step, run it, change something, and go on](docs/how.jpg)

1. Read the few lines at the top.
2. Look at the code. The lines marked in green are new in this step.
3. Change something and press **Run my code**, or press Ctrl and Enter.
4. If it breaks, the page tells you what went wrong. **Undo my changes** brings the working code back.

Each file in [steps](steps) is complete, so you can copy any of them into your own page.

## Use a step in your own page

Save this as `index.html`, with a copy of any step next to it as `scene.js`:

```html
<!doctype html>
<style>body { margin: 0; overflow: hidden }</style>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"
} }
</script>
<script type="module" src="scene.js"></script>
```

A page like this has to be opened through a small server. With [Node.js](https://nodejs.org), run `npx serve .` in the folder and open the address it prints.

## Run the guide on your computer

```
git clone https://github.com/chhavi-gg/threejs-step-by-step.git
cd threejs-step-by-step
npx serve .
```

The first visit needs the internet, because three.js loads from a CDN. To check the steps, run `node --test`.

## Where to go next

- [WebXR Lessons](https://github.com/chhavi-gg/webxr-lessons): walk around in a scene like this one with a headset.
- [XR Maths, Visualized](https://github.com/chhavi-gg/xr-math-visualized): the maths behind it, in pictures.

## Tested

All twelve steps run in Chrome at computer size, and the page was checked at phone size.

Built with [three.js](https://threejs.org) (MIT). This guide is under the MIT licence. See [LICENSE](LICENSE).
