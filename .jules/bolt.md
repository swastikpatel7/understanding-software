## 2024-07-25 - Preserving Logic in `groupChaptersByCategory`

**Learning:** An attempt to optimize the `groupChaptersByCategory` function by switching from a nested-loop to a map-based approach failed because it altered the original precedence logic. The original implementation assigns a chapter to the *first* category in the `CATALOG_CATEGORIES` array that claims it, either by slug or title. My optimization changed this order, causing a functional regression.

**Action:** When optimizing this function or similar logic, I must ensure the new implementation preserves the exact same precedence as the original. Correctness is more important than performance.