# Abhay — portfolio

React 18 + Vite. `npm ci`, then `npm run dev`. `npm run build` writes a static site to `dist/`; `npm run preview` serves that build locally.

## Content handoff

- `src/data.js`: artist name, email, location, IANA time zone, social links, services, tools and the six projects. Until a location is set the clock explicitly shows the visitor’s local time. Placeholder social profiles are omitted.
- Projects use their existing `id` for `/work/<id>` URLs. Put your images/videos under `public/images/work/` and set `cover` and `media`. Without a cover, the gallery, index and detail panel use an original typographic plate. Use local covers for the WebGL atlas.
- `src/App.jsx`: intro and navigation. `src/Panels.jsx`: biography, project brief, and provisional budget choices. The brief copies locally until a real email replaces the placeholder; it then opens the visitor’s email app. There is no server-side delivery endpoint.
- The portrait is a crop of `character-3d-reference.png`, saved as `public/images/portrait-cutout.webp`. The original comic, Blender script, seated model and supplied character component are retained as source assets. The active homepage renders portrait particles rather than loading the GLB.
- Scroll down to zoom into the projects. Scroll up to retrace the flight to the portrait, where scrolling stops. Down/Right advance and Up/Left retreat. Mobile, reduced-motion and WebGL failure use the same accessible links and dialogs with a static portrait and project plates.

## Hosting

Serve existing assets normally and internally rewrite `/work/*` to `/index.html` with status 200. A `_redirects` file is included for hosts supporting that format. For other hosts set the equivalent rule in their configuration. Old `#top`, `#work`, `#about` and `#contact` links remain usable.
