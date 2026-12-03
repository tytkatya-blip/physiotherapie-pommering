# Project rules: Praxis für Physiotherapie Daniela Pommering

These rules apply to all work in this repository. The website language is German.

## Git and workflow

- Work only on `design-v1` unless the user explicitly authorizes another branch.
- Never modify `main` directly.
- Do not commit, push, deploy, or publish automatically.
- Preserve the original files in `media/` and the design references in `references/`.
- Do not include files from `references/` in the public deployment output.
- Keep the Phase 1 implementation dependency-free unless a later requirement clearly justifies a dependency.

## Architecture

- The deployable static site lives in `dist/`.
- Use semantic HTML, modern CSS, and minimal vanilla JavaScript.
- Avoid React, Tailwind, large UI frameworks, third-party carousels, and unnecessary dependencies.
- The intended Cloudflare Pages output directory is `dist`; no build command is required.
- Keep paths portable and case-sensitive.

## Required page order

1. Header and navigation
2. Hero
3. Benefits bar
4. Leistungen
5. Das Team
6. Die Praxis
7. So läuft Ihr erster Termin ab
8. Häufige Fragen
9. Kontakt & Anfahrt
10. Footer

Do not add sections without explicit approval.

## Design tokens

The following values are authoritative:

```css
--color-background: #F5F2EE;
--color-accent: #C9E087;
--color-text-primary: #19171D;
--color-heading: #4A285E;
--color-text-secondary: #454347;
--color-footer: #4A285E;
--color-surface: #FFFFFF;
--color-button-primary: #C9E087;
--color-button-secondary: #4A285E;
```

The footer background is `#4A285E`. This explicitly overrides the earlier `#454347` footer specification. Use white footer text and only restrained `#C9E087` accents. Secondary filled buttons also use the brand purple `#4A285E`. `#454347` remains the secondary text color only.

Do not introduce a new palette, extra gradients, glassmorphism, or decorative shadows. The subtle cream-to-green transition in the practice section is allowed by the approved brief.

## Typography

- Heading font: locally hosted Lato.
- Body and UI font: locally hosted Inter.
- Use actual Lato Medium 500 and Semibold 600 font files.
- Use `font-display: swap` and appropriate system fallbacks.
- Desktop H1: 64px / 70px / 600.
- Desktop H2: 56px / 68px / 500.
- Desktop H3: 24px / 32px / 600.
- Body: 16px / 26px / 400.
- Body Large: 20px / 30px / 400.
- Button: 16px / 24px / 600.
- Responsive `clamp()` values are allowed when they preserve these desktop targets.

## Spacing and layout

Use the established spacing scale: 8, 12, 16, 20, 24, 36, 40, 48, 60, 80, and 100px.

- Desktop section padding: 100px top and 80px bottom.
- Tablet section padding: 80px top and 60px bottom.
- Mobile section padding: 60px top and 48px bottom.
- Maximum content width: 1280px.
- Desktop gutters: 80px where possible.
- Tablet gutters: 36px.
- Mobile gutters: 20px.
- Standard grid gap: 24px.
- Card radius: 24px.
- Button radius: 8px.
- Avoid arbitrary spacing values when a token applies.

## Visual direction

- Calm, welcoming, professional, modern, clean, spacious, approachable, and trustworthy.
- Reproduce approved sections rather than redesigning them.
- Use the supplied practice photography; do not substitute stock or generated imagery.
- Use the provided logo and service icons rather than recreating them.
- Do not identify unnamed team members or invent qualifications.

## Responsive requirements

Verify layouts at 1920, 1440, 1280, 1024, 768, 390, and 360px.

- Services: 3 desktop, 2 tablet, 1 mobile.
- Team: 3 desktop, 2 tablet, 1 narrow mobile.
- Benefits: 4 desktop, 2 tablet, 1 mobile.
- Process: 3 desktop and vertical mobile.
- FAQ: centered single-column layout on every breakpoint, with a green-to-cream vertical background gradient and a readable maximum width for the questions.
- Contact: two columns desktop and stacked mobile.
- Avoid horizontal page overflow, overlap, clipped text, and touch targets below approximately 44px.

## Accessibility

- Keep `lang="de"` and exactly one H1 on the landing page.
- Maintain a logical heading hierarchy.
- Use semantic landmarks and native controls.
- Preserve the skip link, visible focus states, keyboard-capable mobile menu, native FAQ details/summary controls, and gallery keyboard access.
- Provide meaningful alt text for content images and empty alt text for decorative images.
- Maintain WCAG 2.2 AA contrast and never communicate meaning through color alone.

## Media and performance

- Preserve original assets in `media/`; deploy copies from `dist/assets/media/`.
- Do not lazy-load the three hero slideshow images; lazy-load below-the-fold photography.
- Preserve the approved hero background slideshow: three supplied images, three seconds fully visible per image, a one-second crossfade, and a slow 15% zoom from appearance through disappearance. The hero is 150px taller than its original responsive height on desktop and 120px taller on tablet/mobile. Keep the loop CSS-only and disable it under `prefers-reduced-motion` by showing the first image as a static background.
- Preserve the approved hero scroll treatment: over the first 320px of page scroll, the hero visually narrows to 48px side insets on desktop and 36px on tablet. Use the smoothed `requestAnimationFrame` interpolation and `clip-path` implementation to avoid layout-driven scroll stutter. The return to full width while scrolling upward uses faster interpolation than the narrowing motion and must remain smooth. Do not animate or narrow the hero below 768px. The lower corners are always rounded from initial render: 32px on desktop/tablet and 24px on mobile. The exposed background must remain `#C9E087`. Under `prefers-reduced-motion`, show the final desktop/tablet inset without scroll-linked motion.
- Always provide image dimensions to prevent layout shifts.
- Self-host fonts and retain their license files.
- Do not add analytics, tracking, automatically loaded embeds, external font requests, or unrelated media.
- The contact section must show the locally hosted static OpenStreetMap preview first. The interactive OpenStreetMap map must remain click-to-load; never create its iframe or assign its `src` before the visitor activates “Karte anzeigen”. Keep visible OpenStreetMap attribution on both states.

## Content restrictions

- Use only confirmed practice details from the brief.
- Do not invent an email address, booking provider, customer review, rating, certification, medical claim, legal registration detail, or production domain.
- All appointment buttons point to `#kontakt` until a booking method is approved.
- Use the approved local-static-preview-then-click-to-load OpenStreetMap pattern and retain the address-based external directions link. Do not auto-load the interactive map.
- Legal pages remain clearly labeled, `noindex` development placeholders until approved legal copy is supplied.
- Provisional FAQ answers, service descriptions, hours, and online/email contact wording require approval before launch.

## Current Phase 1 limitations

Do not implement additional entrance or scroll animations, parallax, animated text or gradients, additional automatic carousels or infinite loops, decorative hover animation, complex transitions, booking systems, contact-form backends, analytics, tracking, or automatically loaded third-party embeds. The approved CSS-only hero background slideshow, hero width/radius scroll treatment, and click-to-load OpenStreetMap contact map are the only exceptions. Basic navigation, focus and hover states, native scrolling, menu behavior, and FAQ expansion are allowed.
