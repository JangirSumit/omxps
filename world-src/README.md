# Omkara miniature world

Source of the 3D scenes. The site itself loads only the built files: `js/world.js` (home page) and `js/mini.js` (the other pages).

After changing anything here, or the branches in `offices.html`, rebuild:

    cd world-src
    npm install
    npm run build

## Who sees what

- Laptops and desktops (wider than 900 px, at least 560 px high): the 3D scenes, loaded only when needed and drawn only while on screen.
- Phones and tablets: no 3D files at all. The home page shows the same journey in pictures (`initWorld()` in `js/init.js`); the other pages show still pictures.
- No 3D support or data saving: pictures. Animations turned off: still pictures beside the text.

## Files

- `run.js`: runs one scene on one canvas. Scenes are generator functions; every `yield` lets the page take a turn, so building never freezes scrolling. Keep each step short
- `main.js`, `world.js`, `port.js`, `closing.js`, `diorama.js`: home page (start-up and drawing, yard to highway, port, last scene, the four Our Focus scenes)
- `mini.js`: starts the scenes of the other pages:
  - `heroes.js` drive: Services, one truck through the three services
  - `growth.js`: About, one truck becomes 600
  - `lift.js`: Services (ODC Projects section), a load is lifted, tied and driven away
  - `network.js` and `india.js`: Our Offices, the map of India. `mini.js` tells it which part of the map is free (header, city list, address card); it fits the picture and the city names into that part
  - `crew.js`: Careers, the yard and its people
- `journey.js`: pictures for Track (road and truck) and Contact (road signs); these pages use no 3D
- `kit.js`, `vehicles.js`, `fleet.js`, `draw.js`: shapes, vehicles and drawing set-up
- `stills.js`: draws the still pictures in `content/web/world/`. Build it with `node build.mjs node_modules out.js`, load `out.js` in a browser page, then call `Still`, `Moment`, `Road`, `Sides`, `Way` or `Places` (each is described in the file)

The home journey pictures (`journey-2` to `journey-5`, and `-phone`) are pictures of the running home page: `OmkaraWorld.set({ p: 0.33, t: 4 })` in the browser console holds the world at one place.

Page layout is in `css/world.css` (home) and `css/style.css` (other pages).
