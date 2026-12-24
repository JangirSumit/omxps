# Omkara miniature world

Source of the 3D scenes on the home pages (`index.html`, `hi.html`). The site itself loads only the built file, `js/world.js`.

After changing anything here, or the branches in `offices.html`, rebuild:

    cd world-src
    npm install
    npm run build

- `main.js`: scroll, text panels, drawing and quality control
- `world.js`: yard, warehouse, highway, heavy-lift convoy, camera path
- `port.js`, `network.js`, `closing.js`: port, map of India, closing scene
- `diorama.js`: the four Our Focus miniatures
- `heroes.js`: the miniatures at the top of the inner pages; `mini.js` runs the two that move (Container, Heavy Lift) and builds to `js/mini.js`
- `stills.js`: draws the still pictures of the inner pages (`node build.mjs node_modules out.js`, then `Still(name, 1400, 1050)` in a browser page)
- `draw.js`: shared drawing set-up
- `kit.js`, `vehicles.js`, `fleet.js`: shapes and vehicles

Page layout is in `css/world.css`. The still pictures in `content/web/world/` show while the 3D loads, and stay in place for visitors who ask for reduced motion or whose device has no 3D support.
