# prodwok Website

Static HTML, CSS, and JavaScript website for **prodwok**, synced with the app's Cobalt Indigo & Cool Slate light/dark theme.

## Structure

- `index.html` — Semantic HTML5 landing page with Open Graph, Twitter Cards, canonical link, and JSON-LD (`WebSite`, `Organization`, `SoftwareApplication`, `FAQPage`).
- `styles.css` — Theme tokens matched to `../src/index.css` (`:root` + `.dark`) and responsive layout.
- `app.js` — Theme switcher (`light`/`dark`/`system`), interactive workspace preview, module filters, FAQ accordion, checksum copy, and Support Developer modal.
- `robots.txt`, `sitemap.xml`, `site.webmanifest` — Search crawler and manifest metadata (update `https://prodwok.com/` in `index.html`, `robots.txt`, and `sitemap.xml` when deploying to your final domain).
- `downloads/prodwok.exe` — Windows Electron portable executable (`85,114,742` bytes).
- `assets/` — Brand `logo.png`, `wordmark.png`, `og-banner.png` (`1200x630`), and `support-qr.jpg`.

## Preview Locally

```powershell
python -m http.server 8080 --directory Website
```

Then open `http://127.0.0.1:8080/`.
