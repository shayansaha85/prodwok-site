# prodwok Website — Changelog

Chronological record of changes from the initial release (`v1.0.0`) onward.

---

## Folder structure

```
index.html, blog.html, privacy.html, 404.html   pages (their location is their public URL)
blog/                                           blog posts
assets/css/                                     styles.css, christmas.css
assets/js/                                      app.js, christmas.js
assets/images/                                  logos, wordmark, share banner, support QR
assets/screenshots/{light,dark}/                app screenshots
assets/fonts/                                   self-hosted fonts
CNAME, robots.txt, sitemap.xml, site.webmanifest   must stay at the root
```

Entries before 2026-12-25 use the older paths (`styles.css`, `app.js` and `assets/logo*` at their previous locations).

---

## 2026-12-20

### Christmas Theme
- **Seasonal layer:** Added `christmas.css` and `christmas.js`, loaded after the base files on `index.html`, `404.html`, and `privacy.html`. `styles.css` and `app.js` are unchanged, so reverting this commit restores the regular site.
- **Hero:** Inline SVG winter valley (morning in light theme, night with aurora in dark theme), canvas snowfall, a tree that lights up on load, and a live countdown to 25 December.
- **Sections:** Snow-capped workspace tiles, an advent calendar that opens a door each December day, Mini Tools on a light string, gift-box download cards, and a treeline footer.
- **Santa-hat logo:** Added `logo-santa.webp` (light), `logo-santa-dark.webp` (dark theme and footer), and `logo-santa-icon.webp` (browser tab), generated from `logo-santa-transparent.png`.
- **Assets & accessibility:** Self-hosted the `Elsie` display font (OFL, 10 KB). All motion is off under `prefers-reduced-motion: reduce`.

---

## 2026-12-18

### Screenshot Carousel & Visual Polish (`8dafd4e`)
- **Replaced tab bar with auto-advancing carousel:** Removed `.showcase-tabs` above `#active-screenshot` and wrapped the preview in `.shot-stage` with floating Prev/Next arrows, clickable `#shot-dots` indicators (with balanced spacing above `.shot-caption-bar`), and mobile touch swipe support (`index.html`, `styles.css`, `app.js`).
- **Animations & smart playback:** Added 300ms directional slide-and-fade animations (`shot-enter-next` / `shot-enter-prev`), 4-second auto-advance with next-slide prefetching, and automatic pause on hover, keyboard focus, hidden tabs, or `prefers-reduced-motion: reduce`.

### Microsoft Store Launch, macOS & Linux Downloads (`86091da`)
- **Microsoft Store spotlight & direct links:** Added the `.ms-store-banner` section with a Windows 11 Microsoft Store preview graphic and pointed all Store buttons to `https://apps.microsoft.com/detail/9n223k13sdw4?hl=en-US&gl=IN`.
- **Redesigned Hero & 3-OS Download Grid:** Simplified the Hero CTAs (`Download prodwok`, `Microsoft Store`, `Support Developer` + `Windows` / `macOS` / `Linux` platform chips), pointed navbar `Download` to `#download`, and organized downloads into 3 equal-height OS cards (`#download-windows`, `#download-macos`, `#download-linux`) with `Download for Windows` (`prodwok-setup.exe`) + Store link below and a compact local-storage / SHA-256 card.
- **macOS & Linux Install Modal (`#unix-download-modal`):** Added platform-specific Terminal & background service guides (`bash install-service.sh`, `launchctl`, `sudo systemctl start prodwok`, `bash start-prodwok.sh`) with one-click `Copy` buttons (`index.html`, `styles.css`, `app.js`).

---

## 2026-12-16

### Privacy Policy & Custom 404 Page (`9e36184`, `0d53ae9`)
- **Privacy Policy (`9e36184`):** Added `privacy.html` covering zero telemetry/accounts, local storage (`Documents\.prodwok\prodwok-data.json` and IndexedDB), optional Read Later favicons (`google.com/s2/favicons`), external Razorpay links, and website theme `localStorage`, and linked it in `index.html` footer and `sitemap.xml`.
- **404 Page (`0d53ae9`):** Added `404.html` matching the site's light/dark theme with inlined CSS and a conditional `<base href="/">` script so both HTTP/HTTPS nested 404 URLs and local `file://` previews load assets properly.

### Performance Optimization & Asset Cleanup (`7186981`)
- **Converted & resized UI images to WebP:**
  - Replaced rendered header/footer mark (`logo.png`, `84.6 KB`) with `assets/logo-mark.webp` (`64×64`, `1.2 KB`).
  - Replaced rendered header wordmark (`wordmark.png`, `183.8 KB`) with `assets/wordmark.webp` (`228×54`, `4.9 KB`).
  - Replaced support QR (`support-qr.jpg`, `79.5 KB`) with `assets/support-qr.webp` (`432×432`, `12.4 KB`) and added `loading="lazy" decoding="async"` to both inline and modal QR images.
  - Converted all 24 light and dark screenshots (`2040×1260` PNGs) into responsive WebP variants (`*-1024.webp` for `1024w` and `*.webp` for `2040w`) wired via `srcset` and `sizes`, and updated JSON-LD `screenshot` URLs to `.webp`.
- **Self-hosted `Inter` font:**
  - Replaced the render-blocking Google Fonts `<link>` and `preconnect` tags with local Latin-subset `.woff2` files (`400`, `500`, `600`, `700`) under `assets/fonts/`.
  - Added `<link rel="preload" as="font" type="font/woff2" crossorigin>` for weights `400`, `500`, and `700`, `@font-face` rules with `font-display: swap`, and moved `"Inter"` to the front of `font-family` in `styles.css`.
- **Eliminated render-blocking CSS & improved mobile compositing:**
  - Minified `styles.css` and inlined it into `<style>` in `index.html`.
  - Disabled `backdrop-filter` blur on `.site-header` below `640px` (`@media (max-width: 639px)`) to reduce mobile scroll compositing overhead.
- **LCP, dark-mode & JS improvements:**
  - Added `fetchpriority="high"` on `#active-screenshot` and an inline script immediately after it to switch `srcset`/`src` to `dark/dashboard` right away in dark mode instead of waiting for deferred `app.js`.
  - Updated `app.js` to switch WebP `srcset`/`src`, skip redundant initial DOM updates, and prefetch tab screenshots on `pointerenter`/`focus`.
- **Archived unused files:**
  - Moved `lighthouse-report-13122026.pdf`, `assets/wordmark.png`, `assets/support-qr.jpg`, and the 24 original `.png` screenshots into `archive/` and added `archive/` to `.gitignore`.

---

## 2026-12-14

- **Mobile layout fixes (`77a788f`):** Improved responsive layout and spacing on mobile viewports (`index.html`, `styles.css`).
- **Removed bundled installer binary (`e6b1883`):** Deleted `downloads/prodwok-setup.exe` from the repository since the installer is hosted under GitHub Releases.
- **Font stack update for Android (`106403d`):** Added Google Fonts `Inter` and updated the CSS font stack (`index.html`, `styles.css`).

---

## 2026-12-13

- **Support payments (`df84dae`):** Added Razorpay support link (`razorpay.me/@prodwok`) in `index.html` and added `lighthouse-report-13122026.pdf`.
- **Crawler & sitemap updates (`7483756`, `154590e`):** Updated domain references from `prodwok.app` to `prodwok.com` across `index.html`, `robots.txt`, `sitemap.xml`, and `README.md`.
- **Social & branding updates (`4052f0e`, `e8d6087`, `1b8ebe7`):** Added Instagram link (`@getprodwok`) and minor cosmetic copy/layout adjustments in `index.html`.
- **Installer release link & download modal (`1a12428`, `e96c2eb`):** Pointed download buttons to the GitHub Releases URI (`v1.0.0/prodwok-setup.exe`) and added the Download & Install modal with SmartScreen steps and SHA-256 copy support (`index.html`, `styles.css`, `app.js`).
- **Custom domain (`439b121`):** Added `CNAME` (`www.prodwok.com`) for GitHub Pages.
- **Initial release (`2477d30`):** Created initial static landing page (`index.html`, `styles.css`, `app.js`), SEO/PWA metadata (`robots.txt`, `sitemap.xml`, `site.webmanifest`), brand assets (`logo.png`, `wordmark.png`, `og-banner.png`, `support-qr.jpg`), and 24 light/dark app screenshots.
