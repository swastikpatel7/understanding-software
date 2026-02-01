## 2026-02-01 - [Anti-pattern: Repeated filtering in render loop]
**Learning:** Filtering a large array inside a `map` loop in a React component's render function results in $O(N \cdot M)$ complexity. This can be optimized to $O(N + M)$ by pre-grouping the data into a Map or object using `useMemo`.
**Action:** Always check for `.filter()` or `.find()` calls inside `.map()` loops in React components and consider pre-processing the data.
