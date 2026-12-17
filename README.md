# Wild West Salon: demo site

Demo website concept for **Wild West Salon**, 15500 TX-29, Liberty Hill, TX 78642 · (512) 778-6501 · 4.9★ (27).

Plain HTML, CSS and JS, no build step. Preview with `python3 -m http.server` and open http://localhost:8000.

## Built in
- **Motion:** staggered scroll reveals and count-up numbers, all off under `prefers-reduced-motion`.
- **Accessibility:** semantic landmarks, skip link, keyboard menu (Escape closes), labelled forms with inline errors, AA contrast. axe-core scan: 0 violations.
- **Security:** strict Content-Security-Policy (no inline script/style, no third-party hosts), self-hosted fonts, headers in `_headers` (Netlify/Cloudflare) and `vercel.json`. Forms have a honeypot and client-side checks and send nothing (demo). Wire to a real endpoint and validate on the server before launch.

## Pain points it answers
- The Google listing is unclaimed and shows no hours: the site and a claimed listing fix both.
- No services, prices, stylists or hours online: all four sections are here, ready to fill.
- Near-perfect 4.9 rating that nobody sees unless they open Maps: rating front and center.
- Liberty Hill growth = new residents searching 'salon near me': a request form for new clients.

## Look
Rye (wood-type western) + Work Sans. Saddle brown, Hill Country sunset, turquoise, hard-shadow cards.

## To confirm (marked * on the site)
- Hours (not captured yet).
- Services and prices.
- Stylist names (Crystal/'Cristi' and Christian from reviews; may be the same Crystal).
- Price range $20–40 is from one review.
- 10+ years (from the lead list).
- Photos are from the public Google listing (interior shots). Note: a different 'Wild West Salon' in West, TX has a Fresha page; don't mix them up.
