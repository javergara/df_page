<!-- Dataforge — Copilot / AI agent instructions -->
# Copilot usage notes for this repo ✅

**Short summary:** This is a small static marketing site (HTML + CSS only). Primary language is **Spanish**. There is no build system or JavaScript at the moment — edits are done directly to `index.html`, `styles.css`, and the `images/` folder.

## Quick dev workflow ⚡
- Preview locally: open `index.html` in a browser, or run a lightweight server from the repo root:
  - Python: `python -m http.server 8000` and open http://localhost:8000
  - VS Code: use *Live Server* extension to get live reload
- No npm / build step, no tests. If adding JS or tooling, document the new commands in this file.

## Key files & patterns (what to look for) 🔍
- `index.html` — main page markup: header, hero, bento-style services grid and footer.
- `styles.css` — single source of layout and theme. Important patterns:
  - CSS variables in `:root` define the design system (colors, fonts, `--container-width`, `--header-height`). Prefer changing tokens here for theme updates.
  - Fonts loaded via Google: `Inter` (body) and `Space Grotesk` (display).
  - Bento grid layout uses `.bento-grid` with helper classes `.card-wide-ai` and `.card-tall-dev` to change grid spans.
  - Button primitives: `.btn`, `.btn-primary`, `.btn-outline`, `.btn-glow` — reuse these for consistent UI.
  - Header is fixed and sized by `--header-height`; hero uses `margin-top: -var(--header-height)` to sit behind it.
  - Responsive breakpoints in `styles.css`: 968px and 768px — check behavior across these when editing.

## Assets & placeholders 🖼️
- All images live in `images/`. Local SVG icons replace previous remote placeholders for service cards; hero and logos use local images as well.
- Note the explicit comment in `styles.css`: `/* --- IMPORTANTE: Reemplaza la URL con image_1.png --- */` — update the hero background there to `images/banner.png` or your chosen image when replacing placeholder art.
- The hero now uses a local image: `images/banner.png` (replace with `banner2.png` or your chosen art if needed).
- Header and footer logos use `images/logo_cut.png`. Some service cards still use placeholder icons — replace them with local assets in `images/` when available.
 - Header and footer logos use `images/logo_cut.png`. The wordmark `images/logo_text.png` is used next to the logo in header/footer — hide or replace it on small screens where space is limited.

## Editing guidance & examples ✍️
- To update the hero background, replace the `background-image` rule in `styles.css` with: `background-image: url('images/banner2.png');`
- If you replace hero art, ensure the file lives in `images/` and maintain the same aspect ratio for best visual results.
- To add a new service card, copy an existing `.bento-card` block in `index.html` and adjust content; use `.card-wide-ai` / `.card-tall-dev` when you need different sizing.
 - To add a new service card, copy an existing `.bento-card` block in `index.html` and adjust content; use `.card-wide-ai` / `.card-tall-dev` when you need different sizing. Cards can be made clickable by wrapping `.card-content` in an `<a href="#section" class="card-link">...</a>` — styles for focus and interaction are provided in `styles.css`.

## Detail sections / Modals
- Service details are presented in **modal popups** (current pattern for `AI`, `Desarrollo` and `Datos`). Use the `.clickable-card` class and add `onclick="openModal('modal-id')"` (or attach with JavaScript) to launch a modal; modal markup lives near the top of `index.html` and uses the helper script `scripts/main.js` (handles Esc, backdrop click and keyboard Enter activation).
- Note: older page-level detail sections (e.g., `#ai`, `#datos`) were removed in favor of modals; temporary files (such as `index-dev-modal.html`) have been cleaned up or moved to backups.
- When changing typography or colors, modify the `:root` variables rather than scattered rules for easy, project-wide updates.

## Tests, debugging & conventions 🧪🔧
- No automated tests present. Use browser DevTools for layout debugging, and edit CSS variables in real time.
- Keep content copy in Spanish unless instructed otherwise.
- Image naming in the repo uses underscores and mixed case (e.g., `logo_cut.png`); prefer consistent kebab-case for new assets but do not rename existing assets without updating references.

## When adding features
- If you add JS, create a `scripts/` folder and include a single `<script src="scripts/main.js"></script>` before `</body>` in `index.html`. Document any build/test commands you introduce in this file.

---
If any of these points are unclear or you want more details (sample snippets, accessibility checklist, or a deploy step), tell me which areas to expand. ⚡

## PR / Review checklist ✅
- Check mobile layout at 968px and 768px breakpoints (header overlap, button stacking).
- Ensure hero image is added to `images/` and referenced in `styles.css`.
- Use `images/logo_cut.png` for header/footer logos; verify `alt` text is present.
- Replace or add local icons in `images/` instead of remote placeholders; prefer SVGs for small UI icons.
- Run a quick accessibility check (color contrast for text over hero/background, form labels).

## Image optimization & responsive images 🖼️🔧
- A small helper script was added at `scripts/optimize-images.sh` to run common tools (`pngquant` for PNGs and `svgo` for SVGs). Install those tools (Homebrew + npm) then run `./scripts/optimize-images.sh` to compress assets locally.
  - Note: `svgo` can be run as a one-off via `npx -y svgo -f images` (no global install). `pngquant` often requires a native binary and may fail when invoked via npx; prefer installing it with Homebrew (`brew install pngquant`) and then run `./scripts/optimize-images.sh`.
- `srcset` has been added to header/footer logos to provide a higher-resolution fallback (`images/logo_cut.png` 1x, `images/logo.png` 2x). If you add `@2x` assets, update the `srcset` to point to them.
- When adding images, include `width` and `height` attributes to avoid layout shifts, prefer `srcset` for responsive sources, and use `loading="lazy"` for non-critical images (footer icons, large offscreen images).
- The hero uses `images/banner.png` by default and `images/banner2.png` on high-DPI displays via a CSS media query. To support more resolutions, add appropriately sized images and reference them in `styles.css`.
 - WebP fallbacks: key PNG assets have been converted to WebP and `picture` elements were added for the bento card icons (e.g., `images/dev_section.webp` + `images/dev_section.png`). Prefer adding WebP variants for new images and reference them with `<picture><source type="image/webp" srcset="...">` and an `<img>` fallback.
 - To create WebP files locally use the `cwebp` tool (installable via Homebrew: `brew install webp`) or `npx cwebp-bin` for a one-off conversion.
