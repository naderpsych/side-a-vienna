# Side A Vienna

Static listening lobby. Open this folder in Codex. No build step or package installation is needed.
Run `python -m http.server 8000` from the docs folder and visit http://localhost:8000/.
For GitHub Pages, serve the docs folder on main. Keep the assets next to index.html.

The site includes the demo collection. Personal imports are not included.
Spotify embeds and cover downloads require internet access.

Room and sleeve placement are in room.js, with presentation in style.css.
brunswick.js renders the gramophone. stacks.js handles browsing.
app.js handles the player and imports, artwork.js resolves images, and data.js contains demo data.

