# Praxis für Physiotherapie Daniela Pommering

Phase 1 static website for a physiotherapy practice in Sittensen, Germany. The implementation follows the supplied desktop design and extends the same design system to the FAQ, contact, and footer sections.

## Technology

- Semantic HTML5
- Modern responsive CSS with custom properties
- Minimal vanilla JavaScript for the mobile menu and gallery controls
- Locally hosted static OpenStreetMap preview with a click-to-load interactive map
- Locally hosted Lato and Inter fonts
- No package manager, framework, build step, or runtime dependency

## Project structure

```text
dist/                  Deployable Cloudflare Pages output
  assets/fonts/        Local font files and licenses
  assets/media/        Deployment copies of approved media
  index.html           Landing page
  impressum.html       Client-supplied legal text (noindex pending approval)
  datenschutz.html     Client-supplied privacy text (noindex pending approval)
  styles.css           Design tokens and responsive styles
  script.js            Accessible menu and gallery behavior
media/                 Original supplied media; preserve unchanged
references/            Local design references; never deploy
AGENTS.md              Persistent implementation rules
TODO.md                Items requiring confirmation
```

## Local preview

No installation is needed. From the repository root, run:

```bash
python3 -m http.server 4173 --directory dist
```

Then open `http://localhost:4173`.

## Cloudflare Pages

This is a buildless static site.

- Build command: leave empty
- Build output directory: `dist`
- Framework preset: none / static HTML

Do not deploy until the legal copy and the remaining content in `TODO.md` have been approved.

## Current phase

Phase 1 includes the complete responsive static layout, basic accessible interactions, and the approved CSS-only hero background slideshow. The callback form is retained only as an inert HTML template: it has no visible entry point and cannot submit data. Booking systems, form backends, analytics, tracking, and automatically loaded third-party embeds are intentionally excluded.

The hero cycles through the three supplied images with a three-second hold, one-second crossfade, and slow 15% zoom. It is 150px taller than the original hero on desktop and 120px taller on tablet/mobile. Visitors who prefer reduced motion see the first image as a static background.

During the first 320px of scrolling, the hero progressively narrows against the green background using a smoothed animation-frame interpolation and compositor-friendly clipping. It uses faster smooth interpolation when returning to full width near the top of the page. The final side inset is 48px on desktop and 36px on tablet; mobile keeps the full width and has no width animation. The lower corners are rounded from initial render—32px on desktop/tablet and 24px on mobile. Reduced-motion mode shows the final desktop/tablet width without scroll-linked animation.

The contact section initially serves a local static OpenStreetMap preview. The interactive OpenStreetMap map is the sole approved third-party embed and is not requested until the visitor clicks “Karte anzeigen”.

The footer uses the approved override: `#4A285E` background, white text, and restrained `#C9E087` accents. Secondary filled buttons use `#4A285E`; `#454347` remains the secondary text color.
