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

// This function is performance-critical, as it processes the entire content catalog.
// The original implementation used a nested loop (O(M*N)), which could become a
// bottleneck as the number of chapters (N) grows.
//
// This optimized version uses a single-pass approach (O(N*M)), which is more
// efficient given the small, fixed number of categories (M). We use maps for
// efficient lookups to categorize chapters in one iteration. This ensures that the
// function scales linearly with the number of chapters.
export const groupChaptersByCategory = <TChapter extends CatalogChapter>(
  chapters: TChapter[]
): ChapterGroup<TChapter>[] => {
  // 1. Initialize data structures for efficient lookups.
  const groupsBySlug: Map<string, TChapter[]> = new Map();
  const slugToCategoryMap: Map<string, CatalogCategory> = new Map();

  // Pre-populate groups for all defined categories to maintain order.
  for (const category of CATALOG_CATEGORIES) {
    groupsBySlug.set(category.slug, []);
    for (const slug of category.chapterSlugs ?? []) {
      slugToCategoryMap.set(slug, category);
    }
  }
  groupsBySlug.set(OTHER_CATEGORY.slug, []);

  // 2. Single pass over all chapters to assign them to a category.
  for (const chapter of chapters) {
    let assignedCategory: CatalogCategory | undefined = slugToCategoryMap.get(chapter.slug);

    if (!assignedCategory) {
      // Fallback to title matching if not explicitly mapped.
      for (const category of CATALOG_CATEGORIES) {
        if (matchesCategoryByTitle(category.slug, chapter.title)) {
          assignedCategory = category;
          break;
        }
      }
    }

    // Assign to the found category or to "other".
    const categorySlug = assignedCategory ? assignedCategory.slug : OTHER_CATEGORY.slug;
    groupsBySlug.get(categorySlug)!.push(chapter);
  }

  // 3. Convert the map into the final array structure, filtering out empty categories.
  const result: ChapterGroup<TChapter>[] = [];
  for (const category of [...CATALOG_CATEGORIES, OTHER_CATEGORY]) {
    const categoryChapters = groupsBySlug.get(category.slug)!;
    if (categoryChapters.length > 0) {
      result.push({ category, chapters: categoryChapters });
    }
  }

  return result;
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

