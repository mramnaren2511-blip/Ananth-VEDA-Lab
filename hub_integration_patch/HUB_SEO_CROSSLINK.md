# Parent Hub Cross-Linking & Authority Transfer (`Ananth-BTech-Roadmap`)

Apply these small snippets inside the **`Ananth-BTech-Roadmap`** repository after deploying `Ananth-VEDA-Lab` to GitHub Pages. Do not use `rel="nofollow"` on these links so search engines connect **Ananth E Tech**, **Mane Ram Naren**, **Ananth B.Tech Hub**, and **V.E.D.A. Lab** as a unified entity graph.

## 1. Replace `labs.html` with `labs-redirect.html`
Copy `hub_integration_patch/labs-redirect.html` over `Ananth-BTech-Roadmap/labs.html`. It includes:
- `<link rel="canonical" href="https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/">`
- `<meta http-equiv="refresh" content="0; url=https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/">`
- Automatic hash forwarding (`#logic`, `#bitwise`, `#hardware`) to the exact V.E.D.A. bench.

## 2. Navbar Link (`index.html`, `projects.html`, `placement.html`, `gate.html`, `debug.html`)
Replace the old `labs.html` nav link with a normal followed link:
```html
<a href="https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/" class="nav-link">V.E.D.A. Labs</a>
```

## 3. Footer Link
Add V.E.D.A. Lab to the Hub footer nav:
```html
<a href="https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/" class="nav-link">V.E.D.A. Lab</a>
```

## 4. Quick Jump (`/`) Entry
In `Ananth-BTech-Roadmap`'s Quick Jump search list, point the Labs entry to:
```js
{ title: 'V.E.D.A. Lab (10 Engineering Benches)', url: 'https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/', tags: 'labs kmap bode struct beam rocket resistor logic' }
```

## 5. Parent Hub JSON-LD Entity Link (`hasPart` / `sameAs`)
In `Ananth-BTech-Roadmap/index.html`, add V.E.D.A. Lab under the `WebSite` / `EducationalOrganization` JSON-LD block:
```json
"hasPart": {
  "@type": "WebApplication",
  "@id": "https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/#webapp",
  "name": "V.E.D.A. Lab — Virtual Engineering Design & Analysis",
  "url": "https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/"
}
```
And ensure `Organization` (`Ananth E Tech`) and `Person` (`Mane Ram Naren`) share the same `sameAs` (`https://github.com/mramnaren2511-blip`) and `email` (`ananthetech@gmail.com`).
