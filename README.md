# three.js, Step by Step

Twelve 3D scenes, from your first shape to a galaxy of particles and a black hole. The scene and its code are side by side: change a line, and the scene changes with it.

**[Start step 1](https://chhavi-gg.github.io/threejs-step-by-step/)** or jump to **[the galaxy](https://chhavi-gg.github.io/threejs-step-by-step/#9)** or **[the black hole](https://chhavi-gg.github.io/threejs-step-by-step/#12)**

![Twelve scenes, from a first shape to a black hole](docs/cover.jpg)

![A shape, light and shadow, an ocean, a galaxy and a black hole](docs/how.jpg)

| Before you start | |
| --- | --- |
| **Who it's for** | People who want to make 3D on the web, from complete beginners to advanced |
| **Know first** | A little JavaScript helps, but you can start by changing numbers |
| **Why it matters** | 3D on the web opens with a link. Nobody has to install anything to see your work |
| **At the end** | Twelve scenes you can change, and enough to make your own |
| **Time and cost** | 30 to 60 minutes a step, free |

## The twelve steps

### Beginner

| Scene | What you learn |
|---|---|
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#1"><img src="docs/01.jpg" width="300" alt="Your first shape"></a> | **[1. Your first shape](https://chhavi-gg.github.io/threejs-step-by-step/#1)**<br>Every three.js page needs the same four things: a renderer, a scene, a camera and something to look at.<br><br>The renderer, Scene and camera, The mesh<br>[Code](steps/01-first-shape.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#2"><img src="docs/02.jpg" width="300" alt="Light and material"></a> | **[2. Light and material](https://chhavi-gg.github.io/threejs-step-by-step/#2)**<br>The same shape again. Light, reflections and a shadow are what make it look real.<br><br>Something to reflect, The strong light, The material<br>[Code](steps/02-light.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#3"><img src="docs/03.jpg" width="300" alt="Make it move"></a> | **[3. Make it move](https://chhavi-gg.github.io/threejs-step-by-step/#3)**<br>A film is many still pictures. Change something a little before each one, and it moves.<br><br>400 bars, Again and again, The wave<br>[Code](steps/03-movement.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#4"><img src="docs/04.jpg" width="300" alt="Let people touch it"></a> | **[4. Let people touch it](https://chhavi-gg.github.io/threejs-step-by-step/#4)**<br>Move your mouse over the bars. The scene finds the place you point at, and answers.<br><br>From flat to deep, Find the place, The soft part<br>[Code](steps/04-touch.js) |

### Getting good

| Scene | What you learn |
|---|---|
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#5"><img src="docs/05.jpg" width="300" alt="Real glass"></a> | **[5. Real glass](https://chhavi-gg.github.io/threejs-step-by-step/#5)**<br>Glass lets light through and bends it. Look at how the lines behind it break.<br><br>The material, Rainbow edges, Things to look through<br>[Code](steps/05-glass.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#6"><img src="docs/06.jpg" width="300" alt="Nine thousand pieces"></a> | **[6. Nine thousand pieces](https://chhavi-gg.github.io/threejs-step-by-step/#6)**<br>One shape, drawn thousands of times in a single go. Noise makes them move like one living thing.<br><br>One draw, Even spacing, Noise<br>[Code](steps/06-swarm.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#7"><img src="docs/07.jpg" width="300" alt="Mountains in the mist"></a> | **[7. Mountains in the mist](https://chhavi-gg.github.io/threejs-step-by-step/#7)**<br>Nobody drew these mountains. They come from one short function and a lot of noise.<br><br>The height, The snow, The mist<br>[Code](steps/07-mountains.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#8"><img src="docs/08.jpg" width="300" alt="An ocean from maths"></a> | **[8. An ocean from maths](https://chhavi-gg.github.io/threejs-step-by-step/#8)**<br>There is no shape here. A shader works out the colour of every pixel, sixty times a second.<br><br>The waves, Follow the ray, The mirror<br>[Code](steps/08-ocean.js) |

### Advanced

| Scene | What you learn |
|---|---|
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#9"><img src="docs/09.jpg" width="300" alt="A galaxy of particles"></a> | **[9. A galaxy of particles](https://chhavi-gg.github.io/threejs-step-by-step/#9)**<br>A particle is one point with a colour. 220,000 of them, placed with care, become a galaxy.<br><br>The spiral, It turns, The gas<br>[Code](steps/09-galaxy.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#10"><img src="docs/10.jpg" width="300" alt="Particles that remember"></a> | **[10. Particles that remember](https://chhavi-gg.github.io/threejs-step-by-step/#10)**<br>Each particle starts from where it was a moment ago. That turns 262,144 dots into silk.<br><br>A picture full of places, The flow, One small step<br>[Code](steps/10-flow.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#11"><img src="docs/11.jpg" width="300" alt="Particles that change shape"></a> | **[11. Particles that change shape](https://chhavi-gg.github.io/threejs-step-by-step/#11)**<br>A knot becomes DNA, and then a ball. Move your mouse through them, and they step aside.<br><br>Any shape, On the way, Your hand<br>[Code](steps/11-shapes.js) |
| <a href="https://chhavi-gg.github.io/threejs-step-by-step/#12"><img src="docs/12.jpg" width="300" alt="A black hole"></a> | **[12. A black hole](https://chhavi-gg.github.io/threejs-step-by-step/#12)**<br>Gravity bends light. Follow each ray with that one rule, and the famous picture appears by itself.<br><br>The one rule, The hot disc, The shadow<br>[Code](steps/12-black-hole.js) |

## How each step works

![The galaxy on the left and its code on the right](docs/page.jpg)

1. Drag the scene to look around it.
2. Click one of the three explanations. The lines it is about light up in the code.
3. Press a ready-made change, or type your own. The scene follows.
4. If something breaks, the page tells you what went wrong. **Put it back** brings the working code back.

You need some JavaScript: variables, functions and loops. Steps 8 to 12 also use shaders, which are small programs for the graphics card. You can enjoy them, and change them, before you understand every line.

## Use a scene in your own page

Copy the [steps](steps) folder next to this `index.html`, and choose a scene in the last line:

```html
<!doctype html>
<style>body { margin: 0; overflow: hidden }</style>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"
} }
</script>
<script type="module" src="steps/09-galaxy.js"></script>
```

A page like this has to be opened through a small server. With [Node.js](https://nodejs.org), run `npx serve .` in the folder and open the address it prints.

## Run the guide on your computer

```
git clone https://github.com/chhavi-gg/threejs-step-by-step.git
cd threejs-step-by-step
npx serve .
```

The page needs the internet, because three.js loads from a CDN. To check the steps, run `node --test`.

## Good to know

- Steps 8 to 12 give the graphics card real work. On an older phone or laptop they can be slow. In steps 9 to 11, make the first number smaller. In steps 8 and 12, lower `sharp`.
- The black hole follows how light bends around a hole that doesn't spin. The colours and the glow of the disc are chosen to look good, not measured.

## Tested

All twelve scenes and all 36 ready-made changes run in Chrome at computer size, and the page was checked at phone size. It wasn't tested on real phones.

## Three ideas to try

- **Easy:** Change the colours and speed in step 1 until it feels like yours.
- **Medium:** Put one scene on your own website as the first thing people see.
- **Harder:** Make a particle scene that shows real information, such as the stars above your city.

## Where this is used at work

Product viewers, maps, games and websites use it. Job adverts call it "creative developer", "3D web developer" or "WebGL developer".

## Next step

Step inside your scene with [WebXR Lessons](https://github.com/chhavi-gg/webxr-lessons). The maths behind it is in [XR Maths, Visualized](https://github.com/chhavi-gg/xr-math-visualized). The whole route is in [the AR/VR path](https://github.com/chhavi-gg/xr-developer-roadmap).

Built with [three.js](https://threejs.org) (MIT). This guide is under the MIT licence. See [LICENSE](LICENSE).
