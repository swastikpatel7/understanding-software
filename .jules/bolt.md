## 2025-05-23 - [Pre-grouping data with useMemo]
**Learning:** In components that render lists (like Chapters) where each item needs to filter a large related dataset (like Topics), performing `Array.prototype.filter` inside the render loop leads to $O(N \times M)$ complexity. Pre-grouping the data into a `Map` using `useMemo` reduces this to $O(N + M)$.
**Action:** Always look for `filter` or `find` calls inside `map` loops and consider pre-processing the data into a Map for $O(1)$ lookups.

## 2025-05-23 - [Frontend Verification in Astro/React SPA]
**Learning:** The Astro dev server (port 4321) may return 404s for client-side routes defined in `react-router-dom`.
**Action:** Use the Vite dev server (`npm run dev:vite` on port 8080) for Playwright verification of SPA routes.
