# Perfume Challenge

The Next.js frontend runs on port 3002. Start it from this folder with `npm install` and `npm run dev` (or `npm start` after `npm run build`).

The Express and MongoDB API is in `../backend`. Set it up and run it separately. Copy `.env.example` to `.env.local` here and set `ADMIN_API_KEY` to the **same private value** as `backend/.env`. Set `BACKEND_URL` if the API is not at `http://localhost:4000`. Keep both environment files private; do not use a `NEXT_PUBLIC_` prefix for the key.

Visit `/login` and enter that admin key to open `/manage`. The admin page lists units and adds units through a popup. Click a unit to add or subtract a manual support count; subtraction is limited to that unit's manually added count. You can remove recent individual supporter entries separately. Its session expires after 12 hours. The public campaign page shows the live total and units ordered by supporter count, starting with five and revealing more as you scroll. This frontend needs a running Next.js server; static export hosting is no longer supported.

New and existing units have a Wing committee option and an optional supporter quota. Use Edit beside a unit to change its name, wing status, or quota. The manage page highlights units that reach their quota.

Frontend requests use RTK Query. Next.js API routes check the admin session and forward protected requests to the backend. The admin key is not embedded in the frontend bundle or returned by an API response.

Page sections animate on scroll with AOS, and campaign data shows skeleton placeholders while loading. Reduced motion system preferences disable the animations.

The public page has a floating button that opens the social wave image maker using `public/P012.png`. Visitors can upload a JPG, PNG, or WebP photo, enter a name, search for a campaign unit or type any place name in an Ant Design Form field, adjust the photo, and download or share a full-resolution PNG. The name and optional place appear below the photo. Composition happens entirely in the browser; photos and names are not sent to the API or stored on the server.
