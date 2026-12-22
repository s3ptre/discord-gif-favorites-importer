# GIF Favorites Importer for Discord

A client-side React + TypeScript + Vite web app for inspecting, filtering, deduplicating, and packaging exported Discord GIF collections for GitHub Pages.

## Important Limitations
- Discord does **not** provide a public API to automatically import GIF Favorites into an account.
- This app never requests passwords, tokens, or session cookies.
- All parsing and export generation run locally in your browser.
- Discord CDN links (`cdn.discordapp.com`, `media.discordapp.net`) include signature query parameters (`ex=`, `hm=`) and can expire.

## Local Development
```bash
npm install
npm run dev
```