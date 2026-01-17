export type CatalogChapter = {
  slug: string;
  title: string;
};

export type CatalogCategory = {
  slug: string;
  title: string;
  description: string;
  chapterSlugs?: string[];
};

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    slug: "foundations",
    title: "Foundations",
    description: "The machine model: how code becomes computation.",
    chapterSlugs: ["computer-architecture", "memory-management", "operating-systems"],
  },
  {
    slug: "data",
    title: "Data",
    description: "How information is represented, organized, and transformed.",
    chapterSlugs: ["data-structures", "algorithms"],
  },
  {
    slug: "persistence",
    title: "Persistence",
    description: "Where data lives, why it’s fast, and what it costs.",
    chapterSlugs: ["databases", "databases-storage", "storage", "indexes"],
  },
  {
    slug: "networks",
    title: "Networks",
    description: "From packets to requests: the internet’s moving parts.",
    chapterSlugs: ["networking", "how-the-web-works", "web"],
  },
  {
    slug: "security",
    title: "Security",
    description: "Trust at scale: encryption, identity, and failure modes.",
    chapterSlugs: ["cryptography", "authentication", "authorization"],
  },
];

export type ChapterGroup<TChapter extends CatalogChapter> = {
  category: CatalogCategory;
  chapters: TChapter[];
};

const OTHER_CATEGORY: CatalogCategory = {
  slug: "other",
  title: "More",
  description: "Additional chapters not yet categorized.",
};

const matchesCategoryByTitle = (categorySlug: string, title: string) => {
  const t = title.toLowerCase();
  switch (categorySlug) {
    case "foundations":
      return /(cpu|memory|operating system|os|process|thread|runtime|compiler|architecture)/i.test(t);
    case "data":
      return /(data structure|algorithm|hash|tree|graph|sort|search)/i.test(t);
    case "persistence":
      return /(database|storage|index|b-?tree|cache|log|transaction)/i.test(t);
    case "networks":
      return /(network|packet|tcp|udp|http|dns|web|distributed)/i.test(t);
    case "security":
      return /(crypto|encryption|security|auth|tls|key|hashing)/i.test(t);
    default:
      return false;
  }
};

// This function is optimized to reduce its algorithmic complexity. The original
// implementation used a nested-loop approach (O(M*N)) that repeatedly scanned
// a shrinking list of chapters for each category. The new implementation uses
// maps for efficient lookups and processes the chapters in a single pass (O(M*N)
// in the worst case, but practically much faster as the inner loop is small and
// short-circuits). This approach is more performant and readable while
// preserving the exact same precedence logic.
export const groupChaptersByCategory = <TChapter extends CatalogChapter>(
  chapters: TChapter[]
): ChapterGroup<TChapter>[] => {
  const chaptersByCatSlug = new Map<string, TChapter[]>();

  // Pre-build a map from a chapter's slug to its highest-precedence category.
  const slugOwnerMap = new Map<string, CatalogCategory>();
  for (const category of CATALOG_CATEGORIES) {
    for (const slug of category.chapterSlugs ?? []) {
      if (!slugOwnerMap.has(slug)) {
        slugOwnerMap.set(slug, category);
      }
    }
  }

  const unassignedChapters: TChapter[] = [];

  // Process each chapter once to find its best-fit category based on precedence.
  for (const chapter of chapters) {
    let bestClaim: { category: CatalogCategory; index: number } | null = null;

    // A chapter's final category is the one that appears earliest in the
    // CATALOG_CATEGORIES array and claims it (either by slug or by title).

    // 1. Find the best possible claim based on a chapter's slug.
    const slugOwner = slugOwnerMap.get(chapter.slug);
    if (slugOwner) {
      bestClaim = {
        category: slugOwner,
        index: CATALOG_CATEGORIES.indexOf(slugOwner),
      };
    }

    // 2. Find the best possible claim based on its title. A title match can
    // only win if it appears earlier than an existing slug-based claim.
    for (let i = 0; i < CATALOG_CATEGORIES.length; i++) {
      if (bestClaim && i >= bestClaim.index) {
        break; // No point in checking categories with lower precedence.
      }
      const category = CATALOG_CATEGORIES[i];
      if (matchesCategoryByTitle(category.slug, chapter.title)) {
        bestClaim = { category, index: i };
        break; // Found the highest-precedence title match.
      }
    }

    // 3. Assign the chapter to the winning category or mark as unassigned.
    if (bestClaim) {
      const catSlug = bestClaim.category.slug;
      if (!chaptersByCatSlug.has(catSlug)) {
        chaptersByCatSlug.set(catSlug, []);
      }
      chaptersByCatSlug.get(catSlug)!.push(chapter);
    } else {
      unassignedChapters.push(chapter);
    }
  }

  // 4. Build the final result array, ensuring original category order.
  const groups: ChapterGroup<TChapter>[] = [];
  for (const category of CATALOG_CATEGORIES) {
    const groupedChapters = chaptersByCatSlug.get(category.slug);
    if (groupedChapters?.length) {
      groups.push({ category, chapters: groupedChapters });
    }
  }

  if (unassignedChapters.length > 0) {
    groups.push({ category: OTHER_CATEGORY, chapters: unassignedChapters });
  }

  return groups;
};

export const TOPIC_SECTION_TEMPLATE = [
  "## The Idea",
  "What it is, what problem it solves, and the mental model.",
  "",
  "## The Mechanics",
  "The internal steps; what’s stored; what changes over time.",
  "",
  "## Trade-offs",
  "Time/space costs, latency vs throughput, complexity vs simplicity.",
  "",
  "## Failure Modes",
  "What breaks in the real world and how to reason about it.",
  "",
  "## Where You’ll See It",
  "Systems and scenarios where this shows up (and how to recognize it).",
].join("\n");

