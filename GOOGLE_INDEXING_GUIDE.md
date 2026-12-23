# V.E.D.A. Lab — 5-Minute Google Indexing & Launch Guide

## Step 1: Deploy to GitHub Pages (1 minute)
1. Create (or open) the public repository **`https://github.com/mramnaren2511-blip/Ananth-VEDA-Lab`**.
2. Unzip `Ananth-VEDA-Lab-FINAL-SEO.zip` and push the contents of `Ananth-VEDA-Lab/` to the `main` branch root.
   - *(Optional)* Move `hub_integration_patch/` out before committing, or keep it as reference — it does not affect the live site.
3. In GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**.
4. Wait ~60 seconds and confirm `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/` loads cleanly, along with `/robots.txt`, `/sitemap.xml`, and `/assets/og-preview.png`.

## Step 2: Verify in Google Search Console (1 minute)
1. Open [Google Search Console](https://search.google.com/search-console/) and click **Add property → URL prefix**.
2. Enter: `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/`
3. Choose **HTML tag** verification, copy the `<meta name="google-site-verification" content="...">` tag, and paste it at the `<!-- GOOGLE_SITE_VERIFICATION: ... -->` placeholder inside `index.html` `<head>`.
4. Commit and push `index.html`, wait ~60 seconds for Pages to rebuild, and click **Verify**.

## Step 3: Submit `sitemap.xml` (30 seconds)
1. In Search Console's left sidebar, open **Indexing → Sitemaps**.
2. Under **Add a new sitemap**, enter `sitemap.xml` (full URL resolves to `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/sitemap.xml`) and click **Submit**.
3. Confirm status shows **Success** with **12 discovered URLs** (`/` + `/workbench.html` + all 10 `?bench=...` pages).

## Step 4: Request Immediate Indexing (1 minute)
1. Use the top **URL Inspection** bar in Search Console to inspect and click **Request Indexing** on:
   - `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/`
   - `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/workbench.html?bench=kmap-solver`
   - `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/workbench.html?bench=rc-rlc-bode`
   - `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/workbench.html?bench=memory-struct`
   - `https://mramnaren2511-blip.github.io/Ananth-VEDA-Lab/workbench.html?bench=beam-bending`
2. Validate the live JSON-LD entity graph once live using [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/).

## Step 5: Connect Parent Hub (`Ananth-BTech-Roadmap`) for Authority Transfer (1.5 minutes)
1. Copy `hub_integration_patch/labs-redirect.html` over `Ananth-BTech-Roadmap/labs.html` so old bookmarks (`labs.html#logic`, `#bitwise`, `#hardware`) forward cleanly with `<link rel="canonical">` to V.E.D.A. Lab.
2. Follow `hub_integration_patch/HUB_SEO_CROSSLINK.md` to add normal followed links (no `nofollow`) in `Ananth-BTech-Roadmap`'s navbar, footer, Quick Jump `/`, and JSON-LD `hasPart`.
3. Push `Ananth-BTech-Roadmap` so Googlebot crawls the bidirectional link between **Ananth B.Tech Hub**, **V.E.D.A. Lab**, **Ananth E Tech**, and **Mane Ram Naren**.
