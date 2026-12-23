# Integrating V.E.D.A. Lab with Ananth B.Tech Hub

Once you publish `Ananth-VEDA-Lab` to GitHub Pages at:
`https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/`

You can connect the parent **Ananth B.Tech Hub (`Ananth-BTech-Roadmap`)** repo in two clean ways:

## Option A — Direct Nav Link (Recommended)
In `Ananth-BTech-Roadmap`, update the `Basic Labs` nav link across HTML pages (`index.html`, `projects.html`, `placement.html`, `gate.html`, `debug.html`):
```html
<a href="https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/" class="nav-link">V.E.D.A. Labs ↗</a>
```
And replace `labs.html` with `hub_integration_patch/labs-redirect.html` so old bookmarks (`labs.html#logic`, `labs.html#bitwise`, `labs.html#hardware`) automatically forward to the matching V.E.D.A. bench.

## Option B — Keep `labs.html` + Add a Banner
Keep the existing `labs.html` in place and add a single button pointing to `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/` for students who want the 7 additional benches.

## Preserving Student Notes Across Origins
- Both sites share the same GitHub Pages origin (`https://mramnaren2511-blip.github.io`), so `localStorage` is **automatically shared**!
- On first load, V.E.D.A. automatically reads `ananth_lab_notes_v2` and copies any existing `logic`, `bitwise`, and `hardware` notes into `veda_lab_notes_v1` without overwriting.
- Theme preference (`ananth_btech_theme_v4`) also stays synced seamlessly between the Hub and V.E.D.A.
